// Instant product search for the home page. The whole visible catalogue is small
// (a few hundred products), so it is fetched once, in its lean form, and filtered
// in the browser as the visitor types.

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export interface SearchItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  pricePerPc: number;
  image: string | null;
  tags: string[];
}

interface LeanRow {
  id?: string;
  slug?: string;
  name?: string;
  category?: string;
  pricePerPc?: number | string;
  images?: unknown;
  tags?: unknown;
}

/** Every product a visitor may see, newest first (the order of the members' catalogue). */
export function fetchSearchIndex(): Promise<SearchItem[]> {
  return fetchLean("");
}

/** The newest catalogue products, for the home page's product strip. */
export function fetchLatestProducts(limit = 24): Promise<SearchItem[]> {
  return fetchLean(`&limit=${limit}`);
}

async function fetchLean(extra: string): Promise<SearchItem[]> {
  const res = await fetch(`${BACKEND_URL}/api/products?fields=lean${extra}`, { cache: "no-store" });
  const body = (await res.json().catch(() => ({}))) as { success?: boolean; products?: LeanRow[]; error?: string };
  if (!res.ok || !body.success) throw new Error(body.error || "Could not load products.");
  return (body.products ?? [])
    .filter((r): r is LeanRow & { id: string; slug: string; name: string } => !!(r.id && r.slug && r.name))
    .map(r => ({
      id: r.id,
      slug: r.slug,
      name: r.name.trim(),
      category: (r.category ?? "").trim(),
      pricePerPc: Number(r.pricePerPc) || 0,
      image: Array.isArray(r.images) && typeof r.images[0] === "string" ? r.images[0] : null,
      tags: Array.isArray(r.tags) ? r.tags.filter((t): t is string => typeof t === "string") : [],
    }));
}

export function normalize(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(query: string): string[] {
  return normalize(query).split(" ").filter(Boolean);
}

/**
 * Products matching every word of the query (in the name, category or tags),
 * best matches first: name starts with the query, then a name word starts with
 * it, then the name contains it, then the rest. Ties keep the catalogue order.
 */
export function searchProducts(items: SearchItem[], query: string, category = ""): SearchItem[] {
  const words = tokens(query);
  const pool = category ? items.filter(i => i.category === category) : items;
  if (words.length === 0) return category ? pool : [];
  const q = words.join(" ");
  const scored: { item: SearchItem; score: number; index: number }[] = [];
  pool.forEach((item, index) => {
    const name = normalize(item.name);
    const hay = `${name} ${normalize(item.category)} ${item.tags.map(normalize).join(" ")}`;
    if (!words.every(w => hay.includes(w))) return;
    let score = 4;
    if (name.startsWith(q)) score = 0;
    else if (name.split(" ").some(w => w.startsWith(words[0]))) score = 1;
    else if (name.includes(q)) score = 2;
    else if (normalize(item.category).includes(q)) score = 3;
    scored.push({ item, score, index });
  });
  scored.sort((a, b) => a.score - b.score || a.index - b.index);
  return scored.map(s => s.item);
}

/** Splits `text` into parts, marking the parts that match a word of the query. */
export function highlight(text: string, query: string): { text: string; match: boolean }[] {
  const words = tokens(query).sort((a, b) => b.length - a.length);
  if (words.length === 0) return [{ text, match: false }];
  const lower = text.toLowerCase();
  const marks = new Array<boolean>(text.length).fill(false);
  for (const w of words) {
    let at = lower.indexOf(w);
    while (at !== -1) {
      for (let i = at; i < at + w.length; i++) marks[i] = true;
      at = lower.indexOf(w, at + w.length);
    }
  }
  const parts: { text: string; match: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.match === marks[i]) last.text += text[i];
    else parts.push({ text: text[i], match: marks[i] });
  }
  return parts;
}

/** Every category with how many products it has, largest first. */
export function countCategories(items: { category: string }[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const i of items) if (i.category) counts.set(i.category, (counts.get(i.category) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
}

/** Categories by how many products they have, largest first. */
export function topCategories(items: { category: string }[], limit = 6): string[] {
  return countCategories(items)
    .slice(0, limit)
    .map(c => c.name);
}
