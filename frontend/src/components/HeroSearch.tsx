"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { ProductMedia } from "@/components/ProductMedia";
import { MIN_ORDER_QTY } from "@/components/QtyInput";
import {
  fetchLatestProducts,
  fetchSearchIndex,
  highlight,
  searchProducts,
  topCategories,
  type SearchItem,
} from "@/lib/productSearch";
import { track } from "@/lib/analytics";
import { isSupportChatReady, openSupportChat } from "@/lib/supportChat";
import { cn } from "@/lib/utils";

const MAX_RESULTS = 6;
const LATEST_COUNT = 24;

type Tab = "search" | "source";

const rupees = (n: number) => `Rs ${Math.round(n).toLocaleString()}`;

function catalogueUrl(query: string, category: string): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (category) params.set("category", category);
  const qs = params.toString();
  return qs ? `/products?${qs}` : "/products";
}

/**
 * The home page search: a small Search / Request toggle, one box for both modes,
 * and the trending category chips under it.
 */
export function HeroSearch() {
  const [tab, setTab] = useState<Tab>("search");
  const [category, setCategory] = useState("");
  const tabsId = useId();

  const latest = useQuery({
    queryKey: ["latest-products", LATEST_COUNT],
    queryFn: () => fetchLatestProducts(LATEST_COUNT),
    staleTime: 60_000,
  });
  const latestItems = useMemo(() => latest.data ?? [], [latest.data]);
  const popular = useMemo(() => topCategories(latestItems, 5), [latestItems]);

  const pickCategory = (next: string) => {
    setTab("search");
    setCategory(current => (current === next ? "" : next));
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div role="tablist" aria-label="Find products" className="inline-flex h-10 items-center rounded-full bg-white/10 p-0.5">
        {(
          [
            ["search", "Search"],
            ["source", "Request a product"],
          ] as const
        ).map(([key, label]) => {
          const selected = tab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              id={`${tabsId}-${key}`}
              aria-selected={selected}
              aria-controls={`${tabsId}-panel`}
              onClick={() => setTab(key)}
              className={cn(
                "h-9 rounded-full px-4 text-[14px] font-medium transition-colors",
                selected ? "bg-white text-neutral-950" : "bg-transparent text-white/55 hover:text-white/80",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${tab}`} className="w-full">
        {tab === "search" ? (
          <SearchBox examples={latestItems} category={category} onCategory={setCategory} onAskToSource={() => setTab("source")} />
        ) : (
          <RequestBox />
        )}
      </div>

      {popular.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-white/60">Trending:</span>
          {popular.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => pickCategory(c)}
              className={cn(
                "h-8 rounded-full border px-3 text-xs transition-colors",
                category === c && tab === "search"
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

function SearchBox({
  examples,
  category,
  onCategory,
  onAskToSource,
}: {
  examples: SearchItem[];
  category: string;
  onCategory: (category: string) => void;
  onAskToSource: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const [wantIndex, setWantIndex] = useState(false);

  const index = useQuery({
    queryKey: ["product-search-index"],
    queryFn: fetchSearchIndex,
    enabled: wantIndex,
    staleTime: 5 * 60_000,
  });

  const items: SearchItem[] = useMemo(() => index.data ?? [], [index.data]);
  const results = useMemo(() => searchProducts(items, query, category), [items, query, category]);
  const shown = results.slice(0, MAX_RESULTS);
  const hasInput = query.trim().length > 0 || category !== "";
  const showList = open && hasInput;

  useEffect(() => {
    if (!category) return;
    setWantIndex(true);
    setOpen(true);
    setActive(-1);
    inputRef.current?.focus();
  }, [category]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el?.value) return;
    queueMicrotask(() => {
      setQuery(el.value);
      setWantIndex(true);
      setOpen(document.activeElement === el);
    });
  }, []);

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
      router.push(`/products/${shown[active].slug}`);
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

  return (
    <form role="search" onSubmit={onSubmit} className="relative w-full" onPointerEnter={() => setWantIndex(true)}>
      <div
        className={cn(
          "flex h-14 items-center rounded-full bg-white pl-5 pr-1.5 shadow-lg ring-2 transition-shadow",
          focused ? "ring-primary/70" : "ring-transparent",
        )}
      >
        <Search className="mr-3 h-4 w-4 shrink-0 text-neutral-500" aria-hidden />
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
          placeholder="Type a product name"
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
          className="h-full min-w-0 flex-1 bg-transparent pr-2 text-[15px] text-neutral-900 outline-none placeholder:text-neutral-500 [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            onMouseDown={e => e.preventDefault()}
            onClick={() => {
              setQuery("");
              onCategory("");
              setActive(-1);
              inputRef.current?.focus();
            }}
            className="mr-1 rounded-full p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
        <button
          type="submit"
          onMouseDown={e => e.preventDefault()}
          className="flex h-11 shrink-0 items-center rounded-full bg-primary px-5 font-heading text-sm font-bold text-primary-foreground transition-colors hover:bg-accent-hover"
        >
          Search
        </button>
      </div>

      {showList && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white text-left text-neutral-900 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.55)]">
          {index.isPending || (index.isFetching && !index.data) ? (
            <p className="flex items-center gap-2 px-5 py-4 text-sm text-neutral-500">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Searching the catalogue…
            </p>
          ) : index.isError ? (
            <p className="px-5 py-4 text-sm text-neutral-500">
              Search isn&apos;t available right now.{" "}
              <Link href="/products" className="font-semibold text-primary hover:underline">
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
                onClick={onAskToSource}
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
                      href={`/products/${p.slug}`}
                      tabIndex={-1}
                      onClick={() => setOpen(false)}
                      className={cn("mx-1.5 flex items-center gap-3 rounded-xl px-3 py-2", i === active && "bg-primary/[0.08]")}
                    >
                      <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                        {p.image && <ProductMedia src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />}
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
      <span className="sr-only">{examples.length} products ready to search</span>
    </form>
  );
}

function RequestBox() {
  const [product, setProduct] = useState("");
  const [qty, setQty] = useState(MIN_ORDER_QTY);
  const [error, setError] = useState("");
  const [chat, setChat] = useState<"opened" | "unavailable" | null>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const what = product.trim();
    if (!what) {
      setError("Tell us what you're looking for.");
      return;
    }
    setError("");
    track("product_requested", { product: what, quantity: qty });
    openSupportChat(`Hi! Please source this for me.\nProduct: ${what}\nQuantity: ${qty} pcs`);
    setChat("opened");
    window.setTimeout(() => {
      if (!isSupportChatReady()) setChat("unavailable");
    }, 4000);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <div className="flex h-14 items-center rounded-full bg-white pl-5 pr-1.5 shadow-lg">
        <input
          value={product}
          onChange={e => {
            setProduct(e.target.value);
            setChat(null);
            setError("");
          }}
          placeholder="Paste a link or describe the product"
          aria-label="Product name or link"
          aria-invalid={!!error}
          className="h-full min-w-0 flex-1 bg-transparent pr-2 text-[15px] text-neutral-900 outline-none placeholder:text-neutral-500"
        />
        <div className="mr-2 flex h-9 shrink-0 items-center rounded-full bg-neutral-100 px-1 text-neutral-900">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={qty <= MIN_ORDER_QTY}
            onClick={() => setQty(n => Math.max(MIN_ORDER_QTY, n - 1))}
            className="grid h-7 w-7 place-items-center rounded-full text-base disabled:opacity-35"
          >
            −
          </button>
          <label className="flex items-center gap-1 px-1">
            <input
              type="text"
              inputMode="numeric"
              aria-label="Quantity"
              value={qty}
              onChange={e => {
                const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
                if (!Number.isNaN(n)) setQty(n);
              }}
              onBlur={() => setQty(n => Math.max(MIN_ORDER_QTY, n || MIN_ORDER_QTY))}
              className="w-8 bg-transparent text-center font-mono text-sm font-semibold tabular-nums outline-none"
            />
            <span className="text-xs text-neutral-500">pcs</span>
          </label>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQty(n => n + 1)}
            className="grid h-7 w-7 place-items-center rounded-full text-base"
          >
            +
          </button>
        </div>
        <button
          type="submit"
          className="flex h-11 shrink-0 items-center rounded-full bg-primary px-5 font-heading text-sm font-bold text-primary-foreground transition-colors hover:bg-accent-hover"
        >
          Submit
        </button>
      </div>
      {(error || chat) && (
        <p className="mt-2 text-center text-xs" role="status">
          {error ? (
            <span className="text-red-300">{error}</span>
          ) : chat === "opened" ? (
            <span className="text-white/85">Your request is ready in the chat — press send and our team will reply there.</span>
          ) : (
            <span className="text-red-300">The chat couldn&apos;t load. If you use an ad blocker, allow this site and try again.</span>
          )}
        </p>
      )}
    </form>
  );
}
