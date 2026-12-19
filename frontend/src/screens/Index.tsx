"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CheckCircle2,
  Star,
  Truck,
  ShieldCheck,
  Package,
  Sparkles,
  Factory,
  Warehouse,
  Phone,
  Minus,
  Plus,
  ShoppingBag,
  CheckCheck,
  Search,
  Calculator,
  RefreshCw,
  FileText,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

import { fetchLandingProducts, fetchNewestProducts } from "@/lib/supabase/productsApi";
import { formatRs } from "@/lib/catalog";
import { HeroSearch } from "@/components/HeroSearch";
import { CategoryPanels } from "@/components/CategoryPanels";
import { fetchSearchIndex } from "@/lib/productSearch";
import { isLikelyVideoUrl } from "@/lib/mediaUrl";
import { ProductMedia } from "@/components/ProductMedia";
import { SiteFooter } from "@/components/layout/LegalPageShell";
import { calculate } from "@/lib/financialCalculator";
import type { Product } from "@/data/mockData";

const marquee = [
  "Order from 30 pieces",
  "Ships in 48 hours",
  "Low prices",
  "New products every Thursday",
  "Trusted sellers only",
];

export default function LandingPage() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["landing-products"],
    queryFn: fetchLandingProducts,
    staleTime: 60_000,
  });

  return (
    <main className="theme-landing min-h-screen bg-background text-foreground font-body overflow-x-hidden pt-16">
      <Nav />
      <Marquee />
      <Hero products={products} />
      <Categories />
      <Process products={products} isLoading={isLoading} />
      <ProfitChecker />
      <Sourcing products={products} />
      <Testimonials />
      <Footer />
    </main>
  );
}

function Nav() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      {/* Exactly 64px tall, to match the page's top padding, so the ticker sits right under it. */}
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <Image src="/logo-mark.png" alt="" width={32} height={32} loading="eager" className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
          <span className="truncate font-heading text-[15px] font-bold tracking-tight sm:text-lg">THE LOCAL BABA</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-primary md:flex">
          <Link href="/products" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            Products
          </Link>
          <Link href="/sourcing" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            Request a product
          </Link>
          <Link href="/how-it-works" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            How it works
          </Link>
          <Link href="/products" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            Prices
          </Link>
          <Link href="/blogs" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            Blog
          </Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/login"
            className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline"
          >
            Sign in
          </Link>
          <Link
            href="/apply"
            className="group inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-slate-950 via-slate-800 to-slate-700 whitespace-nowrap px-3.5 py-2.5 sm:px-4 text-sm font-semibold text-white shadow-sm shadow-slate-950/20 transition duration-200 hover:-translate-y-[0.35px] hover:shadow-lg hover:from-slate-900 hover:via-slate-700 hover:to-slate-600"
          >
            Sign up
            <ArrowUpRight className="hidden h-3.5 w-3.5 sm:block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

const HERO_POINTS = ["Cash on delivery", "WhatsApp support", "Team in China"];

const HERO_CARD_TILT = ["-rotate-3", "rotate-2", "rotate-3", "-rotate-2"];

// Homepage card photos live in /public, so the hero does not wait on Bunny.
const HERO_CARDS = [
  { image: "/hero-cards/solar-light.webp", slug: "solar-motion-sensor-light-57fb6d", name: "Solar light", price: "Rs 1,100" },
  { image: "/hero-cards/bike-tool.webp", slug: "16-in-1-multifunctional-pocket-bicycle-repair-tool-kit-and-hex-wrench-set-e5f133", name: "Bike tool", price: "Rs 350" },
  { image: "/hero-cards/super-glue.webp", slug: "multi-purpose-instant-super-glue-d9563b", name: "Super glue", price: "Rs 120" },
  { image: "/hero-cards/power-bank.webp", slug: "", name: "Power bank", price: "Rs 1,450" },
] as const;

function HeroProductCard({
  image,
  href,
  name,
  price,
  tilt,
}: {
  image: string;
  href: string;
  name: string;
  price: string;
  tilt: string;
}) {
  return (
    <Link
      href={href}
      className={`block w-[109px] overflow-hidden rounded-xl bg-white/90 text-left opacity-[0.85] shadow-[0_12px_28px_-16px_rgba(0,0,0,0.7)] ring-1 ring-white/15 ${tilt}`}
    >
      <ProductMedia src={image} alt="" className="aspect-square w-full bg-[#f6f3ef] object-contain p-1.5" />
      <p className="px-1.5 py-1.5 font-heading text-[10px] font-bold leading-tight text-neutral-950">
        <span className="block truncate">{name}</span>
        <span className="block">{price}</span>
      </p>
    </Link>
  );
}

function Hero({ products }: { products: Product[] }) {
  const newest = useQuery({
    queryKey: ["hero-products"],
    queryFn: () => fetchNewestProducts(12),
    staleTime: 60_000,
  });
  const catalogue = newest.data?.length ? newest.data : products;
  const priceFor = (slug: string, fallback: string) => {
    const product = catalogue.find(item => item.slug === slug);
    return product ? formatRs(product.pricePerPc) : fallback;
  };
  const cards = HERO_CARDS.map(card => ({
    ...card,
    href: card.slug ? `/products/${card.slug}` : "/products",
    price: card.slug ? priceFor(card.slug, card.price) : card.price,
  }));
  const leftCards = cards.slice(0, 2);
  const rightCards = cards.slice(2, 4);

  return (
    <section className="relative isolate min-h-[calc(100svh-4rem-44px)] overflow-hidden bg-neutral-950 text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <Image
          src="/hero.jpg"
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="object-cover opacity-70"
        />
        {/* Dark behind the centered headline and the search panel, so white text reads on the photo. */}
        <div className="absolute inset-0 bg-neutral-950/55" />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/70 via-neutral-950/45 to-neutral-950/70" />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/50 via-transparent to-neutral-950" />
        <div className="absolute -left-48 -top-40 h-[560px] w-[560px] rounded-full bg-primary/25 blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_65%)]" />
      </div>

      <div className="relative mx-auto max-w-[1400px] px-6 pb-20 pt-10 lg:pt-12">
        {leftCards.length > 0 && (
          <div className="pointer-events-none absolute inset-y-8 left-6 hidden w-[120px] xl:block">
            <div className="flex h-full flex-col justify-center gap-3">
              {leftCards.map((card, i) => (
                <div key={card.image} className={`pointer-events-auto ${i === 1 ? "ml-2" : ""}`}>
                  <HeroProductCard image={card.image} href={card.href} name={card.name} price={card.price} tilt={HERO_CARD_TILT[i]} />
                </div>
              ))}
            </div>
          </div>
        )}
        {rightCards.length > 0 && (
          <div className="pointer-events-none absolute inset-y-8 right-6 hidden w-[120px] xl:block">
            <div className="flex h-full flex-col items-end justify-center gap-3">
              {rightCards.map((card, i) => (
                <div key={card.image} className={`pointer-events-auto ${i === 1 ? "mr-2" : ""}`}>
                  <HeroProductCard image={card.image} href={card.href} name={card.name} price={card.price} tilt={HERO_CARD_TILT[i + 2]} />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-6 text-center">
          <h1 className="font-heading text-[40px] font-bold leading-[1.04] tracking-tight text-white sm:text-5xl xl:text-[64px]">
            Buy China products at{" "}
            <span className="relative inline-block whitespace-nowrap text-primary">
              low prices
              <svg
                aria-hidden
                viewBox="0 0 300 20"
                preserveAspectRatio="none"
                className="absolute -bottom-1.5 left-0 h-2.5 w-full text-primary/70 sm:-bottom-2 sm:h-3"
              >
                <path d="M3 15C70 6 165 3 297 9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none" />
              </svg>
            </span>
            .
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
            Order from 30 pieces. We deliver in 48 hours.
          </p>

          <HeroSearch />

          <Link href="/products" className="text-sm text-white/75 transition-colors hover:text-white">
            See all products →
          </Link>

          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/70">
            {HERO_POINTS.map(point => (
              <li key={point} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  return (
    <div className="border-b border-border/60 bg-primary text-primary-foreground">
      <div className="flex gap-8 overflow-hidden py-3 text-sm font-semibold">
        <div className="animate-marquee flex shrink-0 gap-8 whitespace-nowrap pl-8">
          {[...marquee, ...marquee].map((m, i) => (
            <span key={i} className="flex items-center gap-8">
              {m}
              <span aria-hidden>◆</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// The home page's small profit checker. The maths is the members' Financial Calculator's own
// (src/lib/financialCalculator.ts), with courier and tax fixed so only four sliders are needed.
const COURIER_RS = 200;

const PROFIT_SLIDERS = [
  { key: "buy", label: "Buying price", min: 50, max: 3000, step: 10, unit: "rs" },
  { key: "sell", label: "Selling price", min: 100, max: 6000, step: 50, unit: "rs" },
  { key: "ads", label: "Ads per order", min: 0, max: 1500, step: 10, unit: "rs" },
  { key: "delivered", label: "Delivered orders (%)", min: 40, max: 100, step: 5, unit: "%" },
] as const;
type SliderKey = (typeof PROFIT_SLIDERS)[number]["key"];

// Bar colours, in bar order: checked together for colour-blind separation on white.
const PROFIT_PARTS = [
  { key: "profit", label: "Your profit", color: "#f27a2b" },
  { key: "product", label: "Product cost", color: "#257de0" },
  { key: "courier", label: "Courier", color: "#00b894" },
  { key: "ads", label: "Ads", color: "#6a4ce2" },
  { key: "returns", label: "Returns", color: "#ee7fac" },
] as const;

const SELLER_TOOLS = [
  { icon: Calculator, label: "Full profit calculator" },
  { icon: RefreshCw, label: "Shopify store sync" },
  { icon: FileText, label: "Customer invoices" },
];

function rs(n: number) {
  return `Rs ${Math.round(n).toLocaleString("en-US")}`;
}

function ProfitChecker() {
  const [v, setV] = useState<Record<SliderKey, number>>({ buy: 450, sell: 1500, ads: 250, delivered: 75 });
  // What is being typed. Kept apart from the slider value so a half-typed number is not clamped mid-entry.
  const [draft, setDraft] = useState<Partial<Record<SliderKey, string>>>({});

  const result = calculate({
    productCost: v.buy,
    roas: v.ads > 0 ? v.sell / v.ads : 0, // so that ad spend per order is exactly v.ads
    deliveryCharges: COURIER_RS,
    returnCharges: COURIER_RS,
    taxPercent: 0,
    dispatchCost: 0,
    deliveryRatioPercent: v.delivered,
    manualSellingPrice: v.sell,
  });
  const profit = result.expectedProfitPerOrder;
  const ratio = v.delivered / 100;
  // Where the selling price goes, on average per order. Sums to the price while there's a profit.
  const parts: Record<(typeof PROFIT_PARTS)[number]["key"], number> = {
    profit: Math.max(0, profit),
    product: v.buy,
    courier: result.fixedCostPerOrder - v.buy,
    ads: result.expectedAdCostPerOrder,
    returns: (1 - ratio) * v.sell,
  };
  const whole = Math.max(v.sell, v.buy + parts.courier + parts.ads + parts.returns);
  const loss = profit < 0;

  const commitDraft = (key: SliderKey, min: number, max: number) => {
    const raw = draft[key];
    setDraft(prev => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (raw === undefined) return;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    setV(prev => ({ ...prev, [key]: Math.min(max, Math.max(min, Math.round(parsed))) }));
  };

  return (
    <section id="profit" className="border-b border-border/60 bg-white">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-14 md:py-16 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="text-center lg:col-span-5 lg:text-left">
          <p className="mb-3 font-mono text-xs tracking-widest text-primary">Profit calculator</p>
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
            How much will you <span className="text-primary">earn?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground lg:mx-0">
            Enter your prices and see your real profit.
          </p>

          <p className="mt-8 font-mono text-[11px] tracking-widest text-muted-foreground">Free with your account</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2 lg:justify-start">
            {SELLER_TOOLS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(24_89%_85%)] bg-[hsl(24_100%_97%)] px-3.5 py-2 text-sm font-medium text-foreground"
              >
                <Icon className="h-4 w-4 text-primary" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
          <Link
            href="/apply"
            className="group mx-auto mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-heading text-[15px] font-bold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-accent-hover lg:mx-0"
          >
            Sign up free
            <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>

        <div className="grid gap-6 rounded-2xl border border-[hsl(24_89%_85%)] bg-white p-6 shadow-[0_28px_60px_-32px_hsl(var(--primary)/0.45)] sm:grid-cols-2 sm:p-8 lg:col-span-7">
          <div className="space-y-5">
            {PROFIT_SLIDERS.map(s => (
              <label key={s.key} className="block">
                <span className="text-sm text-muted-foreground">{s.label}</span>
                <span className="mt-2 flex items-center gap-3">
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={v[s.key]}
                    onChange={e => {
                      const next = Number(e.target.value);
                      setV(prev => ({ ...prev, [s.key]: next }));
                      setDraft(prev => {
                        const copy = { ...prev };
                        delete copy[s.key];
                        return copy;
                      });
                    }}
                    className="profit-range min-w-0 flex-1 cursor-pointer"
                    style={{ "--fill": `${((v[s.key] - s.min) / (s.max - s.min)) * 100}%` } as CSSProperties}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label={s.label}
                    value={draft[s.key] ?? String(v[s.key])}
                    onChange={e => {
                      const raw = e.target.value.replace(/[^\d]/g, "");
                      setDraft(prev => ({ ...prev, [s.key]: raw }));
                      if (raw === "") return;
                      const parsed = Number(raw);
                      if (!Number.isFinite(parsed)) return;
                      setV(prev => ({ ...prev, [s.key]: Math.min(s.max, Math.max(s.min, parsed)) }));
                    }}
                    onBlur={() => commitDraft(s.key, s.min, s.max)}
                    className="h-9 w-[4.75rem] shrink-0 rounded-lg border border-[hsl(24_89%_85%)] bg-white px-2 text-center text-[16px] font-semibold tabular-nums text-foreground outline-none focus:border-primary"
                  />
                </span>
              </label>
            ))}
            <p className="text-xs text-muted-foreground">Delivery: Rs 200 per parcel</p>
          </div>

          <div className="flex flex-col rounded-xl bg-[hsl(24_100%_97%)] p-5" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              {!loss && <span className="text-sm text-muted-foreground">You earn per order</span>}
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
                  loss ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {loss ? <TrendingDown className="h-3.5 w-3.5" aria-hidden /> : <TrendingUp className="h-3.5 w-3.5" aria-hidden />}
                {loss ? "Loss" : "Profit"}
              </span>
            </div>
            <div className={`mt-1 font-heading font-bold tabular-nums tracking-tight ${loss ? "text-2xl text-red-600 md:text-3xl" : "text-4xl text-foreground"}`}>
              {loss ? `You lose ${rs(Math.abs(profit))} per order` : rs(profit)}
            </div>
            <div className="mt-1 text-sm text-muted-foreground">
              On 100 orders:{" "}
              <span className={`font-semibold tabular-nums ${loss ? "text-red-600" : "text-foreground"}`}>
                {rs(profit * 100)}
              </span>
            </div>

            <div className="mt-5 text-xs font-medium text-muted-foreground">
              Where the money goes
            </div>
            <div className="mt-2 hidden h-2 gap-[2px] overflow-hidden rounded-full bg-white min-[600px]:flex">
              {PROFIT_PARTS.filter(p => parts[p.key] > 0.5).map(p => (
                <span
                  key={p.key}
                  title={`${p.label}: ${rs(parts[p.key])}`}
                  className="h-full transition-[width] duration-300"
                  style={{ width: `${(parts[p.key] / whole) * 100}%`, backgroundColor: p.color }}
                />
              ))}
            </div>
            <ul className="mt-3 space-y-1.5 text-sm">
              {PROFIT_PARTS.map(p => (
                <li key={p.key} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} aria-hidden />
                  <span className="text-muted-foreground">{p.label}</span>
                  <span className="ml-auto font-medium tabular-nums text-foreground">{rs(parts[p.key])}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// Category photos made for the Browse by category panels. They are square and centred, so the
// same file still reads when a panel is wide and open or tall and narrow.
const CATEGORY_IMAGES: Record<string, string> = {
  Home: "/categories/home.webp",
  Electronics: "/categories/electronics.webp",
  Kids: "/categories/kids.webp",
  Beauty: "/categories/beauty.webp",
  Fashion: "/categories/fashion.webp",
  General: "/categories/general.webp",
};

// Shown even when a category has no products yet.
const ALL_CATEGORIES = ["Fashion", "Electronics", "Home", "Beauty", "Kids", "General"];

/** Every store category, with a product-free category still shown. */
function Categories() {
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Picks up a category that exists on a product but is not in the default list.
  const { data } = useQuery({
    queryKey: ["product-search-index"],
    queryFn: fetchSearchIndex,
    enabled: near,
    staleTime: 5 * 60_000,
  });
  const categories = useMemo(() => {
    const names = [...ALL_CATEGORIES];
    for (const item of data ?? []) {
      const name = item.category?.trim();
      if (name && !names.some(existing => existing.toLowerCase() === name.toLowerCase())) names.push(name);
    }
    return names.map(name => ({ name, image: CATEGORY_IMAGES[name] ?? null }));
  }, [data]);

  return (
    <section ref={section} className="border-b border-border/60 bg-[hsl(24_100%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-6 py-14 md:py-20">
        <div className="mb-8 text-center md:mb-10">
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl">
            Shop by category
          </h2>
          <p className="mt-2 text-sm text-neutral-600 md:text-base">
            New products every week.
          </p>
        </div>

        <CategoryPanels categories={categories} />
      </div>
    </section>
  );
}

/** True once the element has been on screen, for animations that play once. */
function useSeenOnce<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** The visitor's "reduce motion" setting. Treated as on until the page is running in the browser. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    onChange => {
      const query = window.matchMedia(REDUCED_MOTION);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
}

const SOURCING_CITIES = ["Yiwu", "Guangzhou", "Shenzhen"];
const SOURCING_FACTS = [
  { icon: Sparkles, t: "Trending products", d: "We watch TikTok and Daraz." },
  { icon: Package, t: "Order from 30 pieces", d: "Start small." },
  { icon: ShieldCheck, t: "Quality checked", d: "Before it ships." },
  { icon: Truck, t: "48-hour delivery", d: "To any city in Pakistan." },
];
// The route from China (left) to Pakistan (right), in the drawing's own units (400 x 70).
const ROUTE_PATH = "M 8 62 C 120 -10, 280 -10, 392 62";

/** Where the products come from, and that they're already in stock in Pakistan. */
function Sourcing({ products }: { products: Product[] }) {
  const [section, seen] = useSeenOnce<HTMLElement>();
  const reducedMotion = usePrefersReducedMotion();
  const revealId = useId();
  // Real catalogue photos stand for the stock waiting in Pakistan.
  const stock = products.filter(p => p.images[0] && !isLikelyVideoUrl(p.images[0])).slice(0, 3);

  return (
    <section ref={section} id="sourcing" className="border-b border-border/60 bg-[hsl(0_0%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-6 py-12 md:py-14">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-3 font-mono text-xs tracking-widest text-[#B45A1D]">How it works</p>
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
            From China. <span className="text-primary">To your door.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-[#5F5A55]">
            We find products in China and keep them in Pakistan. You order, we deliver.{" "}
            <Link href="/sourcing" className="group inline-flex items-center gap-0.5 font-semibold text-foreground hover:text-primary">
              Learn more
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </div>

        <div className="mt-7 overflow-hidden rounded-2xl border border-[hsl(24_89%_85%)] bg-white shadow-[0_8px_24px_rgba(232,130,58,0.12)]">
          <div className="grid items-center gap-6 p-6 md:grid-cols-[auto_1fr_auto] md:gap-8 md:px-8 md:py-6">
            <div className={`flex items-center gap-4 ${seen ? "tour-in" : "opacity-0"}`}>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[hsl(24_100%_95%)] text-primary">
                <Factory className="h-7 w-7" aria-hidden />
              </span>
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#5F5A55]">China</div>
                <div className="font-heading text-lg font-bold leading-snug">Checked factories</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {SOURCING_CITIES.map(city => (
                    <span
                      key={city}
                      className="rounded-full border border-[hsl(24_89%_88%)] bg-[hsl(24_100%_98%)] px-2 py-0.5 text-[11px] font-medium text-[#5F5A55]"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* The route draws itself in, then a plane keeps flying along it. */}
            <div aria-hidden className="relative hidden md:block">
              <svg viewBox="0 0 400 70" className="h-auto w-full overflow-visible">
                <defs>
                  <mask id={revealId}>
                    <path
                      d={ROUTE_PATH}
                      fill="none"
                      stroke="white"
                      strokeWidth="8"
                      pathLength={1}
                      className={seen ? "route-draw" : "opacity-0"}
                    />
                  </mask>
                </defs>
                <path d={ROUTE_PATH} fill="none" strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round" className="stroke-[hsl(24_89%_88%)]" />
                <path
                  d={ROUTE_PATH}
                  fill="none"
                  strokeWidth="2.5"
                  strokeDasharray="5 6"
                  strokeLinecap="round"
                  mask={`url(#${revealId})`}
                  className="stroke-primary"
                />
                <circle cx="8" cy="62" r="5" className="fill-primary" />
                <circle cx="392" cy="62" r="5" className="fill-primary" />
                {seen && reducedMotion && (
                  <g transform="translate(392 62) rotate(32)">
                    <RoutePlane />
                  </g>
                )}
                {seen && !reducedMotion && (
                  <g>
                    {/* Nose points along +x, so rotate="auto" pitches the plane up for takeoff and down to land. */}
                    <animateMotion
                      dur="7.5s"
                      repeatCount="indefinite"
                      rotate="auto"
                      path={ROUTE_PATH}
                      keyPoints="0;0;1;1"
                      keyTimes="0;0.08;0.9;1"
                      calcMode="spline"
                      keySplines="0 0 1 1; 0.42 0 0.18 1; 0 0 1 1"
                    />
                    <RoutePlane />
                  </g>
                )}
              </svg>
            </div>

            <div
              className={`flex items-center gap-4 md:flex-row-reverse md:text-right ${seen ? "tour-in" : "opacity-0"}`}
              style={{ "--d": "1.2s" } as CSSProperties}
            >
              <div className="flex shrink-0 -space-x-3">
                {stock.length ? (
                  stock.map(p => (
                    <ProductMedia
                      key={p.id}
                      src={p.images[0]}
                      alt=""
                      loading="lazy"
                      className="h-14 w-14 rounded-2xl border-2 border-white object-cover shadow-md"
                    />
                  ))
                ) : (
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[hsl(24_100%_95%)] text-primary">
                    <Warehouse className="h-7 w-7" aria-hidden />
                  </span>
                )}
              </div>
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#5F5A55]">Pakistan</div>
                <div className="font-heading text-lg font-bold leading-snug">Ready in Pakistan</div>
                <div className="mt-0.5 text-sm text-[#5F5A55]">Delivered in 48 hours</div>
              </div>
            </div>
          </div>

          <ul className="grid border-t border-[hsl(24_89%_90%)] bg-[hsl(24_100%_98%)] sm:grid-cols-2 lg:grid-cols-4">
            {SOURCING_FACTS.map(({ icon: Icon, t, d }, i) => (
              <li
                key={t}
                className={`flex items-start gap-3 px-6 py-4 md:px-8 ${
                  i > 0 ? "border-t border-[hsl(24_89%_90%)] sm:border-t-0 lg:border-l" : ""
                } ${i === 2 ? "sm:border-t lg:border-t-0" : ""} ${i === 3 ? "sm:border-l sm:border-t lg:border-t-0" : ""} ${i === 1 ? "sm:border-l" : ""}`}
              >
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <div className="font-heading font-bold">{t}</div>
                  <p className="mt-0.5 text-sm text-[#5F5A55]">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-7 flex justify-center">
          <Link
            href="/products"
            className="inline-flex h-12 items-center justify-center rounded-full bg-[#C2540A] px-8 font-heading text-[15px] font-bold text-white shadow-lg shadow-primary/25 transition hover:bg-[#A84808]"
          >
            See products
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Side-view plane, nose to the right, centred on the flight path. */
function RoutePlane() {
  return (
    <g transform="scale(1.15)" fill="hsl(var(--primary))" stroke="white" strokeWidth="0.9" strokeLinejoin="round">
      <path d="M-16.5 0.2c.4-2.2 3.6-3.6 8.2-3.8h11.2c3.6.1 6.6 1.2 8.4 2.8.8.7.8 1.7 0 2.4-1.8 1.6-4.8 2.6-8.4 2.7H-7.2c-4.8-.1-8.4-1.4-9.3-4.1z" />
      <path d="M-13.8-2.2-18.8-9.2h3.2l5.4 6.4z" />
      <path d="M-15.4 1.1-19.6 4.8h3.1l4.2-2.8z" />
      <path d="M-2.2-0.6 7.6-1.5 1.6 7.8-4.4 7.4z" />
      <ellipse cx="10.6" cy="-1.5" rx="2.1" ry="1" fill="white" stroke="none" />
    </g>
  );
}

const STEP_LINE_S = 1.6;

/** The four steps from sign-up to delivery, each with a small picture of what the seller sees. */
function Process({ products, isLoading }: { products: Product[]; isLoading: boolean }) {
  // The line and the cards play once, when the section first comes into view.
  const [section, seen] = useSeenOnce<HTMLElement>();

  // A real product from the catalogue for step 2: the one with a photo and the best profit.
  const sample = products
    .filter(p => p.images[0] && !isLikelyVideoUrl(p.images[0]) && p.pricePerPc > 0 && p.marketRate > p.pricePerPc)
    .sort((x, y) => y.marketRate / y.pricePerPc - x.marketRate / x.pricePerPc)[0];

  const steps = [
    { t: "Sign up free", d: "Fill one short form. No papers needed.", visual: <SignupVisual /> },
    { t: "Find products", d: "See the price and your profit.", visual: <ProductVisual product={sample} loading={isLoading} /> },
    { t: "Order from 30 pieces", d: "Start small. Order more later.", visual: <OrderVisual /> },
    { t: "Track on WhatsApp", d: "Delivered in 48 hours. Track it on WhatsApp.", visual: <TrackVisual /> },
  ];

  return (
    <section ref={section} id="how" className="border-b border-border/60 bg-[hsl(24_100%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-6 py-12 md:py-14">
        <div className="mb-8 text-center md:mb-10">
          <p className="mb-3 font-mono text-xs tracking-widest text-primary">Get started</p>
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
            Start selling in <span className="text-primary">4 easy steps.</span>
          </h2>
        </div>

        {/* On wide screens a line joins the steps and fills in, lighting each number as it passes. */}
        <div aria-hidden className="relative mb-6 hidden lg:grid lg:grid-cols-4 lg:gap-6">
          <div className="absolute left-[12.5%] right-[12.5%] top-1/2 h-0.5 -translate-y-1/2 overflow-hidden rounded-full bg-[hsl(24_89%_88%)]">
            {seen && (
              <div
                className="tour-fill-x h-full w-full bg-primary"
                style={{ "--dur": `${STEP_LINE_S}s`, "--d": "0.2s" } as CSSProperties}
              />
            )}
          </div>
          {steps.map((s, i) => (
            <div key={s.t} className="relative flex justify-center">
              <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-[hsl(24_89%_85%)] bg-white font-mono text-sm font-bold text-primary">
                {i + 1}
              </span>
              {seen && (
                <span
                  className="tour-pop absolute top-0 grid h-10 w-10 place-items-center rounded-full bg-primary font-mono text-sm font-bold text-primary-foreground shadow-md shadow-primary/30"
                  style={{ "--d": `${0.2 + (STEP_LINE_S * i) / (steps.length - 1)}s` } as CSSProperties}
                >
                  {i + 1}
                </span>
              )}
            </div>
          ))}
        </div>

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((s, i) => (
            <li
              key={s.t}
              className={seen ? "tour-in" : "opacity-0"}
              style={{ "--d": `${0.1 + i * 0.12}s` } as CSSProperties}
            >
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[hsl(24_89%_85%)] bg-white shadow-[0_18px_40px_-28px_hsl(var(--primary)/0.5)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-26px_hsl(var(--primary)/0.6)]">
                <div aria-hidden className="relative flex h-[168px] items-center justify-center bg-[hsl(24_100%_97%)] px-5">
                  {s.visual}
                  <span className="absolute left-4 top-3 font-mono text-[11px] font-bold text-primary lg:hidden">
                    {i + 1}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-heading text-lg font-bold leading-snug">{s.t}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{s.d}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function SignupVisual() {
  return (
    <div className="w-full max-w-[210px] space-y-2">
      <div className="flex h-8 items-center rounded-lg border border-neutral-200 bg-white px-3 text-[11px] font-medium text-neutral-800">
        Ahmad Khan
      </div>
      <div className="flex h-8 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-[11px] font-medium text-neutral-800">
        <Phone className="h-3 w-3 text-primary" />
        +92 300 1234567
      </div>
      <div className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary text-[11px] font-bold text-primary-foreground">
        Sign up
        <ArrowUpRight className="h-3 w-3" />
      </div>
    </div>
  );
}

function ProductVisual({ product, loading }: { product?: Product; loading: boolean }) {
  // No product picked for the home page: show the catalogue's search box instead.
  if (!product && !loading) {
    return (
      <div className="w-full max-w-[230px] space-y-2">
        <div className="flex h-10 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-[11px] text-neutral-500 shadow-sm">
          <Search className="h-3.5 w-3.5 text-primary" />
          Search products
        </div>
        <div className="flex gap-1.5">
          {["Home", "Beauty", "Kids"].map(c => (
            <span key={c} className="rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[10px] font-medium text-neutral-700">
              {c}
            </span>
          ))}
        </div>
      </div>
    );
  }
  if (!product) {
    return (
      <div className="flex w-full max-w-[230px] items-center gap-3 rounded-xl border border-neutral-200 bg-white p-2.5">
        <div className="h-16 w-16 shrink-0 animate-pulse rounded-lg bg-neutral-100" />
        <div className="flex-1 space-y-2">
          <div className="h-2.5 w-full animate-pulse rounded bg-neutral-100" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-neutral-100" />
          <div className="h-3 w-1/2 animate-pulse rounded-full bg-neutral-100" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex w-full max-w-[230px] items-center gap-3 rounded-xl border border-neutral-200 bg-white p-2.5 shadow-sm">
      <ProductMedia src={product.images[0]} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
      <div className="min-w-0">
        <div className="truncate text-[11px] font-semibold text-neutral-800">{product.name}</div>
        <div className="mt-0.5 font-heading text-sm font-bold text-neutral-900">
          Rs {product.pricePerPc.toLocaleString()} <span className="text-[10px] font-medium text-neutral-500">/ piece</span>
        </div>
        <div className="mt-1 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
          Profit Rs {(product.marketRate - product.pricePerPc).toLocaleString()}
        </div>
      </div>
    </div>
  );
}

function OrderVisual() {
  return (
    <div className="w-full max-w-[210px] space-y-2">
      <div className="flex h-10 items-center justify-between rounded-lg border border-neutral-200 bg-white px-1.5">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-neutral-100 text-neutral-500">
          <Minus className="h-3.5 w-3.5" />
        </span>
        <span className="font-heading text-base font-bold text-neutral-900">
          30 <span className="text-xs font-medium text-neutral-500">pieces</span>
        </span>
        <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground">
          <Plus className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#E8823A] text-[11px] font-bold text-white">
        <ShoppingBag className="h-3 w-3" />
        Place order
      </div>
    </div>
  );
}

function TrackVisual() {
  return (
    <div className="w-full max-w-[220px] rounded-xl rounded-tl-sm bg-[#dcf8c6] px-3 py-2.5 text-[11px] text-neutral-800 shadow-sm">
      <div className="flex items-center gap-1.5 font-semibold">
        <Truck className="h-3.5 w-3.5 text-emerald-700" />
        Your order is on its way
      </div>
      <div className="mt-1 font-medium text-sky-700 underline underline-offset-2">Track your parcel</div>
      <div className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-neutral-500">
        2:14 pm
        <CheckCheck className="h-3 w-3 text-sky-500" />
      </div>
    </div>
  );
}

const REVIEWS = [
  {
    name: "Ayesha Rahman",
    city: "Lahore",
    image: "/reviews/ayesha.webp",
    quote: "They actually reply. I ordered at 11pm and had my tracking link by noon.",
  },
  {
    name: "Usman Khalid",
    city: "Karachi",
    image: "/reviews/usman.webp",
    quote: "Prices really are cheaper than Hall Road. I saved almost Rs 40,000 in 3 months.",
  },
  {
    name: "Fatima Malik",
    city: "Islamabad",
    image: "/reviews/fatima.webp",
    quote: "New products come every Thursday and I check them first. It's like having a friend in the market.",
  },
  {
    name: "Bilal Ahmed",
    city: "Faisalabad",
    image: "/reviews/bilal.webp",
    quote: "The order reached me in 48 hours, and the tracking link came on WhatsApp.",
  },
  {
    name: "Hira Shah",
    city: "Multan",
    image: "/reviews/hira.webp",
    quote: "I started with 30 pieces. The price was clear before I ordered.",
  },
  {
    name: "Ahmed Raza",
    city: "Rawalpindi",
    image: "/reviews/ahmed.webp",
    quote: "I can see the price and my profit on every item before I place the order.",
  },
];

function ReviewStars({ size = "sm", rating = 5 }: { size?: "sm" | "lg"; rating?: number }) {
  const star = size === "lg" ? "h-6 w-6" : "h-3.5 w-3.5";
  return (
    <span className="flex shrink-0 justify-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span key={i} className={`relative ${star}`} aria-hidden>
            <Star className={`${star} text-primary/25`} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${star} fill-primary text-primary`} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

function ReviewCard({ review, featured = false }: { review: (typeof REVIEWS)[number]; featured?: boolean }) {
  return (
    <article
      className={`h-full rounded-2xl bg-white p-5 text-left ${
        featured
          ? "border border-[hsl(24_89%_85%)] shadow-[0_22px_44px_-24px_rgba(232,130,58,0.55)]"
          : "border border-[hsl(24_89%_90%)] shadow-[0_12px_28px_-22px_rgba(232,130,58,0.4)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img src={review.image} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
          <div className="min-w-0">
            <div className="truncate font-heading text-base font-bold text-foreground">{review.name}</div>
            <div className="text-sm font-medium text-primary">{review.city}</div>
          </div>
        </div>
        <ReviewStars />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-neutral-600">&ldquo;{review.quote}&rdquo;</p>
    </article>
  );
}

function Testimonials() {
  const [active, setActive] = useState(0);
  const count = REVIEWS.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive(i => (i + 1) % count), 6500);
    return () => window.clearInterval(id);
  }, [count]);

  const prev = (active - 1 + count) % count;
  const next = (active + 1) % count;

  return (
    <section className="border-b border-border/60 bg-[hsl(24_100%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 md:py-16">
        <div className="rounded-[28px] border border-[hsl(24_89%_88%)] bg-white px-4 py-10 shadow-[0_28px_60px_-36px_rgba(232,130,58,0.45)] sm:px-8 md:py-12">
          <h2 className="text-center font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            What our customers have to say
          </h2>
          <p className="mt-3 text-center font-heading text-5xl font-bold tracking-tight text-foreground md:text-6xl">4.78</p>
          <div className="mt-2 flex justify-center">
            <ReviewStars size="lg" rating={4.78} />
          </div>
          <p className="mt-2 text-center text-sm text-muted-foreground">(764 reviews)</p>
          <p className="mt-4 text-center font-heading text-base font-bold text-foreground">Most recent reviews</p>
          <div className="mx-auto mt-4 h-px max-w-4xl bg-[hsl(24_89%_90%)]" />

          <div className="mt-8 flex items-stretch justify-center gap-4 md:gap-5">
            <button
              type="button"
              onClick={() => setActive(prev)}
              aria-label={`Show ${REVIEWS[prev].name}'s review`}
              className="hidden w-[31%] opacity-45 transition hover:opacity-70 md:block"
            >
              <ReviewCard review={REVIEWS[prev]} />
            </button>

            <div className="w-full md:w-[38%]" aria-live="polite">
              <ReviewCard review={REVIEWS[active]} featured />
            </div>

            <button
              type="button"
              onClick={() => setActive(next)}
              aria-label={`Show ${REVIEWS[next].name}'s review`}
              className="hidden w-[31%] opacity-45 transition hover:opacity-70 md:block"
            >
              <ReviewCard review={REVIEWS[next]} />
            </button>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2">
            {REVIEWS.map((review, i) => (
              <button
                key={review.name}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${review.name}'s review`}
                aria-current={i === active ? "true" : undefined}
                className={`h-2.5 rounded-full transition ${i === active ? "w-6 bg-primary" : "w-2.5 bg-neutral-300 hover:bg-neutral-400"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return <SiteFooter />;
}
