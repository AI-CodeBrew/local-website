import type { ReactNode } from "react";
import { MessageCircle, PackageSearch } from "lucide-react";
import type { Product } from "@/data/mockData";
import { AskChatButton } from "@/components/public/AskChatButton";
import { MIN_ORDER_QTY } from "@/lib/order";
import type { CatalogEntry } from "@/lib/catalog";

/** The products of a catalogue page, or what to show while loading, on failure and when nothing matches. */
export function CatalogResults({
  status,
  onRetry,
  visible,
  total,
  onShowMore,
  query,
  hasFilters,
  onClear,
  renderCard,
}: {
  status: "loading" | "failed" | "ready";
  onRetry: () => void;
  visible: CatalogEntry[];
  /** How many match, `visible` or not. */
  total: number;
  onShowMore: () => void;
  query: string;
  hasFilters: boolean;
  onClear: () => void;
  renderCard: (product: Product, index: number) => ReactNode;
}) {
  if (status === "loading") {
    return (
      <div className={GRID} aria-hidden>
        {Array.from({ length: 8 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (status === "failed") {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-14 text-center">
        <p className="font-heading text-lg font-bold">We couldn&apos;t load the catalog</p>
        <p className="mt-1 text-sm text-neutral-600">Check your connection and try again.</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 h-10 rounded-full bg-neutral-900 px-6 text-sm font-semibold text-white hover:bg-primary"
        >
          Try again
        </button>
      </div>
    );
  }
  if (total === 0) return <EmptyState query={query} hasFilters={hasFilters} onClear={onClear} />;

  return (
    <>
      <ul className={GRID}>
        {visible.map((e, i) => (
          <li key={e.product.id} className="[&>*]:h-full">
            {renderCard(e.product, i)}
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col items-center gap-3">
        <p className="text-sm text-neutral-600">
          Showing {visible.length} of {total.toLocaleString("en-US")}
        </p>
        <div className="h-1 w-48 overflow-hidden rounded-full bg-neutral-200" aria-hidden>
          <div className="h-full rounded-full bg-primary" style={{ width: `${(visible.length / total) * 100}%` }} />
        </div>
        {visible.length < total && (
          <button
            type="button"
            onClick={onShowMore}
            className="mt-2 h-11 rounded-full border border-neutral-300 bg-white px-8 text-sm font-semibold text-neutral-900 transition hover:border-neutral-900"
          >
            Show more products
          </button>
        )}
      </div>
    </>
  );
}

const GRID = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4";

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
  const title = query ? `No products match “${query}”` : hasFilters ? "No products match these filters" : "No products here yet";

  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-14 text-center">
      <PackageSearch className="mx-auto h-10 w-10 text-neutral-400" aria-hidden />
      <p className="mt-4 font-heading text-lg font-bold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-neutral-600">
        {hasFilters && "Try fewer words or another category. Can't find it at all? "}
        Our team in China can source it for you, from {MIN_ORDER_QTY} pieces.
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
