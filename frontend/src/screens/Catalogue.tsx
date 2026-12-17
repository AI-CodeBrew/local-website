"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Check,
  ChevronDown,
  Flame,
  Headphones,
  House,
  LayoutGrid,
  type LucideIcon,
  Package,
  Search,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  ToyBrick,
  X,
} from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { CatalogResults } from "@/components/catalog/CatalogResults";
import { PriceFilter } from "@/components/catalog/PriceFilter";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCatalogFilters } from "@/hooks/useCatalogFilters";
import { useMergedCatalog } from "@/hooks/useMergedCatalog";
import { SORT_OPTIONS, STOCK_OPTIONS, activeFilterCount, priceLabel, type SortKey, type StockFilter } from "@/lib/catalog";
import { fetchChinaDeliveryPrices, deliveryPriceForCategory } from "@/lib/supabase/chinaDeliveryApi";
import { cn } from "@/lib/utils";

type CatalogType = "standard" | "china";

const CATALOGS: { id: CatalogType; label: string; note: string }[] = [
  { id: "standard", label: "Local catalog", note: "Ready stock in Pakistan" },
  { id: "china", label: "China catalog", note: "Direct import" },
];

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Home: House,
  Electronics: Headphones,
  Kids: ToyBrick,
  Beauty: Sparkles,
  Fashion: Shirt,
};

/** The members' catalogue: search and filters that apply at once, each showing how many products it leaves. */
export default function CataloguePage() {
  const { merged: all, isLoading, error, refetch } = useMergedCatalog();
  // Kept in the address next to the filters, so it also survives opening a product and coming back.
  const catalog: CatalogType = useSearchParams().get("catalog") === "china" ? "china" : "standard";
  const products = useMemo(() => all.filter(p => (p.catalogType ?? "standard") === catalog), [all, catalog]);
  const {
    filters: f,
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

  const { data: chinaDeliveryPrices = [] } = useQuery({
    queryKey: ["china-delivery-prices"],
    queryFn: fetchChinaDeliveryPrices,
    staleTime: 60_000,
    enabled: catalog === "china",
  });

  const switchCatalog = (id: CatalogType) => {
    setDraft("");
    window.history.pushState(null, "", id === "china" ? "?catalog=china" : window.location.pathname);
  };

  const bounds = useMemo((): [number, number] => {
    const prices = products.map(p => p.pricePerPc).filter(p => p > 0);
    if (!prices.length) return [10, 1000];
    const low = Math.min(...prices);
    return [low, Math.max(low * 2, ...prices)];
  }, [products]);

  const sortLabel = SORT_OPTIONS.find(o => o.value === f.sort)?.label;
  const stockLabel = STOCK_OPTIONS.find(o => o.value === f.stock)?.label;
  const priceOn = f.min !== null || f.max !== null;
  const filterCount = activeFilterCount(f);
  const countText = `${results.length.toLocaleString("en-US")} ${results.length === 1 ? "product" : "products"}`;

  const price = (
    <PriceFilter
      bounds={bounds}
      points={facets.pricePoints}
      presetCounts={facets.prices}
      min={f.min}
      max={f.max}
      onChange={(min, max) => update({ min, max })}
    />
  );
  const stockOptions = [
    { value: "" as StockFilter, label: "Any stock", count: facets.allStock },
    ...STOCK_OPTIONS.map(o => ({ ...o, count: facets.stock[o.value] })),
  ];

  return (
    <div className="p-4 md:p-8 md:pt-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-2xl font-bold md:text-3xl">Catalogue</h1>
        <div role="group" aria-label="Catalog" className="grid grid-cols-2 gap-1 rounded-2xl bg-[hsl(24_50%_95%)] p-1">
          {CATALOGS.map(c => (
            <button
              key={c.id}
              type="button"
              aria-pressed={catalog === c.id}
              onClick={() => catalog !== c.id && switchCatalog(c.id)}
              className={cn(
                "rounded-xl px-4 py-1.5 text-left transition-colors",
                catalog === c.id ? "bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.18)]" : "text-neutral-600 hover:text-neutral-950",
              )}
            >
              <span className={cn("block font-heading text-sm font-bold", catalog === c.id && "text-primary")}>{c.label}</span>
              <span className="block text-xs text-neutral-600">{c.note}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stays in reach while scrolling, under the menu and the announcement line when there is one. */}
      <div className="sticky top-16 z-20 -mx-4 mt-2 bg-background px-4 py-3 md:-mx-8 md:px-8 [[data-ticker]~*_&]:top-[104px] sm:[[data-ticker]~*_&]:top-[108px]">
        <div className="flex gap-2">
          <form role="search" onSubmit={submitSearch} className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-neutral-500" aria-hidden />
            <input
              ref={searchRef}
              type="search"
              enterKeyHint="search"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              placeholder="Search products"
              aria-label="Search the catalogue"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white pl-10 pr-10 text-base text-neutral-950 outline-none transition placeholder:text-neutral-500 hover:border-neutral-400 focus:border-primary focus:ring-4 focus:ring-primary/15 sm:text-sm [&::-webkit-search-cancel-button]:appearance-none"
            />
            {draft && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            )}
          </form>

          <div className="hidden gap-2 lg:flex">
            <FilterMenu label="Price" value={priceOn ? priceLabel(f.min, f.max) : undefined} align="end" className="w-[470px]">
              {close => (
                <>
                  {price}
                  <MenuFooter
                    onClear={priceOn ? () => update({ min: null, max: null }) : undefined}
                    doneLabel={`Show ${countText}`}
                    onDone={close}
                  />
                </>
              )}
            </FilterMenu>
            <FilterMenu label="Stock" value={stockLabel}>
              {close => (
                <Options
                  label="Stock"
                  options={stockOptions}
                  value={f.stock}
                  onPick={stock => {
                    update({ stock });
                    close();
                  }}
                />
              )}
            </FilterMenu>
            <FilterMenu label="Sort" value={sortLabel} quiet align="end">
              {close => (
                <Options
                  label="Sort by"
                  options={SORT_OPTIONS}
                  value={f.sort}
                  onPick={sort => {
                    update({ sort });
                    close();
                  }}
                />
              )}
            </FilterMenu>
          </div>

          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className={cn(
              "flex h-11 shrink-0 items-center gap-2 rounded-xl border bg-white px-3.5 text-sm font-semibold text-neutral-950 lg:hidden",
              filterCount > 0 ? "border-primary" : "border-neutral-300",
            )}
          >
            <SlidersHorizontal className="h-[18px] w-[18px]" aria-hidden />
            Filters
            {filterCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">{filterCount}</span>
            )}
          </button>
        </div>
      </div>

      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 md:-mx-8 md:px-8">
        <Chip icon={LayoutGrid} on={!f.category} count={facets.allCategories} onClick={() => update({ category: "" })}>
          All
        </Chip>
        {facets.categories.map(c => (
          <Chip
            key={c.name}
            icon={CATEGORY_ICONS[c.name] ?? Package}
            on={f.category === c.name}
            count={c.count}
            onClick={() => update({ category: f.category === c.name ? "" : c.name })}
          >
            {c.name}
          </Chip>
        ))}
        <span aria-hidden className="h-6 w-px shrink-0 bg-neutral-300" />
        <Chip dot on={f.collection === "new"} count={facets.collections.new} onClick={() => update({ collection: f.collection === "new" ? "" : "new" })}>
          New arrivals
        </Chip>
        <Chip icon={Flame} on={f.collection === "hot"} count={facets.collections.hot} onClick={() => update({ collection: f.collection === "hot" ? "" : "hot" })}>
          Trending
        </Chip>
      </div>

      {catalog === "china" && chinaDeliveryPrices.length > 0 && (
        <div className="mt-4 rounded-card border border-olive/20 bg-olive/10 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-olive">
            <Package size={14} aria-hidden /> Delivery by category
          </p>
          <div className="flex flex-wrap gap-2">
            {chinaDeliveryPrices.map(d => (
              <span key={d.id} className="rounded-pill border border-border bg-card px-3 py-1 text-xs">
                {d.category}: <strong>Rs {d.deliveryPrice.toLocaleString()}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      <div
        ref={resultsTop}
        className="flex min-h-14 scroll-mt-[128px] flex-wrap items-center gap-2 py-3 [[data-ticker]~*_&]:scroll-mt-[172px]"
      >
        <p aria-live="polite" className="mr-1 text-sm font-semibold text-neutral-950">
          {isLoading ? "Loading products…" : !error && countText}
        </p>
        {chips.map(c => (
          <button
            key={c.label}
            type="button"
            onClick={() => removeChip(c.reset)}
            aria-label={`Remove filter: ${c.label}`}
            className="tour-pop flex h-8 items-center gap-1.5 rounded-full bg-[hsl(24_100%_93%)] pl-3 pr-2 text-[13px] font-semibold text-neutral-900 transition-colors hover:bg-[hsl(24_100%_87%)]"
          >
            {c.label}
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        ))}
        {chips.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="h-8 px-1.5 text-[13px] font-semibold text-neutral-700 underline underline-offset-4 hover:text-primary"
          >
            Clear all
          </button>
        )}
      </div>

      <CatalogResults
        status={isLoading ? "loading" : error && !all.length ? "failed" : "ready"}
        onRetry={() => void refetch()}
        visible={visible}
        total={results.length}
        onShowMore={showMore}
        query={f.q}
        hasFilters={chips.length > 0}
        onClear={clearAll}
        renderCard={p => (
          <ProductCard
            product={p}
            deliveryPrice={catalog === "china" ? deliveryPriceForCategory(chinaDeliveryPrices, p.category) : null}
          />
        )}
      />

      {/* Phones and tablets: the same filters in a panel that slides up. */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="flex max-h-[88svh] flex-col gap-0 rounded-t-3xl bg-white p-0">
          <SheetHeader className="border-b border-neutral-200 px-5 py-4 text-left">
            <SheetTitle className="font-heading text-lg">Filters</SheetTitle>
            <SheetDescription className="sr-only">Choose the order, price and stock of the products shown.</SheetDescription>
          </SheetHeader>
          <div className="mx-auto w-full max-w-xl flex-1 space-y-7 overflow-y-auto px-5 py-5">
            <Section title="Sort by">
              <Pills options={SORT_OPTIONS} value={f.sort} onPick={(sort: SortKey) => update({ sort })} />
            </Section>
            <Section title="Price per piece">{price}</Section>
            <Section title="Stock">
              <Pills options={stockOptions} value={f.stock} onPick={stock => update({ stock })} />
            </Section>
          </div>
          {/* Room on the right for the support button. */}
          <div className="border-t border-neutral-200 py-4 pl-5 pr-24">
            <div className="mx-auto flex max-w-xl gap-2">
              <button
                type="button"
                onClick={clearAll}
                disabled={chips.length === 0}
                className="h-12 rounded-full px-4 text-sm font-semibold text-neutral-800 hover:bg-neutral-100 disabled:opacity-40"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="h-12 flex-1 rounded-full bg-primary text-sm font-bold text-primary-foreground transition-colors hover:bg-accent-hover"
              >
                Show {countText}
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

/** One click on, one click off. */
function Chip({
  icon: Icon,
  dot,
  on,
  count,
  onClick,
  children,
}: {
  icon?: LucideIcon;
  /** A blinking red dot instead of an icon, for attention. */
  dot?: boolean;
  on: boolean;
  count: number;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      disabled={count === 0 && !on}
      className={cn(
        "flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors disabled:opacity-45",
        on ? "border-primary bg-primary text-primary-foreground" : "border-neutral-300 bg-white text-neutral-800 enabled:hover:border-primary",
      )}
    >
      {Icon && <Icon className={cn("h-4 w-4", !on && "text-primary")} aria-hidden />}
      {dot && <span aria-hidden className={cn("h-2 w-2 rounded-full", on ? "bg-white" : "animate-blink bg-red-600")} />}
      {children}
      <span className={cn("text-[13px] font-medium tabular-nums", on ? "text-white" : "text-neutral-500")}>{count}</span>
    </button>
  );
}

/** A button that opens a small panel. It shows the chosen value, and turns orange when that narrows the list. */
function FilterMenu({
  label,
  value,
  quiet,
  align = "start",
  className,
  children,
}: {
  label: string;
  value?: string;
  /** Always has a value (the sort order), so it never turns orange. */
  quiet?: boolean;
  align?: "start" | "end";
  className?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const on = !!value && !quiet;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "flex h-11 items-center gap-2 whitespace-nowrap rounded-xl border px-4 text-sm font-semibold text-neutral-950 outline-none transition-colors focus-visible:ring-4 focus-visible:ring-primary/20 data-[state=open]:border-primary",
          on ? "border-primary bg-[hsl(24_100%_95%)]" : "border-neutral-300 bg-white hover:border-neutral-400",
        )}
      >
        {quiet ? (
          <>
            <span className="font-medium text-neutral-600">{label}:</span> {value}
          </>
        ) : (
          value ?? label
        )}
        <ChevronDown className={cn("h-4 w-4 text-neutral-500 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        align={align}
        sideOffset={8}
        collisionPadding={12}
        aria-label={label}
        className={cn("max-h-[var(--radix-popover-content-available-height)] w-60 overflow-y-auto rounded-2xl border-neutral-200 bg-white p-2 shadow-[0_24px_50px_-16px_rgba(0,0,0,0.3)]", className && "p-5 pt-4", className)}
      >
        {children(() => setOpen(false))}
      </PopoverContent>
    </Popover>
  );
}

/** Stays in view at the bottom of the menu when the screen is too short for all of it. */
function MenuFooter({ onClear, doneLabel, onDone }: { onClear?: () => void; doneLabel: string; onDone: () => void }) {
  return (
    <div className="sticky -bottom-5 -mx-5 -mb-5 mt-3.5 flex gap-2 border-t border-neutral-200 bg-white px-5 py-3">
      <button
        type="button"
        onClick={onClear}
        disabled={!onClear}
        className="h-10 rounded-full px-4 text-sm font-semibold text-neutral-800 hover:bg-neutral-100 disabled:opacity-40"
      >
        Clear
      </button>
      <button
        type="button"
        onClick={onDone}
        className="h-10 flex-1 rounded-full bg-primary text-sm font-bold text-primary-foreground transition-colors hover:bg-accent-hover"
      >
        {doneLabel}
      </button>
    </div>
  );
}

interface Option<T extends string> {
  value: T;
  label: string;
  count?: number;
}

/** A list where one is chosen, for the menus. */
function Options<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onPick: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            disabled={o.count === 0 && !on}
            onClick={() => onPick(o.value)}
            className={cn(
              "flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm text-neutral-900 outline-none transition-colors enabled:hover:bg-neutral-100 focus-visible:bg-neutral-100 disabled:opacity-45",
              on && "font-bold",
            )}
          >
            <Check className={cn("h-4 w-4 shrink-0 text-primary", !on && "invisible")} strokeWidth={3} aria-hidden />
            <span className="flex-1">{o.label}</span>
            {o.count !== undefined && <span className="text-[13px] font-medium tabular-nums text-neutral-500">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** The same choice as buttons side by side, for the phone panel. */
function Pills<T extends string>({ options, value, onPick }: { options: Option<T>[]; value: T; onPick: (value: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            disabled={o.count === 0 && !on}
            onClick={() => onPick(o.value)}
            className={cn(
              "h-10 rounded-full border px-4 text-sm transition-colors disabled:opacity-45",
              on ? "border-primary bg-[hsl(24_100%_93%)] font-bold text-neutral-950" : "border-neutral-300 bg-white font-medium text-neutral-800",
            )}
          >
            {o.label}
            {o.count !== undefined && <span className="ml-1.5 font-medium text-neutral-500">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 font-heading text-base font-bold text-neutral-950">{title}</h3>
      {children}
    </section>
  );
}
