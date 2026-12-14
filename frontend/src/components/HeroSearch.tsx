"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageCircle,
  PackageSearch,
  Search,
  X,
} from "lucide-react";
import { ProductMedia } from "@/components/ProductMedia";
import { QtyInput, MIN_ORDER_QTY } from "@/components/QtyInput";
import {
  fetchLatestProducts,
  fetchSearchIndex,
  highlight,
  searchProducts,
  topCategories,
  type SearchItem,
} from "@/lib/productSearch";
import { isSupportChatReady, openSupportChat } from "@/lib/supportChat";
import { cn } from "@/lib/utils";

const MAX_RESULTS = 6;
const LATEST_COUNT = 24;

// Warm dark glass, so the panel stands out on the hero photo. The active tab uses the
// panel's top colour so the two read as one piece.
const PANEL_TOP = "hsl(20 22% 14% / 0.88)";
const PANEL_BOTTOM = "hsl(20 16% 24% / 0.78)";
const TAB_IDLE = "hsl(20 22% 14% / 0.55)";

type Tab = "search" | "source";

const rupees = (n: number) => `Rs ${Math.round(n).toLocaleString()}`;

/** Shortens a product name for the rotating placeholder, at a word boundary. */
function shortName(name: string, max = 26): string {
  if (name.length <= max) return name;
  const cut = name.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 10 ? cut.lastIndexOf(" ") : max).trim()}…`;
}

function catalogueUrl(query: string, category: string): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (category) params.set("category", category);
  const qs = params.toString();
  return qs ? `/catalog?${qs}` : "/catalog";
}

/**
 * The home page's search console: instant search over the catalogue, a "source it for me"
 * request that opens the live chat, and the newest products from the catalogue.
 * `aside` is shown on the tab row, to the right of the tabs.
 */
export function HeroSearch({ aside }: { aside?: ReactNode }) {
  const [tab, setTab] = useState<Tab>("search");
  const [sourceDraft, setSourceDraft] = useState("");
  const tabsId = useId();

  // The same products, in the same order, that members see in their catalogue.
  const latest = useQuery({
    queryKey: ["latest-products", LATEST_COUNT],
    queryFn: () => fetchLatestProducts(LATEST_COUNT),
    staleTime: 60_000,
  });
  const latestItems = useMemo(() => latest.data ?? [], [latest.data]);

  const askToSource = (what: string) => {
    setSourceDraft(what);
    setTab("source");
  };

  return (
    <div>
      {/* On large screens `aside` sits at the right end of the tab row, clear of the panel;
          on smaller ones it goes above the tabs, so the tabs stay joined to the panel. */}
      <div className="flex flex-col gap-8 lg:flex-row-reverse lg:items-end lg:justify-between lg:gap-6">
        {aside && <div className="lg:pb-3">{aside}</div>}
        <div role="tablist" aria-label="Find products" className="flex gap-1">
          {(
            [
              ["search", Search, "Search catalogue", "Search"],
              ["source", PackageSearch, "Source it for me", "Source it"],
            ] as const
          ).map(([key, Icon, label, shortLabel]) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`${tabsId}-${key}`}
              aria-selected={tab === key}
              aria-label={label}
              aria-controls={`${tabsId}-${key}-panel`}
              onClick={() => setTab(key)}
              style={{ backgroundColor: tab === key ? PANEL_TOP : TAB_IDLE }}
              className={cn(
                "flex items-center gap-2 rounded-t-2xl px-5 py-3 font-heading text-sm font-bold backdrop-blur-md transition-colors sm:px-7 sm:py-3.5 sm:text-base",
                tab === key ? "text-white" : "text-white/60 hover:text-white",
              )}
            >
              <Icon className={cn("h-4 w-4 sm:h-[18px] sm:w-[18px]", tab === key && "text-primary")} aria-hidden />
              <span className="sm:hidden" aria-hidden>
                {shortLabel}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        className="rounded-3xl rounded-tl-none p-4 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.6)] backdrop-blur-md sm:p-6"
        style={{ backgroundImage: `linear-gradient(to bottom, ${PANEL_TOP}, ${PANEL_BOTTOM})` }}
      >
        <div role="tabpanel" id={`${tabsId}-search-panel`} aria-labelledby={`${tabsId}-search`} hidden={tab !== "search"}>
          <SearchTab examples={latestItems} onAskToSource={askToSource} />
        </div>
        <div role="tabpanel" id={`${tabsId}-source-panel`} aria-labelledby={`${tabsId}-source`} hidden={tab !== "source"}>
          {tab === "source" && <SourceTab key={sourceDraft} initialProduct={sourceDraft} />}
        </div>

        <ProductStrip items={latestItems} loading={latest.isPending} failed={latest.isError} />
      </div>
    </div>
  );
}

function SearchTab({ examples: exampleItems, onAskToSource }: { examples: SearchItem[]; onAskToSource: (q: string) => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  // The full search list is only fetched once the visitor shows interest, to keep the page light.
  const [wantIndex, setWantIndex] = useState(false);
  const [placeholderAt, setPlaceholderAt] = useState(0);

  const index = useQuery({
    queryKey: ["product-search-index"],
    queryFn: fetchSearchIndex,
    enabled: wantIndex,
    staleTime: 5 * 60_000,
  });

  const items: SearchItem[] = useMemo(() => index.data ?? [], [index.data]);
  const results = useMemo(() => searchProducts(items, query, category), [items, query, category]);
  const shown = results.slice(0, MAX_RESULTS);
  const allCategories = useMemo(() => topCategories(items.length ? items : exampleItems, 50), [items, exampleItems]);
  const popular = allCategories.slice(0, 5);
  const examples = useMemo(() => exampleItems.slice(0, 6).map(p => shortName(p.name)), [exampleItems]);

  const hasInput = query.trim().length > 0 || category !== "";
  const showList = open && hasInput;

  // Rotate example searches in the placeholder while the box is idle.
  useEffect(() => {
    if (focused || query || examples.length < 2) return;
    const id = setInterval(() => setPlaceholderAt(i => i + 1), 3500);
    return () => clearInterval(id);
  }, [focused, query, examples.length]);

  // If the visitor typed before the page finished loading, pick up what they typed.
  useEffect(() => {
    const el = inputRef.current;
    if (!el?.value) return;
    queueMicrotask(() => {
      setQuery(el.value);
      setWantIndex(true);
      setOpen(document.activeElement === el);
    });
  }, []);

  // "/" anywhere on the page jumps to the search box.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      if (!inputRef.current || inputRef.current.offsetParent === null) return;
      e.preventDefault();
      inputRef.current.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const placeholder = examples.length
    ? `Try “${examples[placeholderAt % examples.length]}”`
    : "Find the product you're looking for";

  const goToResults = () => {
    if (!hasInput) {
      inputRef.current?.focus();
      return;
    }
    setOpen(false);
    router.push(catalogueUrl(query, category));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (open && active >= 0 && shown[active]) {
      setOpen(false);
      router.push(`/catalog/${shown[active].slug}`);
      return;
    }
    goToResults();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!shown.length) return;
      e.preventDefault();
      setOpen(true);
      const down = e.key === "ArrowDown";
      setActive(a => (down ? (a + 1 >= shown.length ? 0 : a + 1) : a <= 0 ? shown.length - 1 : a - 1));
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      setActive(-1);
    }
  };

  const pickCategory = (c: string) => {
    setWantIndex(true);
    setCategory(c);
    setQuery("");
    setActive(-1);
    setOpen(true);
    inputRef.current?.focus();
  };

  return (
    <div onPointerEnter={() => setWantIndex(true)}>
      <form role="search" onSubmit={onSubmit} className="relative">
        <div
          className={cn(
            "flex h-14 items-center rounded-full bg-white px-1.5 shadow-lg ring-2 transition-shadow sm:h-[60px] sm:pl-2",
            focused ? "ring-primary/70" : "ring-transparent",
          )}
        >
          <label className="relative hidden h-full shrink-0 items-center sm:flex">
            <span className="sr-only">Category</span>
            <select
              value={category}
              onChange={e => pickCategory(e.target.value)}
              onFocus={() => setWantIndex(true)}
              className="h-full max-w-[190px] cursor-pointer appearance-none rounded-l-full bg-transparent py-0 pl-5 pr-9 font-heading text-sm font-bold text-neutral-900 outline-none"
            >
              <option value="">All categories</option>
              {allCategories.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-neutral-500" aria-hidden />
          </label>
          <span className="hidden h-7 w-px shrink-0 bg-neutral-200 sm:block" aria-hidden />

          <div className="relative flex h-full min-w-0 flex-1 items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-neutral-500 sm:left-4" aria-hidden />
            <input
              ref={inputRef}
              type="search"
              role="combobox"
              aria-label="Search products"
              aria-expanded={showList}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
              autoComplete="off"
              enterKeyHint="search"
              value={query}
              placeholder={placeholder}
              onChange={e => {
                setQuery(e.target.value);
                setWantIndex(true);
                setOpen(true);
                setActive(-1);
              }}
              onFocus={() => {
                setFocused(true);
                setWantIndex(true);
                if (hasInput) setOpen(true);
              }}
              onBlur={() => {
                setFocused(false);
                setOpen(false);
                setActive(-1);
              }}
              onKeyDown={onKeyDown}
              className="h-full w-full min-w-0 bg-transparent pl-10 pr-9 text-[15px] text-neutral-900 outline-none placeholder:text-neutral-500 sm:pl-11 [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => {
                  setQuery("");
                  setActive(-1);
                  inputRef.current?.focus();
                }}
                className="absolute right-1.5 rounded-full p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              !focused && (
                <kbd
                  className="pointer-events-none absolute right-3 hidden rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-mono text-[11px] text-neutral-500 md:block"
                  aria-hidden
                >
                  /
                </kbd>
              )
            )}
          </div>

          <button
            type="submit"
            onMouseDown={e => e.preventDefault()}
            className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-4 font-heading text-sm font-bold text-primary-foreground transition-colors hover:bg-accent-hover sm:h-12 sm:px-8 sm:text-base"
            aria-label="Search"
          >
            <Search className="h-4 w-4 sm:hidden" aria-hidden />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>

        {showList && (
          <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white text-neutral-900 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.55)]">
            {index.isPending || (index.isFetching && !index.data) ? (
              <p className="flex items-center gap-2 px-5 py-4 text-sm text-neutral-500">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Searching the catalogue…
              </p>
            ) : index.isError ? (
              <p className="px-5 py-4 text-sm text-neutral-500">
                Search isn&apos;t available right now.{" "}
                <Link href="/catalog" className="font-semibold text-primary hover:underline">
                  Open the catalogue
                </Link>
              </p>
            ) : shown.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <p className="text-sm text-neutral-500">
                  No products match <span className="font-semibold text-neutral-900">“{query.trim() || category}”</span>
                  {category && query.trim() ? ` in ${category}` : ""}.
                </p>
                <button
                  type="button"
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => onAskToSource(query.trim() || category)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary/15"
                >
                  We can source it <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
            ) : (
              <>
                <ul id={listId} role="listbox" aria-label="Matching products" className="max-h-[360px] overflow-y-auto py-1.5">
                  {shown.map((p, i) => (
                    <li
                      key={p.id}
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={i === active}
                      onMouseDown={e => e.preventDefault()}
                      onMouseEnter={() => setActive(i)}
                    >
                      <Link
                        href={`/catalog/${p.slug}`}
                        tabIndex={-1}
                        onClick={() => setOpen(false)}
                        className={cn("mx-1.5 flex items-center gap-3 rounded-xl px-3 py-2", i === active && "bg-primary/[0.08]")}
                      >
                        <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                          {p.image && (
                            <ProductMedia src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm">
                            {highlight(p.name, query).map((part, k) =>
                              part.match ? (
                                <mark key={k} className="bg-transparent font-bold text-neutral-900">
                                  {part.text}
                                </mark>
                              ) : (
                                <span key={k}>{part.text}</span>
                              ),
                            )}
                          </span>
                          <span className="block truncate text-xs text-neutral-500">{p.category}</span>
                        </span>
                        <span className="shrink-0 font-heading text-sm font-bold text-primary">{rupees(p.pricePerPc)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onMouseDown={e => e.preventDefault()}
                  onClick={goToResults}
                  className="flex w-full items-center justify-between border-t border-neutral-100 px-5 py-3 text-left text-sm font-semibold text-primary transition-colors hover:bg-primary/[0.05]"
                >
                  <span>
                    See all {results.length.toLocaleString()} result{results.length === 1 ? "" : "s"}
                    {query.trim() ? ` for “${query.trim()}”` : ` in ${category}`}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </>
            )}
          </div>
        )}
      </form>

      {popular.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 px-1">
          <span className="text-xs text-white/60">Popular:</span>
          {popular.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => pickCategory(c)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors",
                category === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-white/15 bg-white/10 text-white/85 hover:border-white/30 hover:bg-white/20 hover:text-white",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SourceTab({ initialProduct }: { initialProduct: string }) {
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
              "h-14 w-full rounded-full bg-white px-6 text-[15px] text-neutral-900 shadow-lg outline-none ring-2 transition-shadow placeholder:text-neutral-500 focus:ring-primary/70 sm:h-[60px]",
              error ? "ring-red-400" : "ring-transparent",
            )}
          />
        </label>
        <div className="flex gap-2">
          <div className="flex h-14 shrink-0 items-center rounded-full bg-white px-3 text-neutral-900 shadow-lg sm:h-[60px]">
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
          <span className="text-red-300">{error}</span>
        ) : chat === "opened" ? (
          <span className="text-white/85">Your request is ready in the chat — press send and our team will reply there.</span>
        ) : chat === "unavailable" ? (
          <span className="text-red-300">
            The chat couldn&apos;t load. If you use an ad blocker, allow this site and try again.
          </span>
        ) : (
          <span className="text-white/65">
            Can&apos;t find it in the catalogue? Our team in Guangzhou, Yiwu and Shenzhen can source it — from{" "}
            {MIN_ORDER_QTY} pieces.
          </span>
        )}
      </p>
    </form>
  );
}

// 2 cards on phones, then 3, 4, 5 and 6 as the screen widens (gaps: 12px, then 16px).
const CARD_WIDTH =
  "w-[calc((100%-12px)/2)] sm:w-[calc((100%-32px)/3)] md:w-[calc((100%-48px)/4)] lg:w-[calc((100%-64px)/5)] xl:w-[calc((100%-80px)/6)]";

function ProductStrip({ items, loading, failed }: { items: SearchItem[]; loading: boolean; failed: boolean }) {
  const scroller = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const attach = useCallback(
    (el: HTMLDivElement | null) => {
      scroller.current = el;
      if (!el) return;
      update();
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    },
    [update],
  );

  const page = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  if (failed || (!loading && items.length === 0)) return null;

  return (
    <section aria-label="Latest products" className="mt-5 sm:mt-6">
      <div
        ref={attach}
        onScroll={update}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
      >
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={cn("shrink-0", CARD_WIDTH)} aria-hidden>
                <div className="aspect-square animate-pulse rounded-2xl bg-white/10" />
                <div className="mx-auto mt-3 h-3 w-3/4 animate-pulse rounded bg-white/10" />
                <div className="mx-auto mt-2 h-3 w-1/3 animate-pulse rounded bg-white/10" />
              </div>
            ))
          : items.map(p => {
              const tag = p.tags.includes("hot") ? "Hot" : p.tags.includes("new") ? "New" : null;
              return (
                <Link
                  key={p.id}
                  href={`/catalog/${p.slug}`}
                  title={p.name}
                  className={cn("group shrink-0 snap-start rounded-2xl outline-offset-4", CARD_WIDTH)}
                >
                  <div className="relative aspect-square overflow-hidden rounded-2xl bg-white">
                    {p.image && (
                      <ProductMedia
                        src={p.image}
                        alt={p.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    )}
                    {tag && (
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                        {tag}
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 truncate px-1 text-center text-[13px] text-white/85 transition-colors group-hover:text-white">
                    {p.name}
                  </p>
                  <p className="mt-0.5 text-center font-heading text-sm font-bold text-primary">{rupees(p.pricePerPc)}</p>
                </Link>
              );
            })}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => page(-1)}
            disabled={!canPrev}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/40 text-white/85 transition-colors hover:border-white hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-35"
            aria-label="Previous products"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => page(1)}
            disabled={!canNext}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/40 text-white/85 transition-colors hover:border-white hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-35"
            aria-label="Next products"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <p className="hidden font-mono text-[11px] uppercase tracking-widest text-white/55 md:block">
          Next drop → Thursday · 09:00 PKT
        </p>
        <Link href="/catalog" className="inline-flex items-center gap-1 text-sm text-white/80 transition-colors hover:text-white">
          View more <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
