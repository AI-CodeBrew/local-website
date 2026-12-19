"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Product } from "@/data/mockData";
import { track } from "@/lib/analytics";
import {
  DEFAULT_FILTERS,
  FILTER_PARAMS,
  PAGE_SIZE,
  activeChips,
  applyFilters,
  buildIndex,
  computeFacets,
  filtersToSearch,
  parseFilters,
  searchScores,
  sortEntries,
  type CatalogFilters,
} from "@/lib/catalog";

/** Writes the filters to the address bar. Next.js keeps useSearchParams in step with it. */
function writeUrl(f: CatalogFilters, mode: "push" | "replace") {
  const params = new URLSearchParams(window.location.search);
  for (const name of FILTER_PARAMS) params.delete(name);
  const qs = [params.toString(), filtersToSearch(f)].filter(Boolean).join("&");
  const url = qs ? `?${qs}` : window.location.pathname;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

/** Brings the first results back into view for someone who had scrolled down the grid. */
function showFirstResults(el: HTMLElement | null) {
  if (el && el.getBoundingClientRect().top < parseFloat(getComputedStyle(el).scrollMarginTop)) {
    el.scrollIntoView({ block: "start" });
  }
}

/**
 * Searching, filtering and sorting for a catalogue page. The filters live in the URL, so a
 * filtered view can be shared and survives a visit to a product and back.
 */
export function useCatalogFilters(products: Product[]) {
  const params = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const entries = useMemo(() => buildIndex(products), [products]);

  const searchRef = useRef<HTMLInputElement>(null);
  /** Goes just above the results. Its scroll margin is the height of what's stuck to the top of the page. */
  const resultsTop = useRef<HTMLDivElement>(null);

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
    const t = window.setTimeout(() => {
      writeUrl({ ...filters, q }, "replace");
      showFirstResults(resultsTop.current);
    }, 350);
    return () => window.clearTimeout(t);
  }, [q, filters]);

  const live = useMemo(() => ({ ...filters, q }), [filters, q]);
  const scores = useMemo(() => searchScores(entries, q), [entries, q]);
  const results = useMemo(() => sortEntries(applyFilters(entries, live, scores), live.sort, scores), [entries, live, scores]);

  // Counted once typing has settled. Searches from the home page arrive here too.
  const counted = useRef("");
  const found = results.length;
  const loaded = products.length > 0;
  useEffect(() => {
    const query = q.toLowerCase();
    if (!query) counted.current = "";
    if (!query || !loaded || counted.current === query) return;
    const t = window.setTimeout(() => {
      counted.current = query;
      track("product_searched", { query, results: found });
    }, 1000);
    return () => window.clearTimeout(t);
  }, [q, loaded, found]);

  const facets = useMemo(() => computeFacets(entries, live, scores), [entries, live, scores]);

  // "Show more" count, back to one page whenever the filters change.
  const signature = filtersToSearch(live);
  const [shown, setShown] = useState({ signature, count: PAGE_SIZE });
  const count = shown.signature === signature ? shown.count : PAGE_SIZE;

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
    showFirstResults(resultsTop.current);
  };

  const clearSearch = () => {
    setDraft("");
    writeUrl({ ...live, q: "" }, "replace");
  };

  return {
    filters: live,
    draft,
    setDraft,
    results,
    visible: results.slice(0, count),
    showMore: () => setShown({ signature, count: count + PAGE_SIZE }),
    facets,
    chips: activeChips(live),
    searchRef,
    resultsTop,
    update,
    clearSearch,
    clearAll: () => {
      setDraft("");
      update({ ...DEFAULT_FILTERS, sort: live.sort });
    },
    removeChip: (reset: Partial<CatalogFilters>) => {
      if ("q" in reset) clearSearch();
      else update(reset);
    },
    submitSearch: (e: React.FormEvent) => {
      e.preventDefault();
      writeUrl({ ...live, q: draft.trim() }, "replace");
      searchRef.current?.blur();
    },
  };
}
