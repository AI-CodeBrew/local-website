// The catalogues' filtering, sorting and URL handling, for the public products page and the
// members' one. Everything here is plain data in, data out; useCatalogFilters runs it on a page.

import type { Product } from "@/data/mockData";
import { normalize } from "@/lib/productSearch";

export type SortKey = "newest" | "trending" | "price-asc" | "price-desc" | "margin";
export type Collection = "" | "new" | "hot";
export type StockFilter = "" | "in" | "low";

export interface CatalogFilters {
  q: string;
  category: string;
  collection: Collection;
  /** Price per piece, inclusive. null = no limit. */
  min: number | null;
  max: number | null;
  stock: StockFilter;
  sort: SortKey;
}

export const DEFAULT_FILTERS: CatalogFilters = {
  q: "",
  category: "",
  collection: "",
  min: null,
  max: null,
  stock: "",
  sort: "newest",
};

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "trending", label: "Trending" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "margin", label: "Highest margin" },
];

export const COLLECTIONS: { value: Exclude<Collection, "">; label: string }[] = [
  { value: "new", label: "New arrivals" },
  { value: "hot", label: "Trending now" },
];

export const STOCK_OPTIONS: { value: Exclude<StockFilter, "">; label: string }[] = [
  { value: "in", label: "In stock only" },
  { value: "low", label: "Low stock" },
];

export const PRICE_PRESETS: { label: string; min: number | null; max: number | null }[] = [
  { label: "Under Rs 250", min: null, max: 250 },
  { label: "Rs 250 – 500", min: 250, max: 500 },
  { label: "Rs 500 – 1,000", min: 500, max: 1000 },
  { label: "Rs 1,000 – 2,500", min: 1000, max: 2500 },
  { label: "Rs 2,500 & above", min: 2500, max: null },
];

/** Products shown per "page" of the grid. */
export const PAGE_SIZE = 24;

/** Below this many pieces a product counts as low stock. */
export const LOW_STOCK = 100;

export function formatRs(n: number): string {
  return `Rs ${Math.round(n).toLocaleString("en-US")}`;
}

export function isInStock(p: Product): boolean {
  return p.status !== "sold_out" && p.stock > 0;
}

export function stockState(p: Product): "in" | "low" | "out" {
  if (!isInStock(p)) return "out";
  return p.stock < LOW_STOCK ? "low" : "in";
}

/** Retail margin in percent (what a reseller keeps when selling at the market rate), 0 when unknown. */
export function marginPct(p: Product): number {
  if (!(p.marketRate > p.pricePerPc) || p.marketRate <= 0) return 0;
  return Math.round(((p.marketRate - p.pricePerPc) / p.marketRate) * 100);
}

/**
 * Where an "Order" button goes. Signed-in members go straight to the product's
 * order page; visitors sign in first and are then sent there (the login page
 * honours `next`). `qty` carries the chosen quantity across.
 */
export function orderHref(slug: string, guest: boolean, qty?: number): string {
  const target = `/product/${encodeURIComponent(slug)}${qty ? `?qty=${qty}` : ""}`;
  return guest ? `/login?next=${encodeURIComponent(target)}` : target;
}

export function catalogHref(patch: Partial<CatalogFilters> = {}): string {
  const qs = filtersToSearch({ ...DEFAULT_FILTERS, ...patch });
  return qs ? `/products?${qs}` : "/products";
}

/** "mounting_type" → "Mounting type". */
export function humanizeLabel(label: string): string {
  const s = label.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

function num(v: string | null): number | null {
  if (v === null || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function parseFilters(params: Pick<URLSearchParams, "get">): CatalogFilters {
  const sort = params.get("sort") as SortKey | null;
  const collection = params.get("collection");
  const stock = params.get("stock");
  let min = num(params.get("min"));
  let max = num(params.get("max"));
  if (min !== null && max !== null && min > max) [min, max] = [max, min];
  return {
    q: params.get("q")?.trim() ?? "",
    category: params.get("category")?.trim() ?? "",
    collection: collection === "new" || collection === "hot" ? collection : "",
    min,
    max,
    stock: stock === "in" || stock === "low" ? stock : "",
    sort: SORT_OPTIONS.some(o => o.value === sort) ? (sort as SortKey) : "newest",
  };
}

export function filtersToSearch(f: CatalogFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.category) p.set("category", f.category);
  if (f.collection) p.set("collection", f.collection);
  if (f.min !== null) p.set("min", String(f.min));
  if (f.max !== null) p.set("max", String(f.max));
  if (f.stock) p.set("stock", f.stock);
  if (f.sort !== "newest") p.set("sort", f.sort);
  return p.toString();
}

/** The names filtersToSearch writes. Anything else in the address isn't a filter and is left alone. */
export const FILTER_PARAMS = ["q", "category", "collection", "min", "max", "stock", "sort"];

/** The search and filters that are on, as removable labels. `reset` is what removing one changes. */
export function activeChips(f: CatalogFilters): { label: string; reset: Partial<CatalogFilters> }[] {
  const chips: { label: string; reset: Partial<CatalogFilters> }[] = [];
  if (f.q) chips.push({ label: `“${f.q}”`, reset: { q: "" } });
  if (f.category) chips.push({ label: f.category, reset: { category: "" } });
  const collection = COLLECTIONS.find(c => c.value === f.collection);
  if (collection) chips.push({ label: collection.label, reset: { collection: "" } });
  if (f.min !== null || f.max !== null) chips.push({ label: priceLabel(f.min, f.max), reset: { min: null, max: null } });
  const stock = STOCK_OPTIONS.find(s => s.value === f.stock);
  if (stock) chips.push({ label: stock.label, reset: { stock: "" } });
  return chips;
}

export function priceLabel(min: number | null, max: number | null): string {
  const preset = PRICE_PRESETS.find(p => p.min === min && p.max === max);
  if (preset) return preset.label;
  if (min !== null && max !== null) return `${formatRs(min)} – ${formatRs(max)}`;
  if (min !== null) return `${formatRs(min)} & above`;
  if (max !== null) return `Up to ${formatRs(max)}`;
  return "Any price";
}

// ---------------------------------------------------------------------------
// Searching and filtering

export interface CatalogEntry {
  product: Product;
  /** Position in the API's order (newest first). */
  index: number;
  name: string;
  /** Everything a search may match: name, category, SKU, tags and description. */
  hay: string;
}

export function buildIndex(products: Product[]): CatalogEntry[] {
  return products.map((product, index) => ({
    product,
    index,
    name: normalize(product.name),
    hay: normalize(
      [product.name, product.category, product.sku, product.tags.join(" "), product.description].join(" "),
    ),
  }));
}

/**
 * Search relevance per matching product id (0 = every word is in the name,
 * 1 = found elsewhere, e.g. the description). null when there is no query.
 */
export function searchScores(entries: CatalogEntry[], q: string): Map<string, number> | null {
  const words = normalize(q).split(" ").filter(Boolean);
  if (words.length === 0) return null;
  const scores = new Map<string, number>();
  for (const e of entries) {
    if (!words.every(w => e.hay.includes(w))) continue;
    scores.set(e.product.id, words.every(w => e.name.includes(w)) ? 0 : 1);
  }
  return scores;
}

function matchesStock(p: Product, stock: Exclude<StockFilter, "">): boolean {
  return stock === "low" ? stockState(p) === "low" : isInStock(p);
}

type Facet = "category" | "collection" | "price" | "stock";

/** The entries passing every filter, except the one named by `skip` (used to count a facet's options). */
export function applyFilters(
  entries: CatalogEntry[],
  f: CatalogFilters,
  scores: Map<string, number> | null,
  skip?: Facet,
): CatalogEntry[] {
  return entries.filter(({ product: p }) => {
    if (scores && !scores.has(p.id)) return false;
    if (skip !== "category" && f.category && p.category !== f.category) return false;
    if (skip !== "collection" && f.collection && !p.tags.includes(f.collection)) return false;
    if (skip !== "price") {
      if (f.min !== null && p.pricePerPc < f.min) return false;
      if (f.max !== null && p.pricePerPc > f.max) return false;
    }
    if (skip !== "stock" && f.stock && !matchesStock(p, f.stock)) return false;
    return true;
  });
}

/** Sorted copy. Out-of-stock products always go last; a search puts name matches first. */
export function sortEntries(
  entries: CatalogEntry[],
  sort: SortKey,
  scores: Map<string, number> | null,
): CatalogEntry[] {
  const trend = (p: Product) => (p.tags.includes("hot") ? 2 : 0) + (p.showInTrending ? 1 : 0);
  const by: Record<SortKey, (a: CatalogEntry, b: CatalogEntry) => number> = {
    newest: (a, b) => (scores ? scores.get(a.product.id)! - scores.get(b.product.id)! : 0),
    trending: (a, b) => trend(b.product) - trend(a.product),
    "price-asc": (a, b) => a.product.pricePerPc - b.product.pricePerPc,
    "price-desc": (a, b) => b.product.pricePerPc - a.product.pricePerPc,
    margin: (a, b) => marginPct(b.product) - marginPct(a.product),
  };
  return [...entries].sort(
    (a, b) =>
      Number(!isInStock(a.product)) - Number(!isInStock(b.product)) || by[sort](a, b) || a.index - b.index,
  );
}

export interface Facets {
  /** Every category in the catalogue (largest first), with how many products match the other filters. */
  categories: { name: string; count: number }[];
  /** Matches for the other filters, whatever the category. */
  allCategories: number;
  collections: Record<Exclude<Collection, "">, number>;
  prices: number[];
  /** The price of every match for the other filters, whatever its price. */
  pricePoints: number[];
  allStock: number;
  stock: Record<Exclude<StockFilter, "">, number>;
}

export function computeFacets(
  entries: CatalogEntry[],
  f: CatalogFilters,
  scores: Map<string, number> | null,
): Facets {
  const sizes = new Map<string, number>();
  for (const e of entries) {
    const c = e.product.category;
    if (c) sizes.set(c, (sizes.get(c) ?? 0) + 1);
  }
  const byCategory = applyFilters(entries, f, scores, "category");
  const matches = new Map<string, number>();
  for (const e of byCategory) matches.set(e.product.category, (matches.get(e.product.category) ?? 0) + 1);

  const byCollection = applyFilters(entries, f, scores, "collection");
  const byPrice = applyFilters(entries, f, scores, "price");
  const byStock = applyFilters(entries, f, scores, "stock");

  return {
    categories: [...sizes.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name]) => ({ name, count: matches.get(name) ?? 0 })),
    allCategories: byCategory.length,
    collections: {
      new: byCollection.filter(e => e.product.tags.includes("new")).length,
      hot: byCollection.filter(e => e.product.tags.includes("hot")).length,
    },
    prices: PRICE_PRESETS.map(
      r =>
        byPrice.filter(
          e => (r.min === null || e.product.pricePerPc >= r.min) && (r.max === null || e.product.pricePerPc <= r.max),
        ).length,
    ),
    pricePoints: byPrice.map(e => e.product.pricePerPc),
    allStock: byStock.length,
    stock: {
      in: byStock.filter(e => matchesStock(e.product, "in")).length,
      low: byStock.filter(e => matchesStock(e.product, "low")).length,
    },
  };
}

/** How many filters (not counting search and sort) are on. */
export function activeFilterCount(f: CatalogFilters): number {
  return (
    Number(!!f.category) + Number(!!f.collection) + Number(f.min !== null || f.max !== null) + Number(!!f.stock)
  );
}
