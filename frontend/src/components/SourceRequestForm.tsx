"use client";

import { useState, type FormEvent } from "react";
import { MessageCircle } from "lucide-react";
import { QtyInput, MIN_ORDER_QTY } from "@/components/QtyInput";
import { isSupportChatReady, openSupportChat } from "@/lib/supportChat";
import { cn } from "@/lib/utils";

/**
 * "Source it for me": a product and a quantity, opened in the live chat as a ready message.
 * `tone` is the background it sits on: dark in the home page's search panel, light on the sourcing page.
 */
export function SourceRequestForm({
  initialProduct = "",
  hint = `Can't find it in the catalogue? Our team in Guangzhou, Yiwu and Shenzhen can source it — from ${MIN_ORDER_QTY} pieces.`,
  tone = "dark",
}: {
  initialProduct?: string;
  /** The line under the form before anything is sent. */
  hint?: string;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  const box = light ? "ring-1 ring-neutral-300 shadow-sm" : "shadow-lg";
  const errorText = light ? "text-red-600" : "text-red-300";
  const [product, setProduct] = useState(initialProduct);
  const [qty, setQty] = useState(100);
  const [chat, setChat] = useState<"opened" | "unavailable" | null>(null);
  const [error, setError] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const what = product.trim();
    if (!what) {
      setError("Tell us what you're looking for.");
      return;
    }
    setError("");
    openSupportChat(`Hi! Please source this for me.\nProduct: ${what}\nQuantity: ${qty} pcs`);
    setChat("opened");
    // If the chat still hasn't appeared (an ad blocker can stop it), say so instead of failing silently.
    window.setTimeout(() => {
      if (!isSupportChatReady()) setChat("unavailable");
    }, 4000);
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Product name or link</span>
          <input
            value={product}
            onChange={e => {
              setProduct(e.target.value);
              setChat(null);
            }}
            placeholder="Product name, or paste a link"
            aria-invalid={!!error}
            className={cn(
              "h-14 w-full rounded-full bg-white px-6 text-[15px] text-neutral-900 outline-none transition-shadow placeholder:text-neutral-500 focus:ring-2 focus:ring-primary/70 sm:h-[60px]",
              box,
              error && "ring-2 ring-red-400",
            )}
          />
        </label>
        <div className="flex gap-2">
          <div className={cn("flex h-14 shrink-0 items-center rounded-full bg-white px-3 text-neutral-900 sm:h-[60px]", box)}>
            <QtyInput value={qty} onChange={setQty} min={MIN_ORDER_QTY} size="sm" suffix="pcs" />
          </div>
          <button
            type="submit"
            className="flex h-14 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 font-heading text-sm font-bold text-primary-foreground shadow-lg transition-colors hover:bg-accent-hover sm:h-[60px] sm:flex-none sm:px-8 sm:text-base"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Get a quote
          </button>
        </div>
      </div>
      <p className="mt-3 min-h-[1.25rem] px-1 text-xs" role="status">
        {error ? (
          <span className={errorText}>{error}</span>
        ) : chat === "opened" ? (
          <span className={light ? "text-neutral-800" : "text-white/85"}>Your request is ready in the chat — press send and our team will reply there.</span>
        ) : chat === "unavailable" ? (
          <span className={errorText}>
            The chat couldn&apos;t load. If you use an ad blocker, allow this site and try again.
          </span>
        ) : (
          <span className={light ? "text-neutral-700" : "text-white/65"}>{hint}</span>
        )}
      </p>
    </form>
  );
}
