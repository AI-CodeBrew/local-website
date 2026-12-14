"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Boxes,
  MessageCircle,
  PackageSearch,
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
import { CatalogProductCard } from "@/components/public/CatalogProductCard";
import { AskChatButton } from "@/components/public/AskChatButton";
import { MIN_ORDER_QTY } from "@/components/QtyInput";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  COLLECTIONS,
  DEFAULT_FILTERS,
  PAGE_SIZE,
  PRICE_PRESETS,
  SORT_OPTIONS,
  activeFilterCount,
  applyFilters,
  buildIndex,
  computeFacets,
  filtersToSearch,
  parseFilters,
  priceLabel,
  searchScores,
  sortEntries,
  type CatalogFilters,
  type Facets,
  type SortKey,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

const NO_PRODUCTS: Product[] = [];

/** Writes the filters to the address bar. Next.js keeps useSearchParams in step with it. */
function writeUrl(f: CatalogFilters, mode: "push" | "replace") {
  const qs = filtersToSearch(f);
  const url = qs ? `?${qs}` : window.location.pathname;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

/**
 * The public catalogue (/catalog): every product, its price and stock, open to
 * everyone. Filters live in the URL, so a filtered view can be shared and survives
 * a visit to a product and back. Ordering needs an account (see CatalogProductCard).
 */
export default function PublicCatalog() {
  const params = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const { authReady, isLoggedIn } = useAuth();
  const guest = authReady && !isLoggedIn;

  // The same request, under the same key, as the members' catalogue, so the two share it.
  const query = useQuery({
    queryKey: ["db-catalog-products"],
    queryFn: fetchCatalogProductsFromDb,
    staleTime: 30_000,
  });
  const products = query.data ?? NO_PRODUCTS;
  const entries = useMemo(() => buildIndex(products), [products]);

  // The search box filters as you type; the address bar catches up when typing pauses.
  const [draft, setDraft] = useState(filters.q);
  const [urlQ, setUrlQ] = useState(filters.q);
  if (filters.q !== urlQ) {
    // The address changed by other means (Back, a link): show its search.
    setUrlQ(filters.q);
    if (filters.q !== draft.trim()) setDraft(filters.q);
  }
  const q = useDeferredValue(draft.trim());
  useEffect(() => {
    if (q === filters.q) return;
    const t = window.setTimeout(() => writeUrl({ ...filters, q }, "replace"), 350);
    return () => window.clearTimeout(t);
  }, [q, filters]);

  const live = useMemo(() => ({ ...filters, q }), [filters, q]);
  const scores = useMemo(() => searchScores(entries, q), [entries, q]);
  const results = useMemo(() => sortEntries(applyFilters(entries, live, scores), live.sort, scores), [entries, live, scores]);
  const facets = useMemo(() => computeFacets(entries, live, scores), [entries, live, scores]);

  // "Show more" count, back to one page whenever the filters change.
  const signature = filtersToSearch(live);
  const [shown, setShown] = useState({ signature, count: PAGE_SIZE });
  const count = shown.signature === signature ? shown.count : PAGE_SIZE;
  const visible = results.slice(0, count);

  const [sheetOpen, setSheetOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const resultsTop = useRef<HTMLDivElement>(null);

  // "/" jumps to the search box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const update = (patch: Partial<CatalogFilters>) => {
    writeUrl({ ...live, ...patch }, "push");
    // If the visitor had scrolled down the grid, bring the first results back into view.
    const el = resultsTop.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  };

  const clearSearch = () => {
    setDraft("");
    writeUrl({ ...live, q: "" }, "replace");
  };

  const clearAll = () => {
    setDraft("");
    update({ ...DEFAULT_FILTERS, sort: live.sort });
  };

  const onSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    writeUrl({ ...live, q: draft.trim() }, "replace");
    searchRef.current?.blur();
  };

  // The active filters as removable chips; `reset` is what removing one changes.
  const chips: { label: string; reset: Partial<CatalogFilters> }[] = [];
  if (q) chips.push({ label: `“${q}”`, reset: { q: "" } });
  if (live.category) chips.push({ label: live.category, reset: { category: "" } });
  if (live.collection) {
    const label = COLLECTIONS.find(c => c.value === live.collection)?.label ?? live.collection;
    chips.push({ label, reset: { collection: "" } });
  }
  if (live.min !== null || live.max !== null)
    chips.push({ label: priceLabel(live.min, live.max), reset: { min: null, max: null } });
  if (live.inStock) chips.push({ label: "In stock only", reset: { inStock: false } });

  const removeChip = (reset: Partial<CatalogFilters>) => {
    if ("q" in reset) clearSearch();
    else update(reset);
  };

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
            Wholesale catalog
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-balance text-sm text-neutral-600 sm:mt-3 sm:text-base">
            Ready stock in Pakistan, priced per piece. Order from {MIN_ORDER_QTY} pieces per product.
          </p>
          {guest && (
            <p className="mt-2 text-sm text-neutral-600">
              <Link href="/login?next=%2Fcatalog" className="font-semibold text-primary hover:underline">
                Sign in
              </Link>{" "}
              to order, or{" "}
              <Link href="/apply" className="font-semibold text-primary hover:underline">
                register free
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
          <form role="search" onSubmit={onSearchSubmit} className="relative min-w-0 flex-1 lg:max-w-xl">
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
            <select
              value={live.sort}
              onChange={e => update({ sort: e.target.value as SortKey })}
              className="h-11 rounded-full border border-neutral-200 bg-white pl-4 pr-9 text-sm font-medium text-neutral-900 outline-none hover:border-neutral-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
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
                  {q && ` for “${q}”`}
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

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4" aria-hidden>
              {Array.from({ length: 8 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : failed ? (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-14 text-center">
              <p className="font-heading text-lg font-bold">We couldn&apos;t load the catalog</p>
              <p className="mt-1 text-sm text-neutral-600">Check your connection and try again.</p>
              <button
                type="button"
                onClick={() => query.refetch()}
                className="mt-5 h-10 rounded-full bg-neutral-900 px-6 text-sm font-semibold text-white hover:bg-primary"
              >
                Try again
              </button>
            </div>
          ) : results.length === 0 ? (
            <EmptyState query={q} hasFilters={chips.length > 0} onClear={clearAll} />
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {visible.map((e, i) => (
                  <li key={e.product.id} className="[&>article]:h-full">
                    <CatalogProductCard product={e.product} eager={i < 4} />
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex flex-col items-center gap-3">
                <p className="text-sm text-neutral-600">
                  Showing {visible.length} of {results.length.toLocaleString("en-US")}
                </p>
                <div className="h-1 w-48 overflow-hidden rounded-full bg-neutral-200" aria-hidden>
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(visible.length / results.length) * 100}%` }} />
                </div>
                {visible.length < results.length && (
                  <button
                    type="button"
                    onClick={() => setShown({ signature, count: count + PAGE_SIZE })}
                    className="mt-2 h-11 rounded-full border border-neutral-300 bg-white px-8 text-sm font-semibold text-neutral-900 transition hover:border-neutral-900"
                  >
                    Show more products
                  </button>
                )}
              </div>
            </>
          )}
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
  onClick,
  children,
}: {
  active: boolean;
  count?: number;
  onClick: () => void;
  children: ReactNode;
}) {
  const empty = count === 0 && !active;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={empty}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
        active ? "bg-orange-50 font-semibold text-orange-800 ring-1 ring-orange-200" : "text-neutral-800 hover:bg-neutral-100",
        empty && "cursor-default text-neutral-400 hover:bg-transparent",
      )}
    >
      <span className="min-w-0 truncate">{children}</span>
      {count !== undefined && (
        <span className={cn("shrink-0 text-xs tabular-nums", active ? "text-orange-700" : "text-neutral-400")}>{count}</span>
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

      <FilterGroup title="Collection">
        {/* Clicking the chosen collection again turns it off. */}
        <div className="space-y-0.5">
          {COLLECTIONS.map(c => (
            <FilterOption
              key={c.value}
              active={f.collection === c.value}
              count={facets.collections[c.value]}
              onClick={() => onChange({ collection: f.collection === c.value ? "" : c.value })}
            >
              {c.label}
            </FilterOption>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Price per piece">
        <div className="space-y-0.5">
          <FilterOption active={anyPrice} count={facets.allPrices} onClick={() => onChange({ min: null, max: null })}>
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
              checked={f.inStock}
              onChange={e => onChange({ inStock: e.target.checked })}
              className="h-4 w-4 rounded accent-[hsl(24_90%_56%)]"
            />
            In stock only
          </span>
          <span className="text-xs tabular-nums text-neutral-400">{facets.inStock}</span>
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

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="aspect-square animate-pulse bg-neutral-100" />
      <div className="space-y-2.5 p-4">
        <div className="h-2.5 w-16 animate-pulse rounded bg-neutral-100" />
        <div className="h-3.5 w-full animate-pulse rounded bg-neutral-100" />
        <div className="h-3.5 w-2/3 animate-pulse rounded bg-neutral-100" />
        <div className="h-5 w-20 animate-pulse rounded bg-neutral-100" />
        <div className="h-9 w-full animate-pulse rounded-full bg-neutral-100" />
      </div>
    </div>
  );
}

function EmptyState({ query, hasFilters, onClear }: { query: string; hasFilters: boolean; onClear: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-14 text-center">
      <PackageSearch className="mx-auto h-10 w-10 text-neutral-400" aria-hidden />
      <p className="mt-4 font-heading text-lg font-bold">No products match{query ? ` “${query}”` : " these filters"}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-neutral-600">
        Try fewer words or another category. Can&apos;t find it at all? Our team in China can source it for you, from{" "}
        {MIN_ORDER_QTY} pieces.
      </p>
      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="h-11 rounded-full border border-neutral-300 bg-white px-6 text-sm font-semibold text-neutral-900 hover:border-neutral-900"
          >
            Clear filters
          </button>
        )}
        <div>
          <AskChatButton
            message={`Hi! I couldn't find this in the catalog${query ? `: ${query}` : ""}. Can you source it for me?`}
            className="flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Ask us to source it
          </AskChatButton>
        </div>
      </div>
    </div>
  );
}

function GuestBand() {
  return (
    <section className="bg-neutral-950 text-white">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Ready to stock up?</p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight md:text-3xl">
            Register free and order at wholesale prices.
          </h2>
          <p className="mt-2 text-sm text-white/70">Takes about 60 seconds. Already a member? Sign in and order from any product.</p>
        </div>
        <div className="flex shrink-0 gap-3">
          <Link href="/login?next=%2Fcatalog" className="flex h-12 items-center rounded-full border border-white/25 px-6 text-sm font-semibold hover:border-white">
            Sign in
          </Link>
          <Link href="/apply" className="group flex h-12 items-center gap-1.5 rounded-full bg-primary px-6 text-sm font-semibold text-white hover:bg-accent-hover">
            Register free
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
