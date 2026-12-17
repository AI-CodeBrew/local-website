"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronDown,
  ArrowUpRight,
  Boxes,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  X,
} from "lucide-react";
import type { Product } from "@/data/mockData";
import { fetchCatalogProductsFromDb } from "@/lib/supabase/productsApi";
import { useAuth } from "@/contexts/AuthContext";
import { useCatalogFilters } from "@/hooks/useCatalogFilters";
import { CatalogResults } from "@/components/catalog/CatalogResults";
import { CatalogProductCard } from "@/components/public/CatalogProductCard";
import { MIN_ORDER_QTY } from "@/components/QtyInput";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  COLLECTIONS,
  PRICE_PRESETS,
  SORT_OPTIONS,
  activeFilterCount,
  type CatalogFilters,
  type Facets,
  type SortKey,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

const NO_PRODUCTS: Product[] = [];

/**
 * The public catalogue (/products): every product, its price and stock, open to
 * everyone. Filters live in the URL, so a filtered view can be shared and survives
 * a visit to a product and back. Ordering needs an account (see CatalogProductCard).
 */
export default function PublicCatalog() {
  const { authReady, isLoggedIn } = useAuth();
  const guest = authReady && !isLoggedIn;

  // The same request, under the same key, as the members' catalogue, so the two share it.
  const query = useQuery({
    queryKey: ["db-catalog-products"],
    queryFn: fetchCatalogProductsFromDb,
    staleTime: 30_000,
  });
  const products = query.data ?? NO_PRODUCTS;
  const {
    filters: live,
    draft,
    setDraft,
    results,
    visible,
    showMore,
    facets,
    chips,
    searchRef,
    resultsTop,
    update,
    clearSearch,
    clearAll,
    removeChip,
    submitSearch,
  } = useCatalogFilters(products);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filterCount = activeFilterCount(live);
  const loading = query.isPending;
  const failed = query.isError && products.length === 0;

  return (
    <>
      {/* Title band: centred, compact (short on phones, so the first products show without scrolling). */}
      <section className="relative overflow-hidden border-b border-neutral-200 bg-[hsl(24_100%_98%)]">
        {/* A faint grid, fading out towards the edges. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(23,23,23,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(23,23,23,0.045)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
        />
        <div className="relative mx-auto max-w-5xl px-4 py-5 text-center sm:px-6 sm:py-6 lg:py-7">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            B2B wholesale · Direct from importers
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-neutral-950 md:text-4xl lg:text-[44px] lg:leading-[1.1]">
            Wholesale Products
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-balance text-sm text-neutral-600 sm:mt-3 sm:text-base">
            Ready stock in Pakistan, priced per piece. Order from {MIN_ORDER_QTY} pieces per product.
          </p>
          {guest && (
            <p className="mt-2 text-sm text-neutral-600">
              <Link href="/login?next=%2Fproducts" className="font-semibold text-primary hover:underline">
                Sign in
              </Link>{" "}
              to order, or{" "}
              <Link href="/apply" className="font-semibold text-primary hover:underline">
                sign up
              </Link>
              .
            </p>
          )}
          <ul className="mx-auto mt-5 hidden w-fit items-center divide-x divide-neutral-200 rounded-full border border-neutral-200 bg-white/90 py-2 text-[13px] text-neutral-700 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.25)] md:flex">
            {[
              { icon: Boxes, text: products.length ? `${products.length} products` : "Hundreds of products" },
              { icon: Truck, text: "48-hour dispatch" },
              { icon: ShieldCheck, text: "Quality-checked" },
              { icon: RotateCcw, text: "7-day returns" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 whitespace-nowrap px-4">
                <Icon className="h-4 w-4 text-primary" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Toolbar: search, filters (phones and tablets), sort */}
      <div className="sticky top-16 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
          <form role="search" onSubmit={submitSearch} className="relative min-w-0 flex-1 lg:max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden />
            <input
              ref={searchRef}
              type="search"
              enterKeyHint="search"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              placeholder={products.length ? `Search ${products.length} products…` : "Search products…"}
              aria-label="Search the catalog"
              className="h-11 w-full rounded-full border border-neutral-200 bg-neutral-50 pl-10 pr-10 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-500 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {draft ? (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-neutral-300 bg-white px-1.5 font-mono text-[11px] text-neutral-500 lg:block">
                /
              </kbd>
            )}
          </form>

          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="relative flex h-11 shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-800 hover:border-neutral-400 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Filters</span>
            <span className="sr-only sm:hidden">Filters and sort</span>
            {filterCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">
                {filterCount}
              </span>
            )}
          </button>

          <label className="ml-auto hidden shrink-0 items-center gap-2 text-sm sm:flex">
            <span className="text-neutral-500">Sort by</span>
            {/* As wide as the chosen option, so the arrow stays next to the text. */}
            <span className="relative">
              <select
                value={live.sort}
                onChange={e => update({ sort: e.target.value as SortKey })}
                className="h-11 cursor-pointer appearance-none rounded-full border border-neutral-200 bg-white pl-5 pr-11 text-sm font-medium text-neutral-900 outline-none transition-colors [field-sizing:content] hover:border-neutral-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" aria-hidden />
            </span>
          </label>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 lg:flex lg:gap-8">
        {/* Filters (large screens) */}
        <aside aria-label="Filters" className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-[9.75rem] max-h-[calc(100vh-10.75rem)] overflow-y-auto pb-6 pr-2">
            <FilterPanel filters={live} facets={facets} onChange={update} onClear={clearAll} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Categories as chips on phones and tablets */}
          {facets.categories.length > 0 && (
            <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:hidden [&::-webkit-scrollbar]:hidden">
              {[{ name: "", label: "All", count: facets.allCategories }, ...facets.categories.map(c => ({ ...c, label: c.name }))].map(c => (
                <button
                  key={c.label}
                  type="button"
                  aria-pressed={live.category === c.name}
                  onClick={() => update({ category: c.name })}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors",
                    live.category === c.name
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400",
                  )}
                >
                  {c.label}
                  <span className={live.category === c.name ? "text-white/60" : "text-neutral-400"}>{c.count}</span>
                </button>
              ))}
            </div>
          )}

          {/* Where the page scrolls back to when the filters change. The result count isn't shown,
              but screen readers still hear it. */}
          <div ref={resultsTop} className="scroll-mt-[9.5rem]">
            <p className="sr-only" aria-live="polite">
              {loading ? (
                "Loading products…"
              ) : failed ? (
                "Products couldn't be loaded"
              ) : (
                <>
                  <strong className="font-semibold text-neutral-900">{results.length.toLocaleString("en-US")}</strong>{" "}
                  {results.length === 1 ? "product" : "products"}
                  {live.category && ` in ${live.category}`}
                  {live.q && ` for “${live.q}”`}
                </>
              )}
            </p>
          </div>

          {chips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {chips.map(c => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => removeChip(c.reset)}
                  aria-label={`Remove filter: ${c.label}`}
                  className="flex h-8 items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 pl-3 pr-2 text-xs font-medium text-orange-800 hover:border-orange-300 hover:bg-orange-100"
                >
                  {c.label}
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              ))}
              {chips.length > 1 && (
                <button type="button" onClick={clearAll} className="h-8 px-2 text-xs font-semibold text-neutral-600 underline-offset-4 hover:text-neutral-900 hover:underline">
                  Clear all
                </button>
              )}
            </div>
          )}

          <CatalogResults
            status={loading ? "loading" : failed ? "failed" : "ready"}
            onRetry={() => void query.refetch()}
            visible={visible}
            total={results.length}
            onShowMore={showMore}
            query={live.q}
            hasFilters={chips.length > 0}
            onClear={clearAll}
            renderCard={(product, i) => <CatalogProductCard product={product} eager={i < 4} />}
          />
        </div>
      </div>

      {guest && <GuestBand />}

      {/* Filters and sort (phones and tablets) */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="left" className="theme-landing flex w-[88vw] max-w-sm flex-col gap-0 bg-white p-0">
          <SheetHeader className="border-b border-neutral-200 px-5 py-4 text-left">
            <SheetTitle className="font-heading text-lg">Filters</SheetTitle>
            <SheetDescription className="sr-only">Narrow down the catalog and choose the order.</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <FilterPanel filters={live} facets={facets} onChange={update} onClear={clearAll} showSort />
          </div>
          <div className="flex gap-3 border-t border-neutral-200 p-4">
            <button
              type="button"
              onClick={clearAll}
              disabled={chips.length === 0}
              className="h-11 rounded-full px-4 text-sm font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="h-11 flex-1 rounded-full bg-neutral-900 text-sm font-semibold text-white hover:bg-primary"
            >
              Show {results.length.toLocaleString("en-US")} {results.length === 1 ? "product" : "products"}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

// ---------------------------------------------------------------------------

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-neutral-500">{title}</legend>
      {children}
    </fieldset>
  );
}

function FilterOption({
  active,
  count,
  highlight = false,
  onClick,
  children,
}: {
  active: boolean;
  count?: number;
  /** Red, and blinking until it's chosen, to draw attention to it. */
  highlight?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  const empty = count === 0 && !active;
  const red = highlight && !empty;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={empty}
      className={cn(
        "group flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
        active ? "bg-orange-50 font-semibold text-orange-800 ring-1 ring-orange-200" : "text-neutral-800 hover:bg-neutral-100",
        red && "font-semibold text-red-600 hover:bg-red-50",
        red && active && "bg-red-50 text-red-700 ring-red-200",
        empty && "cursor-default text-neutral-400 hover:bg-transparent",
      )}
    >
      <span className={cn("min-w-0 truncate", red && !active && "animate-blink group-hover:animate-none")}>
        {children}
        {red && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-red-600 align-middle" aria-hidden />}
      </span>
      {count !== undefined && (
        <span className={cn("shrink-0 text-xs tabular-nums", active ? "text-orange-700" : "text-neutral-400", red && "text-red-600")}>{count}</span>
      )}
    </button>
  );
}

function FilterPanel({
  filters: f,
  facets,
  onChange,
  onClear,
  showSort = false,
}: {
  filters: CatalogFilters;
  facets: Facets;
  onChange: (patch: Partial<CatalogFilters>) => void;
  onClear: () => void;
  showSort?: boolean;
}) {
  const anyPrice = f.min === null && f.max === null;
  const unknownCategory = f.category && !facets.categories.some(c => c.name === f.category);

  return (
    <div className="space-y-7">
      {showSort && (
        <FilterGroup title="Sort by">
          <div className="space-y-0.5">
            {SORT_OPTIONS.map(o => (
              <FilterOption key={o.value} active={f.sort === o.value} onClick={() => onChange({ sort: o.value })}>
                {o.label}
              </FilterOption>
            ))}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Collection">
        {/* Clicking the chosen collection again turns it off. */}
        <div className="space-y-0.5">
          {COLLECTIONS.map(c => (
            <FilterOption
              key={c.value}
              active={f.collection === c.value}
              highlight={c.value === "new"}
              count={facets.collections[c.value]}
              onClick={() => onChange({ collection: f.collection === c.value ? "" : c.value })}
            >
              {c.label}
            </FilterOption>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Category">
        <div className="space-y-0.5">
          <FilterOption active={!f.category} count={facets.allCategories} onClick={() => onChange({ category: "" })}>
            All products
          </FilterOption>
          {facets.categories.map(c => (
            <FilterOption key={c.name} active={f.category === c.name} count={c.count} onClick={() => onChange({ category: c.name })}>
              {c.name}
            </FilterOption>
          ))}
          {unknownCategory && (
            <FilterOption active count={0} onClick={() => onChange({ category: "" })}>
              {f.category}
            </FilterOption>
          )}
        </div>
      </FilterGroup>

      <FilterGroup title="Price per piece">
        <div className="space-y-0.5">
          <FilterOption active={anyPrice} count={facets.pricePoints.length} onClick={() => onChange({ min: null, max: null })}>
            Any price
          </FilterOption>
          {PRICE_PRESETS.map((p, i) => (
            <FilterOption
              key={p.label}
              active={f.min === p.min && f.max === p.max}
              count={facets.prices[i]}
              onClick={() => onChange({ min: p.min, max: p.max })}
            >
              {p.label}
            </FilterOption>
          ))}
        </div>
        <PriceRangeForm key={`${f.min}-${f.max}`} min={f.min} max={f.max} onApply={(min, max) => onChange({ min, max })} />
      </FilterGroup>

      <FilterGroup title="Availability">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100">
          <span className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={f.stock === "in"}
              onChange={e => onChange({ stock: e.target.checked ? "in" : "" })}
              className="h-4 w-4 rounded accent-[hsl(24_90%_56%)]"
            />
            In stock only
          </span>
          <span className="text-xs tabular-nums text-neutral-400">{facets.stock.in}</span>
        </label>
      </FilterGroup>

      {activeFilterCount(f) > 0 && (
        <button type="button" onClick={onClear} className="text-sm font-semibold text-neutral-700 underline underline-offset-4 hover:text-neutral-950">
          Clear all filters
        </button>
      )}
    </div>
  );
}

/** Custom min–max price. Re-mounted (via `key`) when the price filter changes elsewhere. */
function PriceRangeForm({
  min,
  max,
  onApply,
}: {
  min: number | null;
  max: number | null;
  onApply: (min: number | null, max: number | null) => void;
}) {
  const [lo, setLo] = useState(min === null ? "" : String(min));
  const [hi, setHi] = useState(max === null ? "" : String(max));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const a = lo.trim() === "" ? null : Math.max(0, Math.round(Number(lo)));
    const b = hi.trim() === "" ? null : Math.max(0, Math.round(Number(hi)));
    if ((a !== null && Number.isNaN(a)) || (b !== null && Number.isNaN(b))) return;
    if (a !== null && b !== null && a > b) onApply(b, a);
    else onApply(a, b);
  };

  const input =
    "h-9 w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-2.5 text-sm text-neutral-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15";

  return (
    <form onSubmit={submit} className="mt-3 flex items-center gap-2 px-1">
      <label className="min-w-0 flex-1">
        <span className="sr-only">Minimum price (Rs)</span>
        <input inputMode="numeric" value={lo} onChange={e => setLo(e.target.value.replace(/[^\d]/g, ""))} placeholder="Min" className={input} />
      </label>
      <span className="text-neutral-400" aria-hidden>
        –
      </span>
      <label className="min-w-0 flex-1">
        <span className="sr-only">Maximum price (Rs)</span>
        <input inputMode="numeric" value={hi} onChange={e => setHi(e.target.value.replace(/[^\d]/g, ""))} placeholder="Max" className={input} />
      </label>
      <button type="submit" className="h-9 shrink-0 rounded-lg bg-neutral-900 px-3 text-xs font-semibold text-white hover:bg-primary">
        Go
      </button>
    </form>
  );
}

function GuestBand() {
  return (
    <section className="bg-neutral-950 text-white">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Ready to stock up?</p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-white md:text-3xl">
            Sign up and order at wholesale prices.
          </h2>
          <p className="mt-2 text-sm text-white/70">Takes about 60 seconds. Already a member? Sign in and order from any product.</p>
        </div>
        <div className="flex shrink-0 gap-3">
          <Link href="/login?next=%2Fproducts" className="flex h-12 items-center rounded-full border border-white/25 px-6 text-sm font-semibold hover:border-white">
            Sign in
          </Link>
          <Link href="/apply" className="group flex h-12 items-center gap-1.5 rounded-full bg-primary px-6 text-sm font-semibold text-white hover:bg-accent-hover">
            Sign up
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
