"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, RotateCcw, Sparkles, Upload, Wand2, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { insertProduct, productToPayload, slugify } from "@/lib/supabase/productsApi";
import type { Product } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await createClient().auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// The browser says only "Failed to fetch" when the server can't be reached or drops the request.
function errorMessage(e: unknown, fallback: string): string {
  if (e instanceof TypeError && /fetch|network/i.test(e.message)) {
    return "Could not reach the server, or it stopped responding. Try again in a minute.";
  }
  return e instanceof Error && e.message ? e.message : fallback;
}

const PRODUCT_CATEGORIES = ["Fashion", "Electronics", "Home", "Beauty", "Kids"];
const TAG_OPTIONS: Product["tags"][number][] = ["new", "hot", "featured", "low_stock"];

type Step = "upload" | "loading" | "review";

type GenerateResponse = {
  originalImageUrl?: string;
  similarImageUrls?: string[];
  serpError?: string | null;
  listingError?: string | null;
  title?: string;
  description?: string;
  category?: string;
  tags?: string[];
  key_features?: string[];
  suggested_attributes?: Record<string, string>;
  error?: string;
};

// Kinds of AI photo the backend knows (IMAGE_SHOTS in backend/app/api/ai_listing/service.py).
type Shot = "studio" | "angle" | "lifestyle" | "detail" | "flatlay" | "pastel";
const MIXED_SHOTS: Shot[] = ["studio", "angle", "lifestyle", "detail", "flatlay", "pastel"];
const SHOT_LABELS: Record<Shot, string> = {
  studio: "White background",
  angle: "Angle view",
  lifestyle: "Lifestyle",
  detail: "Close-up",
  flatlay: "Flat lay",
  pastel: "Pastel background",
};
const AI_STYLES: { value: "mixed" | Shot; label: string }[] = [
  { value: "mixed", label: "Mixed shots" },
  { value: "studio", label: "White background" },
  { value: "lifestyle", label: "Lifestyle (in use)" },
  { value: "detail", label: "Close-up details" },
  { value: "pastel", label: "Pastel background" },
];
const AI_MAX_IMAGES = 8;
// Images made at the same time; more than this tends to hit OpenAI's per-minute limit.
const AI_CONCURRENCY = 3;

type AiJob = { referenceUrl: string; productName: string; notes: string; shot: Shot };

type ImageSlot = {
  id: string;
  url: string;
  keep: boolean;
  isOriginal?: boolean;
  /** Set on photos made with AI; kept so a failed one can be retried. */
  ai?: AiJob;
  status?: "pending" | "failed";
  error?: string;
  /** OpenAI's cost for this AI photo, estimated by the backend from its token counts. */
  costUsd?: number | null;
};

async function requestAiImage(job: AiJob, signal: AbortSignal): Promise<{ url: string; costUsd?: number | null }> {
  const headers = await authHeaders();
  const res = await fetch(`${BACKEND_URL}/api/admin/generate-image`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(job),
    signal,
  });
  // The backend sends spaces while it works, then the JSON.
  const text = await res.text();
  let body: { url?: string; costUsd?: number | null; error?: string } = {};
  try {
    body = JSON.parse(text.trim() || "{}");
  } catch {
    // Not JSON: fall through to the generic error.
  }
  if (!res.ok || !body.url) throw new Error(body.error || `Image generation failed (${res.status})`);
  return { url: body.url, costUsd: body.costUsd };
}

/** Runs the tasks, at most `limit` at a time. */
async function runLimited(tasks: (() => Promise<void>)[], limit: number) {
  let next = 0;
  const lanes = Array.from({ length: Math.min(limit, tasks.length) }, async () => {
    while (next < tasks.length) await tasks[next++]();
  });
  await Promise.all(lanes);
}

type ReviewState = {
  images: ImageSlot[];
  title: string;
  description: string;
  category: string;
  marketingTags: string[];
  keyFeatures: string[];
  specs: { label: string; value: string }[];
  productTags: Product["tags"];
  pricePerPc: string;
  marketRate: string;
  stock: string;
  moq: string;
};

const emptyReview = (): ReviewState => ({
  images: [],
  title: "",
  description: "",
  category: "Electronics",
  marketingTags: [],
  keyFeatures: [],
  specs: [],
  productTags: ["new"],
  pricePerPc: "",
  marketRate: "",
  stock: "",
  moq: "30",
});

function mapCategory(raw: string | undefined): string {
  if (!raw?.trim()) return "Electronics";
  const exact = PRODUCT_CATEGORIES.find(c => c.toLowerCase() === raw.trim().toLowerCase());
  if (exact) return exact;
  const partial = PRODUCT_CATEGORIES.find(c => raw.toLowerCase().includes(c.toLowerCase()));
  return partial ?? raw.trim();
}

function ChipEditor({
  label,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const v = draft.trim();
    if (!v) return;
    if (values.some(x => x.toLowerCase() === v.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...values, v]);
    setDraft("");
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-1.5 min-h-8">
        {values.map(tag => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs"
          >
            {tag}
            <button
              type="button"
              className="opacity-60 hover:opacity-100"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(values.filter(t => t !== tag))}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={draft}
          placeholder={placeholder}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={add}>
          Add
        </Button>
      </div>
    </div>
  );
}

export function AddProductByAI({
  open,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [productDetails, setProductDetails] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("Uploading image...");
  const [review, setReview] = useState<ReviewState>(emptyReview);
  const [saving, setSaving] = useState(false);
  const [genNote, setGenNote] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [aiCount, setAiCount] = useState(4);
  const [aiStyle, setAiStyle] = useState<(typeof AI_STYLES)[number]["value"]>("mixed");
  const [aiNotes, setAiNotes] = useState("");
  // Requests for AI photos still running, stopped if the dialog closes.
  const aiRequests = useRef(new Set<AbortController>());

  const reset = useCallback(() => {
    aiRequests.current.forEach(c => c.abort());
    aiRequests.current.clear();
    setReferenceId(null);
    setAiNotes("");
    setStep("upload");
    setFile(null);
    setProductDetails("");
    setPreviewUrl(null);
    setLoadingMessage("Uploading image...");
    setReview(emptyReview());
    setSaving(false);
    setGenNote(null);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (step !== "loading") return;
    const messages = [
      "Uploading image to Bunny...",
      "Finding similar images with SerpAPI...",
      "Writing title & description from your details...",
    ];
    let i = 0;
    setLoadingMessage(messages[0]);
    const id = window.setInterval(() => {
      i = Math.min(i + 1, messages.length - 1);
      setLoadingMessage(messages[i]);
    }, 3500);
    return () => window.clearInterval(id);
  }, [step]);

  const canGenerate = Boolean(file) && productDetails.trim().length >= 8 && step === "upload";
  const ready = (img: ImageSlot) => Boolean(img.url) && !img.status;
  const keptCount = review.images.filter(img => img.keep && ready(img)).length;
  const aiPending = review.images.filter(img => img.status === "pending").length;
  const reference = review.images.find(img => img.id === referenceId && ready(img));
  const aiMade = review.images.filter(img => img.ai && ready(img));
  const aiCostUsd = aiMade.reduce((sum, img) => sum + (img.costUsd ?? 0), 0);

  const updateSlot = (id: string, patch: Partial<ImageSlot>) =>
    setReview(r => ({ ...r, images: r.images.map(img => (img.id === id ? { ...img, ...patch } : img)) }));

  const makeAiImage = async (id: string, job: AiJob) => {
    updateSlot(id, { status: "pending", error: undefined });
    const controller = new AbortController();
    aiRequests.current.add(controller);
    // Generous: high-quality images usually take about a minute.
    const timeoutId = window.setTimeout(() => controller.abort(), 300_000);
    try {
      const { url, costUsd } = await requestAiImage(job, controller.signal);
      updateSlot(id, { url, costUsd, status: undefined, keep: true });
    } catch (e) {
      if (controller.signal.aborted && !aiRequests.current.has(controller)) return; // dialog closed
      const message =
        e instanceof DOMException && e.name === "AbortError"
          ? "Timed out after 5 minutes"
          : errorMessage(e, "Image generation failed");
      updateSlot(id, { status: "failed", error: message });
    } finally {
      window.clearTimeout(timeoutId);
      aiRequests.current.delete(controller);
    }
  };

  const generateMore = async () => {
    if (!reference) {
      toast.error("Pick a reference image first");
      return;
    }
    const slots: ImageSlot[] = Array.from({ length: aiCount }, (_, i) => ({
      id: crypto.randomUUID(),
      url: "",
      keep: false,
      status: "pending",
      ai: {
        referenceUrl: reference.url,
        productName: review.title.trim(),
        notes: aiNotes.trim(),
        shot: aiStyle === "mixed" ? MIXED_SHOTS[i % MIXED_SHOTS.length] : aiStyle,
      },
    }));
    setReview(r => ({ ...r, images: [...r.images, ...slots] }));
    await runLimited(
      slots.map(slot => () => makeAiImage(slot.id, slot.ai!)),
      AI_CONCURRENCY,
    );
  };

  const onPickFile = (next: File | null) => {
    if (!next) {
      setFile(null);
      return;
    }
    if (!next.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (next.size > 10 * 1024 * 1024) {
      toast.error("Image must be 10MB or smaller");
      return;
    }
    setFile(next);
  };

  const runGenerate = async () => {
    if (!file) return;
    const details = productDetails.trim();
    if (details.length < 8) {
      toast.error("Enter product details so we can write the title and description");
      return;
    }
    setStep("loading");
    setGenNote(null);
    try {
      const form = new FormData();
      form.append("image", file);
      form.append("productDetails", details);
      const headers = await authHeaders();
      // OpenAI + SerpAPI together can legitimately take over a minute, plus a
      // possible Render cold start — but this must still resolve one way or
      // another instead of leaving the "loading" step spinning forever if the
      // backend or network genuinely stalls.
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 150_000);
      let res: Response;
      try {
        res = await fetch(`${BACKEND_URL}/api/admin/generate-listing`, {
          method: "POST",
          headers,
          body: form,
          signal: controller.signal,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          throw new Error("Generation timed out after 2.5 minutes. Please try again.");
        }
        throw err;
      } finally {
        window.clearTimeout(timeoutId);
      }
      const body = (await res.json().catch(() => ({}))) as GenerateResponse;
      if (!res.ok) {
        throw new Error(body.error || "Generation failed");
      }

      const slots: ImageSlot[] = [];
      if (body.originalImageUrl) {
        slots.push({
          id: crypto.randomUUID(),
          url: body.originalImageUrl,
          keep: true,
          isOriginal: true,
        });
      }
      for (const url of body.similarImageUrls ?? []) {
        slots.push({
          id: crypto.randomUUID(),
          url,
          keep: false,
        });
      }
      if (!slots.length) {
        throw new Error("No images were returned");
      }

      const notes: string[] = [];
      if (body.serpError) notes.push(`Similar image search: ${body.serpError}`);
      if (body.listingError) notes.push(`Listing copy failed: ${body.listingError}`);
      if (!(body.similarImageUrls?.length)) notes.push("No similar images found — you can still use the original");
      setGenNote(notes.length ? notes.join(". ") : null);

      const specs = Object.entries(body.suggested_attributes ?? {}).map(([label, value]) => ({
        label,
        value: String(value),
      }));

      setReferenceId(slots[0].id);
      setReview({
        images: slots,
        title: body.title?.trim() || "",
        description: body.description?.trim() || "",
        category: mapCategory(body.category),
        marketingTags: body.tags ?? [],
        keyFeatures: body.key_features ?? [],
        specs,
        productTags: ["new"],
        pricePerPc: "",
        marketRate: "",
        stock: "",
        moq: "30",
      });
      setStep("review");
    } catch (e) {
      toast.error(errorMessage(e, "Generation failed"));
      setStep("upload");
    }
  };

  const categoryOptions = useMemo(() => {
    const set = new Set(PRODUCT_CATEGORIES);
    if (review.category && !set.has(review.category)) {
      return [review.category, ...PRODUCT_CATEGORIES];
    }
    return PRODUCT_CATEGORIES;
  }, [review.category]);

  const save = async (status: "draft" | "active") => {
    const name = review.title.trim();
    if (!name) {
      toast.error("Title is required");
      return;
    }
    if (aiPending) {
      toast.error("Wait for the AI images to finish");
      return;
    }
    const selected = review.images.filter(img => img.keep && ready(img)).map(img => img.url);
    if (!selected.length) {
      toast.error("Select at least one image");
      return;
    }
    const pricePerPc = Number(review.pricePerPc);
    const marketRateRaw = review.marketRate.trim();
    const marketRate = marketRateRaw ? Number(marketRateRaw) : pricePerPc;
    const stock = Number(review.stock);
    const moq = Number(review.moq);
    if (!Number.isFinite(pricePerPc) || pricePerPc <= 0) {
      toast.error("Enter a valid price");
      return;
    }
    if (!Number.isFinite(marketRate) || marketRate <= 0) {
      toast.error("Enter a valid market rate (or leave blank to match price)");
      return;
    }
    if (!Number.isFinite(stock) || stock < 0) {
      toast.error("Enter a valid quantity / stock");
      return;
    }
    if (!Number.isFinite(moq) || moq < 1) {
      toast.error("MOQ must be at least 1");
      return;
    }

    const sellerTips = [
      ...review.keyFeatures.map(s => s.trim()).filter(Boolean),
      ...review.marketingTags.map(s => s.trim()).filter(Boolean),
    ];
    const specs = review.specs
      .filter(s => s.label.trim() || s.value.trim())
      .map(s => ({ label: s.label.trim(), value: s.value.trim() }));

    setSaving(true);
    try {
      const slug = `${slugify(name)}-${crypto.randomUUID().slice(0, 6)}`;

      const headers = await authHeaders();
      const importRes = await fetch(`${BACKEND_URL}/api/media/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ urls: selected, slug }),
      });
      const importBody = (await importRes.json().catch(() => ({}))) as {
        success?: boolean;
        urls?: string[];
        error?: string;
      };
      if (!importRes.ok || !importBody.success) {
        throw new Error(importBody.error || "Failed to save images to Bunny");
      }
      const bunnyUrls = importBody.urls ?? [];
      if (!bunnyUrls.length) {
        throw new Error("No images were uploaded to Bunny");
      }

      const payload = productToPayload({
        slug,
        name,
        category: review.category || "Electronics",
        pricePerPc,
        marketRate,
        moq,
        stock,
        status,
        tags: review.productTags,
        variants: [],
        images: bunnyUrls,
        description: review.description.trim(),
        specs,
        sellerTips,
        showInTrending: false,
        trendingSort: 0,
        showOnLanding: false,
        landingSort: 0,
        catalogType: "standard",
      });
      await insertProduct(payload);
      toast.success(status === "draft" ? "Saved as draft" : "Product published");
      onOpenChange(false);
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Add product by AI
          </DialogTitle>
          <DialogDescription>
            Upload a product photo and write what the product is. We find similar images via SerpAPI and OpenAI writes
            the title &amp; description from your details. You can also make more photos with AI from any image. Select
            images — they&apos;re saved to Bunny when you publish.
          </DialogDescription>
        </DialogHeader>

        {step === "upload" && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="w-full rounded-xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center hover:bg-muted/50 transition"
            >
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt="Selected product" className="mx-auto max-h-56 rounded-lg object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Upload className="h-8 w-8" />
                  <span className="text-sm font-medium text-foreground">Drop or click to upload one image</span>
                  <span className="text-xs">PNG, JPG, or WebP · max 10MB</span>
                </div>
              )}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => onPickFile(e.target.files?.[0] ?? null)}
            />
            {file && (
              <p className="text-xs text-muted-foreground truncate">
                {file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="ai-product-details">Product details *</Label>
              <Textarea
                id="ai-product-details"
                rows={5}
                value={productDetails}
                onChange={e => setProductDetails(e.target.value)}
                placeholder="e.g. Stainless steel water bottle, 750ml, leak-proof, matte black, wholesale MOQ friendly — mention brand, material, size, colors, use case, anything buyers need to know."
              />
              <p className="text-xs text-muted-foreground">
                OpenAI uses this to write the title and description. The more detail you give, the better the listing.
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="button" disabled={!canGenerate} onClick={() => void runGenerate()} className="gap-2">
                <Sparkles className="h-4 w-4" />
                Find images &amp; write listing
              </Button>
            </DialogFooter>
          </div>
        )}

        {step === "loading" && (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="font-medium">{loadingMessage}</p>
            <p className="text-xs text-muted-foreground max-w-sm">
              Searching similar photos and drafting title &amp; description from the details you entered.
            </p>
          </div>
        )}

        {step === "review" && (
          <div className="space-y-5">
            {genNote && (
              <p className="text-xs rounded-md border border-amber-200 bg-amber-50 text-amber-900 px-3 py-2">
                {genNote}
              </p>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>Click images to select which ones to use</Label>
                <p className="text-xs text-muted-foreground">Selected {keptCount}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {review.images.map(img => {
                  if (img.status === "pending") {
                    return (
                      <div
                        key={img.id}
                        className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 text-center"
                      >
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        <span className="text-xs font-medium">Making AI image…</span>
                        <span className="text-[10px] text-muted-foreground">{img.ai && SHOT_LABELS[img.ai.shot]}</span>
                      </div>
                    );
                  }
                  if (img.status === "failed") {
                    return (
                      <div
                        key={img.id}
                        className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-2 text-center"
                      >
                        <span className="line-clamp-4 text-[11px] text-destructive">{img.error}</span>
                        <div className="flex gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 gap-1 px-2 text-xs"
                            onClick={() => img.ai && void makeAiImage(img.id, img.ai)}
                          >
                            <RotateCcw className="h-3 w-3" /> Retry
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 gap-1 px-2 text-xs"
                            onClick={() => setReview(r => ({ ...r, images: r.images.filter(x => x.id !== img.id) }))}
                          >
                            <X className="h-3 w-3" /> Remove
                          </Button>
                        </div>
                      </div>
                    );
                  }
                  const isCover = img.keep && img.id === review.images.find(i => i.keep && ready(i))?.id;
                  const isReference = img.id === referenceId;
                  return (
                    <div key={img.id} className="relative aspect-square">
                      <button
                        type="button"
                        aria-pressed={img.keep}
                        className={cn(
                          "relative h-full w-full overflow-hidden rounded-lg border bg-muted/30 text-left transition",
                          img.keep ? "border-primary ring-2 ring-primary/30" : "border-border opacity-50",
                        )}
                        onClick={() => updateSlot(img.id, { keep: !img.keep })}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img.url} alt="Product" className="h-full w-full object-cover" />
                        <span
                          className={cn(
                            "absolute top-1.5 left-1.5 rounded-full p-1 text-white",
                            img.keep ? "bg-primary" : "bg-black/50",
                          )}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span className="absolute bottom-1.5 left-1.5 flex gap-1">
                          {img.isOriginal && (
                            <span className="rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">Your upload</span>
                          )}
                          {img.ai && (
                            <span
                              className="rounded bg-violet-600 px-1.5 py-0.5 text-[10px] font-semibold text-white"
                              title={img.costUsd ? `About $${img.costUsd.toFixed(3)} on OpenAI` : undefined}
                            >
                              AI
                            </span>
                          )}
                        </span>
                        {isCover && (
                          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                            Cover
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        title={isReference ? "AI reference" : "Use as AI reference"}
                        aria-label={isReference ? "AI reference" : "Use as AI reference"}
                        aria-pressed={isReference}
                        onClick={() => setReferenceId(img.id)}
                        className={cn(
                          "absolute top-1.5 right-1.5 rounded-full p-1.5 shadow transition",
                          isReference ? "bg-violet-600 text-white" : "bg-white/90 text-violet-700 hover:bg-white",
                        )}
                      >
                        <Wand2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-violet-200 bg-violet-50/60 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Wand2 className="h-4 w-4 text-violet-700" />
                <span className="font-medium">Generate more photos with AI</span>
                <span className="text-xs text-muted-foreground">Admin only</span>
                {aiMade.length > 0 && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    {aiMade.length} made for this product
                    {aiCostUsd > 0 && <> · about ${aiCostUsd.toFixed(2)}</>}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex items-center gap-2">
                  {reference ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={reference.url} alt="AI reference" className="h-14 w-14 rounded-md border object-cover" />
                  ) : (
                    <div className="h-14 w-14 rounded-md border border-dashed bg-white" />
                  )}
                  <div className="text-xs leading-snug text-muted-foreground">
                    <div className="font-medium text-foreground">Reference</div>
                    Click the wand on
                    <br />
                    any photo to change it
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ai-count">How many</Label>
                  <select
                    id="ai-count"
                    className="flex h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={aiCount}
                    onChange={e => setAiCount(Number(e.target.value))}
                  >
                    {Array.from({ length: AI_MAX_IMAGES }, (_, i) => i + 1).map(n => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ai-style">Style</Label>
                  <select
                    id="ai-style"
                    className="flex h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={aiStyle}
                    onChange={e => setAiStyle(e.target.value as (typeof AI_STYLES)[number]["value"])}
                  >
                    {AI_STYLES.map(s => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-w-[200px] flex-1 space-y-1.5">
                  <Label htmlFor="ai-notes">Extra instructions (optional)</Label>
                  <Input
                    id="ai-notes"
                    value={aiNotes}
                    maxLength={500}
                    onChange={e => setAiNotes(e.target.value)}
                    placeholder="e.g. on a marble kitchen counter"
                  />
                </div>
                <Button
                  type="button"
                  className="gap-2 bg-violet-600 hover:bg-violet-700"
                  disabled={!reference || aiPending > 0}
                  onClick={() => void generateMore()}
                >
                  {aiPending > 0 ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {aiPending > 0 ? `Making ${aiPending}…` : `Generate ${aiCount}`}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Each image takes about a minute and is billed to your OpenAI account (hover an AI badge to see its
                cost). New images are selected automatically: check the product looks exactly right before you publish.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="ai-title">Title</Label>
                <Input
                  id="ai-title"
                  value={review.title}
                  onChange={e => setReview(r => ({ ...r, title: e.target.value }))}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="ai-desc">Description</Label>
                <Textarea
                  id="ai-desc"
                  rows={5}
                  value={review.description}
                  onChange={e => setReview(r => ({ ...r, description: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ai-category">Category</Label>
                <select
                  id="ai-category"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={review.category}
                  onChange={e => setReview(r => ({ ...r, category: e.target.value }))}
                >
                  {categoryOptions.map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Catalogue badges</Label>
                <div className="flex flex-wrap gap-3 pt-1">
                  {TAG_OPTIONS.map(tag => (
                    <label key={tag} className="flex items-center gap-1.5 text-sm">
                      <input
                        type="checkbox"
                        checked={review.productTags.includes(tag)}
                        onChange={e =>
                          setReview(r => ({
                            ...r,
                            productTags: e.target.checked
                              ? [...r.productTags, tag]
                              : r.productTags.filter(t => t !== tag),
                          }))
                        }
                      />
                      {tag}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <ChipEditor
              label="Tags"
              values={review.marketingTags}
              onChange={marketingTags => setReview(r => ({ ...r, marketingTags }))}
              placeholder="Add tag and press Enter"
            />
            <ChipEditor
              label="Key features"
              values={review.keyFeatures}
              onChange={keyFeatures => setReview(r => ({ ...r, keyFeatures }))}
              placeholder="Add feature and press Enter"
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="ai-price">Price (Rs) *</Label>
                <Input
                  id="ai-price"
                  inputMode="decimal"
                  value={review.pricePerPc}
                  onChange={e => setReview(r => ({ ...r, pricePerPc: e.target.value }))}
                  placeholder="Required"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ai-market">Market rate (Rs)</Label>
                <Input
                  id="ai-market"
                  inputMode="decimal"
                  value={review.marketRate}
                  onChange={e => setReview(r => ({ ...r, marketRate: e.target.value }))}
                  placeholder="Defaults to price"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ai-stock">Quantity / stock *</Label>
                <Input
                  id="ai-stock"
                  inputMode="numeric"
                  value={review.stock}
                  onChange={e => setReview(r => ({ ...r, stock: e.target.value }))}
                  placeholder="Required"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" disabled={saving} onClick={() => setStep("upload")}>
                Start over
              </Button>
              <Button type="button" variant="secondary" disabled={saving || aiPending > 0} onClick={() => void save("draft")}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save as Draft"}
              </Button>
              <Button type="button" disabled={saving || aiPending > 0} onClick={() => void save("active")}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
