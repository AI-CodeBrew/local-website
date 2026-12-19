"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MessageCircle, Play, RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";
import type { Product } from "@/data/mockData";
import { useAuth } from "@/contexts/AuthContext";
import { useTrackProductView } from "@/hooks/useTrackProductView";
import { ProductMedia } from "@/components/ProductMedia";
import { ImageLightbox, MagnifierImage } from "@/components/ProductImageZoom";
import { QtyInput, minOrderQty } from "@/components/QtyInput";
import { CatalogProductCard, STOCK_DOT, STOCK_TEXT } from "@/components/public/CatalogProductCard";
import { AskChatButton } from "@/components/public/AskChatButton";
import { fetchCatalogProductsInCategory } from "@/lib/supabase/productsApi";
import { catalogHref, formatRs, humanizeLabel, isInStock, marginPct, orderHref, stockState } from "@/lib/catalog";
import { isLikelyVideoUrl } from "@/lib/mediaUrl";
import { cn } from "@/lib/utils";

const SHIPPING = [
  { label: "Dispatch", value: "Within 48 hours" },
  { label: "Delivery", value: "2–5 days, depending on your city" },
  { label: "Payment", value: "Bank transfer, EasyPaisa / JazzCash, or cash on delivery in select cities" },
  { label: "Returns", value: "Within 7 days if the product arrives damaged or defective" },
];

const PROMISES = [
  { icon: Truck, text: "Dispatched within 48 hours" },
  { icon: ShieldCheck, text: "Quality-checked before dispatch" },
  { icon: Wallet, text: "Bank transfer, wallets or COD" },
  { icon: RotateCcw, text: "7-day returns on damaged items" },
];

/**
 * The public product page (/products/[slug]). Anyone can see the price, photos and
 * details; ordering sends visitors to sign in first, then to the members' order page
 * with the chosen quantity.
 */
export default function PublicProduct({ product }: { product: Product }) {
  const { authReady, isLoggedIn } = useAuth();
  const guest = authReady && !isLoggedIn;
  useTrackProductView(product);
  const stock = stockState(product);
  const minQty = minOrderQty(product.moq);
  const [qty, setQty] = useState(minQty);

  const media = product.images;
  const photos = media.filter(u => !isLikelyVideoUrl(u));
  const [active, setActive] = useState(0);
  const current = media[active] ?? media[0];
  const [zoom, setZoom] = useState({ open: false, index: 0, key: 0 });

  const profit = product.marketRate - product.pricePerPc;
  const margin = marginPct(product);
  const total = product.pricePerPc * qty;
  const specs = product.specs.filter(s => s.label.trim() && s.value.trim());

  const related = useQuery({
    queryKey: ["catalog-related", product.category],
    queryFn: () => fetchCatalogProductsInCategory(product.category, 12),
    staleTime: 60_000,
    enabled: !!product.category,
  });
  const more = (related.data ?? [])
    .filter(p => p.id !== product.id)
    .sort((a, b) => Number(!isInStock(a)) - Number(!isInStock(b)))
    .slice(0, 4);

  const openZoom = () =>
    setZoom(z => ({ open: true, index: Math.max(0, photos.indexOf(current)), key: z.key + 1 }));

  const tag = product.tags.includes("hot") ? "Hot" : product.tags.includes("new") ? "New arrival" : null;

  return (
    <>
      {/* --gallery: the main photo's size, from the window's height (and on large screens its width too).
          On large screens the page is only as wide as photo + details, centred, so no side is left empty. */}
      <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 [--gallery:clamp(18rem,calc(100vh_-_10rem),34rem)] sm:px-6 lg:max-w-[calc(var(--gallery)_+_784px)] lg:pt-8 lg:[--gallery:clamp(18rem,min(calc(100vh_-_10rem),45vw),34rem)]">
        <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-widest text-neutral-500">
          {/* Starts at the catalogue (the logo leads home): a "Home" crumb would read twice next to the Home category. */}
          <ol className="flex min-w-0 items-center gap-1.5">
            <li className="shrink-0">
              <Link href="/products" className="hover:text-primary">
                Catalog
              </Link>
            </li>
            {product.category && (
              <>
                <li aria-hidden>/</li>
                <li className="shrink-0">
                  <Link href={catalogHref({ category: product.category })} className="hover:text-primary">
                    {product.category}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>

        <div className="mt-5 flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
          {/* Photos and videos. From tablet size up the photo is sized to the window's height, so the
              whole photo is in view without scrolling; clicking it opens the full-size viewer. */}
          <div className="min-w-0 lg:sticky lg:top-24 lg:shrink-0">
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-center lg:justify-start">
              {media.length > 1 && (
                <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] sm:max-h-[var(--gallery)] sm:w-[76px] sm:shrink-0 sm:flex-col sm:overflow-y-auto [&::-webkit-scrollbar]:hidden">
                  {media.map((src, i) => (
                    <button
                      key={src + i}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`Show ${isLikelyVideoUrl(src) ? "video" : "photo"} ${i + 1} of ${media.length}`}
                      aria-current={i === active ? "true" : undefined}
                      className={cn(
                        "relative aspect-square w-[68px] shrink-0 overflow-hidden rounded-xl border-2 bg-neutral-100 transition sm:w-full",
                        i === active ? "border-neutral-900" : "border-transparent opacity-80 hover:opacity-100",
                      )}
                    >
                      <ProductMedia src={src} alt="" className="h-full w-full object-cover" />
                      {isLikelyVideoUrl(src) && (
                        <span className="absolute inset-0 grid place-items-center bg-black/25">
                          <Play className="h-5 w-5 fill-white text-white" aria-hidden />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
              <div
                className={cn(
                  "relative aspect-square w-full overflow-hidden rounded-2xl bg-neutral-100 sm:w-[var(--gallery)] sm:shrink-0",
                  stock === "out" && "grayscale-[50%]",
                )}
              >
                {current && !isLikelyVideoUrl(current) ? (
                  <MagnifierImage src={current} alt={product.name} onOpen={openZoom} />
                ) : (
                  <ProductMedia src={current} alt={product.name} videoControls className="h-full w-full object-cover" />
                )}
                {tag && (
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-primary px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white shadow-sm">
                    {tag}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Price and ordering. Kept compact so the name, price, quantity and Order button sit beside the photo. */}
          <div className="min-w-0 lg:flex-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-neutral-800">
                <span className={cn("h-2 w-2 shrink-0 rounded-full", STOCK_DOT[stock])} aria-hidden />
                {STOCK_TEXT[stock]}
              </span>
              {product.category && (
                <>
                  <span aria-hidden>·</span>
                  <Link href={catalogHref({ category: product.category })} className="hover:text-primary">
                    {product.category}
                  </Link>
                </>
              )}
              <span aria-hidden>·</span>
              <span className="font-mono tracking-wide">SKU {product.sku}</span>
            </p>
            <h1 className="mt-2 font-heading text-xl font-bold leading-snug tracking-tight text-neutral-950 sm:text-2xl">
              {product.name}
            </h1>

            <div className="mt-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.35)]">
              <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-500">Wholesale price</p>
              <p className="mt-1 flex items-baseline gap-1.5">
                <span className="font-heading text-3xl font-bold tracking-tight text-neutral-950">{formatRs(product.pricePerPc)}</span>
                <span className="text-sm text-neutral-500">/ piece</span>
              </p>
              {profit > 0 && (
                <p className="mt-1.5 text-sm text-neutral-600">
                  Retail ~{formatRs(product.marketRate)}
                  <span aria-hidden> · </span>
                  <span className="font-semibold text-emerald-700">
                    You earn {formatRs(profit)} / pc ({margin}%)
                  </span>
                </p>
              )}

              {stock !== "out" ? (
                <>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4">
                    <div className="flex items-center gap-3">
                      <div className="leading-tight">
                        <p className="text-sm font-medium text-neutral-900">Quantity</p>
                        <p className="text-xs text-neutral-500">Min. {minQty} pcs</p>
                      </div>
                      <QtyInput value={qty} onChange={setQty} min={minQty} suffix="pcs" />
                    </div>
                    <div className="text-right leading-tight">
                      <p className="text-xs text-neutral-500">Total</p>
                      <p className="font-heading text-xl font-bold text-neutral-950">{formatRs(total)}</p>
                    </div>
                  </div>
                  <Link
                    href={orderHref(product.slug, guest, qty)}
                    className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-base font-semibold text-white shadow-sm shadow-primary/30 transition hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    Order now
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                  <p className={cn("mt-2.5 text-center text-xs text-neutral-600", !authReady && "invisible")}>
                    {guest ? (
                      <>
                        You&apos;ll sign in first. New here?{" "}
                        <Link href="/apply" className="font-semibold text-primary hover:underline">
                          Sign up
                        </Link>{" "}
                        — it takes about 60 seconds.
                      </>
                    ) : (
                      "Add it to your cart or check out on the next page."
                    )}
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-5 rounded-xl bg-neutral-100 p-3.5 text-sm text-neutral-700">
                    This product is out of stock right now. Ask us and we&apos;ll tell you when it&apos;s back.
                  </p>
                  <div className="mt-4">
                    <AskChatButton
                      message={`Hi! When will "${product.name}" (${product.sku}) be back in stock?`}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-neutral-900 text-base font-semibold text-white hover:bg-primary"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden />
                      Ask about restock
                    </AskChatButton>
                  </div>
                </>
              )}
            </div>

            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-neutral-700">
              {PROMISES.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-orange-50 p-4">
              <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-orange-700" aria-hidden />
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-neutral-900">Need a bigger quantity or have a question?</p>
                <AskChatButton
                  message={`Hi! I have a question about "${product.name}" (${product.sku}).`}
                  className="mt-1 font-semibold text-orange-800 underline-offset-4 hover:underline"
                >
                  Chat with our team
                </AskChatButton>
              </div>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="mt-14 grid grid-cols-1 gap-10 border-t border-neutral-200 pt-10 lg:grid-cols-12 lg:gap-12">
          <section className="lg:col-span-7">
            <h2 className="font-heading text-xl font-bold">Description</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-neutral-700">
              {product.description || "No description yet."}
            </p>
          </section>
          <div className="space-y-10 lg:col-span-5">
            {specs.length > 0 && <DetailTable title="Specifications" rows={specs.map(s => ({ label: humanizeLabel(s.label), value: s.value }))} />}
            <DetailTable
              title="Shipping & payment"
              rows={[{ label: "Minimum order", value: `${minQty} pieces` }, ...SHIPPING]}
            />
          </div>
        </div>

        {more.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-heading text-2xl font-bold tracking-tight">More in {product.category}</h2>
              <Link
                href={catalogHref({ category: product.category })}
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-neutral-700 hover:text-primary"
              >
                View all <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {more.map(p => (
                <li key={p.id} className="[&>article]:h-full">
                  <CatalogProductCard product={p} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Phones: the price and the order button stay in reach (space on the right for the chat bubble). */}
      {stock !== "out" && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/95 py-3 pl-4 pr-[6.5rem] backdrop-blur md:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0">
              <p className="truncate font-heading text-lg font-bold leading-none text-neutral-950">
                {formatRs(product.pricePerPc)}
                <span className="text-xs font-normal text-neutral-500"> / pc</span>
              </p>
              <p className="mt-1 truncate text-[11px] text-neutral-500">
                {qty} pcs · {formatRs(total)}
              </p>
            </div>
            <Link
              href={orderHref(product.slug, guest, qty)}
              className="ml-auto flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Order now
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      )}

      {photos.length > 0 && (
        <ImageLightbox
          key={zoom.key}
          images={photos}
          index={zoom.index}
          open={zoom.open}
          alt={product.name}
          onIndexChange={i => {
            setZoom(z => ({ ...z, index: i }));
            const at = media.indexOf(photos[i]);
            if (at >= 0) setActive(at); // the page shows the last photo viewed
          }}
          onClose={() => setZoom(z => ({ ...z, open: false }))}
        />
      )}
    </>
  );
}

function DetailTable({ title, rows }: { title: string; rows: { label: string; value: string }[] }) {
  return (
    <section>
      <h2 className="font-heading text-xl font-bold">{title}</h2>
      <dl className="mt-4 divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200">
        {rows.map(r => (
          <div key={r.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3 text-sm">
            <dt className="text-neutral-500">{r.label}</dt>
            <dd className="font-medium text-neutral-900">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
