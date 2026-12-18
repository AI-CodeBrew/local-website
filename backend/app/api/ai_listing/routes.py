import base64
import json
import re
import uuid
from concurrent.futures import ThreadPoolExecutor
from concurrent.futures import TimeoutError as FuturesTimeout

import requests
from flask import Blueprint, Response, g, jsonify, request

from ...core.auth import require_admin
from ...core.bunny import BunnyNotConfigured, BunnyUploadError, upload_bytes
from ...core.config import config
from . import service

ai_listing_bp = Blueprint("ai_listing", __name__)

MAX_IMAGE_BYTES = 10 * 1024 * 1024


@ai_listing_bp.post("/generate-listing")
@require_admin
def generate_listing():
    gemini_key = config.GEMINI_API_KEY
    serp_key = config.SERPAPI_KEY
    if not gemini_key:
        return jsonify(error="GEMINI_API_KEY must be configured on the server."), 500
    if not serp_key:
        return jsonify(error="SERPAPI_KEY must be configured on the server."), 500

    file = request.files.get("image")
    if not file or not file.filename:
        return jsonify(error='Upload a single image as field "image"'), 400

    product_details = (request.form.get("productDetails") or "").strip()
    if len(product_details) < 8:
        return jsonify(error="Provide product details (at least a short description of what the product is)."), 400
    if len(product_details) > 4000:
        return jsonify(error="Product details are too long (max 4000 characters)."), 400

    mime_type = file.mimetype or ""
    if not mime_type.startswith("image/"):
        return jsonify(error="Only image files are allowed"), 400

    original_bytes = file.read()
    if len(original_bytes) > MAX_IMAGE_BYTES:
        return jsonify(error="Image must be 10MB or smaller"), 400

    # The AI only needs to see the product: a smaller copy is faster and cheaper to send.
    ai_bytes, ai_mime = service.shrink_reference(original_bytes, mime_type)
    base64_data = base64.b64encode(ai_bytes).decode("ascii")
    ext = service.extension_for_mime(mime_type)
    folder = f"{g.user['id']}/ai-listings/{uuid.uuid4().hex}"

    try:
        original_image_url = upload_bytes(original_bytes, mime_type, f"{folder}/original.{ext}")
    except BunnyNotConfigured:
        return jsonify(error="Storage is not configured on the server."), 500
    except BunnyUploadError as exc:
        return jsonify(error=str(exc) or "Failed to upload original image"), 502

    def run_listing():
        try:
            return {"ok": True, "listing": service.generate_listing_copy(gemini_key, ai_mime, base64_data, product_details, config.GEMINI_MODELS)}
        except Exception as gemini_exc:  # noqa: BLE001 - surfaced to the client as listingError
            gemini_error = str(gemini_exc) or "Listing failed"
        if not config.OPENAI_API_KEY:
            return {"ok": False, "error": gemini_error}
        # Gemini is busy or failed: OpenAI writes the listing instead.
        try:
            listing = service.generate_listing_copy_openai(
                config.OPENAI_API_KEY, config.OPENAI_TEXT_MODEL, ai_mime, base64_data, product_details
            )
            print(f"AI listing written by OpenAI {config.OPENAI_TEXT_MODEL}; Gemini failed: {gemini_error[:120]}", flush=True)
            return {"ok": True, "listing": listing}
        except Exception as exc:  # noqa: BLE001 - surfaced to the client as listingError
            return {"ok": False, "error": f"{gemini_error} OpenAI also failed: {exc}"}

    def run_serp():
        try:
            return {"ok": True, "images": service.find_similar_images(serp_key, original_image_url, limit=10)}
        except Exception as exc:  # noqa: BLE001 - surfaced to the client as serpError
            return {"ok": False, "images": [], "error": str(exc) or "SerpAPI search failed"}

    with ThreadPoolExecutor(max_workers=2) as pool:
        listing_future = pool.submit(run_listing)
        serp_future = pool.submit(run_serp)
        listing_result = listing_future.result()
        serp_result = serp_future.result()

    similar_images = serp_result["images"] if serp_result["ok"] else []
    similar_image_urls = [i["url"] for i in similar_images]
    serp_error = None if serp_result["ok"] else serp_result["error"]
    listing = listing_result["listing"] if listing_result["ok"] else service.empty_listing()
    listing_error = None if listing_result["ok"] else listing_result["error"]

    if not similar_image_urls and listing_error:
        return jsonify(
            error="Failed to find similar images and write listing copy",
            listingError=listing_error,
            serpError=serp_error,
            originalImageUrl=original_image_url,
        ), 502

    return jsonify(
        originalImageUrl=original_image_url,
        similarImageUrls=similar_image_urls,
        similarImages=similar_images,
        serpError=serp_error,
        listingError=listing_error,
        **listing,
    )


# Seconds between the spaces sent while an image is being made, so proxies (Fly's closes a
# connection after 60s with no data) keep the request open. Leading spaces are valid JSON.
KEEPALIVE_SECONDS = 10


@ai_listing_bp.post("/generate-image")
@require_admin
def generate_image():
    """Makes one new product photo from a reference photo and saves it to Bunny.

    Answers 200 and streams the result, {"url": ...} or {"error": ...}, after spaces sent
    every few seconds: high-quality images can take over a minute.
    """
    api_key = config.OPENAI_API_KEY
    if not api_key:
        return jsonify(error="OPENAI_API_KEY must be configured on the server."), 500

    body = request.get_json(silent=True) or {}
    reference_url = body.get("referenceUrl") if isinstance(body.get("referenceUrl"), str) else ""
    reference_url = reference_url.strip()
    if not re.match(r"^https?://", reference_url, re.IGNORECASE):
        return jsonify(error="Pick a reference image first."), 400
    shot = body.get("shot") if body.get("shot") in service.IMAGE_SHOTS else "studio"
    product_name = str(body.get("productName") or "").strip()[:200]
    notes = str(body.get("notes") or "").strip()[:500]

    try:
        reference, reference_type = service.download_image(reference_url)
    except (ValueError, requests.RequestException) as exc:
        return jsonify(error=f"Could not load the reference image: {exc}"), 400
    reference, reference_type = service.shrink_reference(reference, reference_type)

    object_path = f"{g.user['id']}/ai-listings/generated/{uuid.uuid4().hex}.webp"

    def work() -> dict:
        image, usage = service.generate_product_image(
            api_key,
            model=config.OPENAI_IMAGE_MODEL,
            quality=config.OPENAI_IMAGE_QUALITY,
            size=config.OPENAI_IMAGE_SIZE,
            reference=reference,
            reference_type=reference_type,
            product_name=product_name,
            shot=shot,
            notes=notes,
        )
        url = upload_bytes(image, "image/webp", object_path)
        cost = service.estimate_cost_usd(usage)
        # One line per image in `fly logs`, to keep an eye on spending.
        print(
            f"AI image made: model={config.OPENAI_IMAGE_MODEL} quality={config.OPENAI_IMAGE_QUALITY} "
            f"shot={shot} input_tokens={usage.get('input_tokens')} output_tokens={usage.get('output_tokens')} "
            f"cost_usd~{cost}",
            flush=True,
        )
        return {"url": url, "costUsd": cost}

    def stream():
        with ThreadPoolExecutor(max_workers=1) as pool:
            future = pool.submit(work)
            while True:
                try:
                    yield json.dumps(future.result(timeout=KEEPALIVE_SECONDS))
                    return
                except FuturesTimeout:
                    yield " "
                except BunnyNotConfigured:
                    yield json.dumps({"error": "Storage is not configured on the server."})
                    return
                except BunnyUploadError:
                    yield json.dumps({"error": "The image was made but could not be saved. Try again."})
                    return
                except requests.Timeout:
                    yield json.dumps({"error": "OpenAI took too long. Try again."})
                    return
                except Exception as exc:  # noqa: BLE001 - shown to the admin on the image tile
                    yield json.dumps({"error": str(exc) or "Image generation failed"})
                    return

    return Response(
        stream(),
        mimetype="application/json",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )
