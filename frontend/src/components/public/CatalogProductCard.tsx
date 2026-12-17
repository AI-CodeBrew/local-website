"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/data/mockData";
import { ProductMedia } from "@/components/ProductMedia";
import { useAuth } from "@/contexts/AuthContext";
import { formatRs, orderHref, stockState } from "@/lib/catalog";
import { isLikelyVideoUrl } from "@/lib/mediaUrl";
import { cn } from "@/lib/utils";

export const STOCK_TEXT = { in: "In stock", low: "Low stock", out: "Out of stock" } as const;
export const STOCK_DOT = { in: "bg-emerald-500", low: "bg-amber-500", out: "bg-neutral-400" } as const;

/**
 * A product in the public catalogue. The whole card opens the product page; "Order now"
 * sends visitors to sign in first and members straight to ordering.
 */
export function CatalogProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const { authReady, isLoggedIn } = useAuth();
  const guest = authReady && !isLoggedIn;
  // The second photo is only fetched once a mouse is over the card (phones never show it).
  const [hovered, setHovered] = useState(false);
  const stock = stockState(product);
  const second = product.images.slice(1).find(u => !isLikelyVideoUrl(u));

  const tag =
    stock === "out"
      ? { label: "Out of stock", className: "bg-neutral-900 text-white" }
      : product.tags.includes("hot")
        ? { label: "Hot", className: "bg-primary text-white" }
        : product.tags.includes("new")
          ? { label: "New", className: "bg-emerald-600 text-white" }
          : null;

  return (
    <article
      onPointerEnter={e => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-[0_18px_40px_-20px_rgba(15,23,42,0.35)]"
    >
      <div className={cn("relative aspect-square overflow-hidden bg-neutral-100", stock === "out" && "grayscale-[60%]")}>
        <ProductMedia
          src={product.images[0]}
          alt=""
          loading={eager ? "eager" : "lazy"}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        {hovered && second && (
          <ProductMedia
            src={second}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        {tag && (
          <span
            className={cn(
              "absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider shadow-sm",
              tag.className,
            )}
          >
            {tag.label}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="truncate font-mono text-[10px] uppercase tracking-widest text-neutral-500">{product.category}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-[13px] font-semibold leading-5 text-neutral-900 sm:text-sm">
          {/* Stretched over the whole card, so the photo and text open the product too. */}
          <Link
            href={`/products/${product.slug}`}
            className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
          <span className="font-heading text-lg font-bold text-neutral-950 sm:text-xl">{formatRs(product.pricePerPc)}</span>
          <span className="text-xs text-neutral-500">/ pc</span>
          {product.marketRate > product.pricePerPc && (
            <span className="ml-auto text-xs text-neutral-400 line-through" title="Typical retail price">
              {formatRs(product.marketRate)}
            </span>
          )}
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-neutral-500">
          <span>MOQ {product.moq} pcs</span>
          <span aria-hidden>·</span>
          <span className={cn("h-1.5 w-1.5 rounded-full", STOCK_DOT[stock])} aria-hidden />
          <span>{STOCK_TEXT[stock]}</span>
        </p>

        <div className="mt-auto pt-3">
          {stock === "out" ? (
            <span className="flex h-9 w-full items-center justify-center rounded-full border border-neutral-200 text-xs font-semibold text-neutral-500">
              See details
            </span>
          ) : (
            // Visitors are asked to sign in first, then land on this product's order page.
            <Link
              href={orderHref(product.slug, guest)}
              aria-label={`Order ${product.name}${guest ? " (you'll sign in first)" : ""}`}
              className="relative z-10 flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-neutral-900 text-xs font-semibold text-white transition-colors hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Order now
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
