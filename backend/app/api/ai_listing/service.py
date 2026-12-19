import base64
import json
from io import BytesIO

import requests
from PIL import Image, ImageOps

OPENAI_TEXT_TIMEOUT_SECONDS = 60
SERP_TIMEOUT_SECONDS = 45

_LISTING_KEYS = {"title", "description", "category", "tags", "key_features", "suggested_attributes"}


def extension_for_mime(mime: str) -> str:
    if mime == "image/png":
        return "png"
    if mime == "image/webp":
        return "webp"
    if mime == "image/gif":
        return "gif"
    return "jpg"


def _build_listing_prompt(details: str) -> str:
    return "\n".join(
        [
            "You write ecommerce product listings for LocalBaba (Pakistan wholesale / B2B catalogue).",
            "The admin provided product details below. Use those as the primary source of truth.",
            "If an image is attached, use it to enrich color, material, style, and visual attributes.",
            "Write a short product name and a polished product description yourself — do not copy the notes verbatim;",
            "expand the description into proper listing copy while staying faithful to the facts given.",
            "Title rules: 3 or 4 words if possible, never more than 7 words.",
            "Use a plain catalogue name, not a sales sentence. No brand slogans, no 'premium', no repeated words.",
            "Do not say the same thing twice, for example do not write 'Water Bottle Steel Water Bottle'.",
            "Put size, colour, and material in the description, not in the title, unless one word is needed to tell products apart.",
            "Good titles: 'Steel Water Bottle', 'Kids Rain Jacket', 'LED Desk Lamp'.",
            "Return ONLY valid JSON (no markdown) with keys:",
            "title (string — short product name, 3-4 words, max 7), description (string — 2-5 short paragraphs or bullet-friendly prose),",
            "category (string; prefer one of Fashion, Electronics, Home, Beauty, Kids when possible),",
            "tags (string array of short marketing tags), key_features (string array),",
            "suggested_attributes (object of attributes like color/material/size when known).",
            "Do not invent a price or quantity.",
            "",
            "Admin product details:",
            details,
        ]
    )


def _extract_json_object(text: str) -> dict:
    trimmed = text.strip()
    try:
        return json.loads(trimmed)
    except ValueError:
        start = trimmed.find("{")
        end = trimmed.rfind("}")
        if start >= 0 and end > start:
            return json.loads(trimmed[start : end + 1])
        raise ValueError("No JSON object in model response")


_TITLE_SKIP = {"a", "an", "the", "and", "or", "for", "with", "of", "to", "in", "on"}
_TITLE_MAX_WORDS = 7


def _short_title(title: str) -> str:
    """Keep AI product names short: drop repeated words and stop at 7 words."""
    cleaned = title.replace("–", " ").replace("-", " ").replace("/", " ")
    words: list[str] = []
    seen: set[str] = set()
    for raw in cleaned.split():
        word = raw.strip(".,;:!?()[]{}\"'")
        if not word:
            continue
        key = word.lower()
        if key in seen:
            continue
        seen.add(key)
        words.append(word)
        if len(words) >= _TITLE_MAX_WORDS:
            break
    # Drop leftover joining words at the end, but keep at least one word.
    while len(words) > 1 and words[-1].lower() in _TITLE_SKIP:
        words.pop()
    return " ".join(words)


def _parse_listing_json(raw) -> dict:
    if not isinstance(raw, dict):
        return empty_listing()
    tags = [t for t in (raw.get("tags") or []) if isinstance(t, str)]
    key_features = [t for t in (raw.get("key_features") or []) if isinstance(t, str)]
    suggested = raw.get("suggested_attributes")
    suggested_attributes = {}
    if isinstance(suggested, dict):
        suggested_attributes = {k: str(v) for k, v in suggested.items() if isinstance(v, (str, int, float))}
    title = raw.get("title") if isinstance(raw.get("title"), str) else ""
    return {
        "title": _short_title(title),
        "description": raw.get("description") if isinstance(raw.get("description"), str) else "",
        "category": raw.get("category") if isinstance(raw.get("category"), str) else "",
        "tags": tags,
        "key_features": key_features,
        "suggested_attributes": suggested_attributes,
    }


def empty_listing() -> dict:
    return {"title": "", "description": "", "category": "", "tags": [], "key_features": [], "suggested_attributes": {}}


def generate_listing_copy(api_key: str, model: str, mime_type: str, base64_data: str, product_details: str) -> dict:
    """Writes the admin listing title and description with OpenAI."""
    details = product_details.strip()
    if not details:
        raise ValueError("Product details are required")
    body = {
        "model": model,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": _build_listing_prompt(details)},
                    # "low" detail is plenty to read colour and material, and keeps the cost tiny.
                    {"type": "image_url", "image_url": {"url": f"data:{mime_type};base64,{base64_data}", "detail": "low"}},
                ],
            }
        ],
        "response_format": {"type": "json_object"},
    }
    res = requests.post(
        "https://api.openai.com/v1/chat/completions",
        headers={"Authorization": f"Bearer {api_key}"},
        json=body,
        timeout=OPENAI_TEXT_TIMEOUT_SECONDS,
    )
    try:
        payload = res.json()
    except ValueError:
        raise ValueError(f"OpenAI listing failed ({res.status_code}): {res.text[:200]}")
    if not res.ok:
        raise ValueError((payload.get("error") or {}).get("message") or f"OpenAI listing failed ({res.status_code})")
    choices = payload.get("choices") or []
    text = ((choices[0].get("message") or {}).get("content") or "") if choices else ""
    listing = _parse_listing_json(_extract_json_object(text))
    if not listing["title"] and not listing["description"]:
        raise ValueError("OpenAI returned an empty listing")
    return listing


def _pick_image_url(match: dict) -> str | None:
    full = (match.get("image") or "").strip() if isinstance(match.get("image"), str) else ""
    thumb = (match.get("thumbnail") or "").strip() if isinstance(match.get("thumbnail"), str) else ""
    url = full or thumb
    if not url or not url.lower().startswith(("http://", "https://")):
        return None
    return url


def find_similar_images(api_key: str, image_url: str, limit: int = 10) -> list[dict]:
    """Google Lens visual matches for a public image URL — used to suggest
    similar product photos when writing an AI-generated listing."""
    limit = max(1, min(20, limit))
    params = {"engine": "google_lens", "type": "visual_matches", "url": image_url, "api_key": api_key, "hl": "en"}

    res = requests.get("https://serpapi.com/search.json", params=params, timeout=SERP_TIMEOUT_SECONDS)
    if not res.ok:
        raise ValueError(f"SerpAPI failed ({res.status_code}): {res.text[:200]}")

    payload = res.json()
    if payload.get("error"):
        raise ValueError(f"SerpAPI error: {payload['error']}")

    matches = [*(payload.get("visual_matches") or []), *(payload.get("products") or [])]
    seen: set[str] = set()
    out: list[dict] = []
    for match in matches:
        url = _pick_image_url(match)
        if not url or url in seen:
            continue
        seen.add(url)
        out.append({"url": url, "title": match.get("title") if isinstance(match.get("title"), str) else None,
                     "source": match.get("source") if isinstance(match.get("source"), str) else None})
        if len(out) >= limit:
            break
    return out


# --- AI product photos (admin) ----------------------------------------------------------------
# New product photos made by OpenAI's image model from one reference photo of the product.

OPENAI_IMAGE_TIMEOUT_SECONDS = 240
REFERENCE_TIMEOUT_SECONDS = 25
MAX_REFERENCE_BYTES = 10 * 1024 * 1024
# The new photo is 1024px, so a bigger reference only adds input tokens (cost), not detail.
REFERENCE_MAX_SIDE = 1024
# OpenAI's Standard prices for GPT Image 2.x, US$ per 1M tokens
# (https://developers.openai.com/api/docs/pricing, checked Dec 2026). Used only to log an estimate.
PRICE_PER_M_TOKENS = {"image_in": 8.0, "text_in": 5.0, "image_out": 30.0}
# What the model is told about each kind of shot. The admin's "style" picks from these.
IMAGE_SHOTS = {
    "studio": "Studio shot on a pure white background, front view, soft even lighting, the product centred and "
    "filling most of the frame, with a soft natural shadow under it.",
    "angle": "Three-quarter angle view on a light neutral background, soft studio lighting and a gentle shadow, "
    "showing the product's depth and shape.",
    "lifestyle": "Lifestyle photo of the product in use in a clean, realistic setting that suits what it is "
    "(for example a tidy home, kitchen, desk or outdoors), in natural daylight. Keep the product the clear focus.",
    "detail": "Close-up detail shot that shows the material, texture and build quality, on a clean background "
    "with shallow depth of field.",
    "flatlay": "Top-down flat-lay on a clean light surface, with a few simple props that fit the product and "
    "never cover it.",
    "pastel": "Premium e-commerce shot on a soft pastel background with gentle shadows and modern, minimal styling.",
}


def download_image(url: str) -> tuple[bytes, str]:
    """Fetches the reference image the admin picked (their upload on Bunny, or a found image)."""
    res = requests.get(
        url,
        timeout=REFERENCE_TIMEOUT_SECONDS,
        headers={"User-Agent": "LocalBabaAdmin/1.0"},
        allow_redirects=True,
    )
    if not res.ok:
        raise ValueError(f"download failed ({res.status_code})")
    content_type = (res.headers.get("content-type") or "image/jpeg").split(";")[0].strip().lower()
    if not content_type.startswith("image/"):
        raise ValueError("the link is not an image")
    if len(res.content) > MAX_REFERENCE_BYTES:
        raise ValueError("the image is larger than 10MB")
    return res.content, content_type


def shrink_reference(data: bytes, content_type: str) -> tuple[bytes, str]:
    """The reference at most 1024px on its longest side, as JPEG on white. Unreadable: unchanged."""
    try:
        with Image.open(BytesIO(data)) as opened:
            image = ImageOps.exif_transpose(opened)
            if image.mode in ("RGBA", "LA", "P"):
                image = image.convert("RGBA")
                flat = Image.new("RGB", image.size, (255, 255, 255))
                flat.paste(image, mask=image.getchannel("A"))
                image = flat
            else:
                image = image.convert("RGB")
            image.thumbnail((REFERENCE_MAX_SIDE, REFERENCE_MAX_SIDE), Image.LANCZOS)
            out = BytesIO()
            image.save(out, "JPEG", quality=90)
            return out.getvalue(), "image/jpeg"
    except Exception:  # noqa: BLE001 - OpenAI can still take the original
        return data, content_type


def estimate_cost_usd(usage) -> float | None:
    """Rough US$ cost of one image from the token counts OpenAI returns with it."""
    if not isinstance(usage, dict):
        return None
    details = usage.get("input_tokens_details") or {}
    image_in = details.get("image_tokens")
    text_in = details.get("text_tokens")
    if image_in is None and text_in is None:
        # No split given: price all input at the higher (image) rate.
        image_in, text_in = usage.get("input_tokens") or 0, 0
    out = usage.get("output_tokens") or 0
    cost = (
        (image_in or 0) * PRICE_PER_M_TOKENS["image_in"]
        + (text_in or 0) * PRICE_PER_M_TOKENS["text_in"]
        + out * PRICE_PER_M_TOKENS["image_out"]
    ) / 1_000_000
    return round(cost, 4)


def build_image_prompt(product_name: str, shot: str, notes: str) -> str:
    lines = [
        "Create a new, high-quality, photorealistic e-commerce photo of the exact product shown in the reference image.",
    ]
    if product_name:
        lines.append(f"The product is: {product_name}.")
    lines += [
        "Keep the product identical to the reference: same shape, proportions, colours, materials, parts, and any "
        "printing that is on the product itself. Do not add, remove or change any feature of the product.",
        IMAGE_SHOTS.get(shot, IMAGE_SHOTS["studio"]),
        "Sharp focus, professional lighting, true-to-life colours. The new photo has no text overlays, watermarks, "
        "price tags, stickers, borders or collage layout.",
    ]
    if notes:
        lines.append(f"Extra instructions from the shop: {notes}")
    return "\n".join(lines)


def generate_product_image(
    api_key: str,
    *,
    model: str,
    quality: str,
    size: str,
    reference: bytes,
    reference_type: str,
    product_name: str,
    shot: str,
    notes: str,
) -> tuple[bytes, dict]:
    """One new product photo, as WebP bytes, and OpenAI's token usage for it."""
    data_url = f"data:{reference_type};base64,{base64.b64encode(reference).decode('ascii')}"
    body = {
        "model": model,
        "prompt": build_image_prompt(product_name, shot, notes),
        "images": [{"image_url": data_url}],
        "n": 1,
        "size": size,
        "quality": quality,
        "output_format": "webp",
        "output_compression": 90,
    }
    res = requests.post(
        "https://api.openai.com/v1/images/edits",
        headers={"Authorization": f"Bearer {api_key}"},
        json=body,
        timeout=OPENAI_IMAGE_TIMEOUT_SECONDS,
    )
    try:
        payload = res.json()
    except ValueError:
        raise ValueError(f"OpenAI failed ({res.status_code}): {res.text[:240]}")
    if not res.ok:
        message = (payload.get("error") or {}).get("message") if isinstance(payload, dict) else None
        raise ValueError(message or f"OpenAI failed ({res.status_code})")

    items = payload.get("data") or []
    b64 = items[0].get("b64_json") if items and isinstance(items[0], dict) else None
    if not b64:
        raise ValueError("OpenAI returned no image")
    usage = payload.get("usage") if isinstance(payload.get("usage"), dict) else {}
    return base64.b64decode(b64), usage
