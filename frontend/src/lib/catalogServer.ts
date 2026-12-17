// Server-side loading for the public product page (/products/[slug]), so the page,
// its title and its link preview (WhatsApp, Facebook…) are in the first HTML.

import { cache } from "react";
import type { Product } from "@/data/mockData";
import { mapApiRowToProduct, type ApiProductRow } from "@/lib/supabase/productsApi";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

/** Prices and stock may be up to this many seconds old on the public page. */
const REVALIDATE = 60;

/** Whether any visible product has this slug (the lean list is small and cached). */
async function slugExists(slug: string): Promise<boolean> {
  const res = await fetch(`${BACKEND_URL}/api/products?fields=lean`, { next: { revalidate: REVALIDATE } });
  const body = (await res.json().catch(() => ({}))) as { success?: boolean; products?: { slug?: string }[] };
  if (!res.ok || !body.success) throw new Error("Could not load the catalogue.");
  return (body.products ?? []).some(p => p.slug === slug);
}

/**
 * The visible (active or sold-out) product with this slug, or null if there is none.
 * Throws when the backend can't be reached, so a server problem isn't shown as "not found".
 */
export const getCatalogProduct = cache(async (slug: string): Promise<Product | null> => {
  const res = await fetch(`${BACKEND_URL}/api/products/${encodeURIComponent(slug)}`, {
    next: { revalidate: REVALIDATE },
  });
  if (res.status === 404) return null;
  const body = (await res.json().catch(() => ({}))) as { success?: boolean; product?: ApiProductRow };
  if (res.ok && body.success && body.product) return mapApiRowToProduct(body.product);
  // The backend answers an unknown slug with a 500 (its fallback lookup by id rejects
  // text that isn't a UUID), so check the catalogue before treating it as an outage.
  if (!(await slugExists(slug))) return null;
  throw new Error(`Could not load product "${slug}" (HTTP ${res.status}).`);
});
