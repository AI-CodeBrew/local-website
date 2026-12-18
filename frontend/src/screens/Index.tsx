"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Pause,
  Play,
  LayoutGrid,
  Truck,
  ShieldCheck,
  Package,
  Sparkles,
  Factory,
  Ship,
  Warehouse,
  Quote,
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

import { fetchLandingProducts } from "@/lib/supabase/productsApi";
import { HeroSearch } from "@/components/HeroSearch";
import { PortalTour } from "@/components/PortalTour";
import { CategoryPanels } from "@/components/CategoryPanels";
import { countCategories, fetchSearchIndex } from "@/lib/productSearch";
import { isLikelyVideoUrl } from "@/lib/mediaUrl";
import { ProductMedia } from "@/components/ProductMedia";
import { SiteFooter } from "@/components/layout/LegalPageShell";
import { calculate } from "@/lib/financialCalculator";
import type { Product } from "@/data/mockData";

const marquee = [
  "30 PCS MOQ",
  "48HR DISPATCH",
  "DIRECT IMPORTER RATES",
  "LIVE WHATSAPP TRACKING",
  "NEW DROPS EVERY THURSDAY",
  "VERIFIED SELLERS ONLY",
  "CHINA → YOUR DOOR",
  "NO BROADCAST GROUPS",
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
      <Hero />
      <Sourcing products={products} />
      <Categories />
      <ProfitChecker />
      <Process products={products} isLoading={isLoading} />
      <Savings />
      <Testimonials />
      <CTA />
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
        <nav className="hidden items-center gap-8 font-mono text-xs uppercase tracking-widest text-primary md:flex">
          <Link href="/products" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            Products
          </Link>
          <Link href="/sourcing" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            Sourcing
          </Link>
          <Link href="/how-it-works" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            How it works
          </Link>
          <a href="#savings" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            Pricing
          </a>
          <Link href="/blogs" className="transition duration-200 hover:text-primary/80 hover:-translate-y-[0.25px] font-bold">
            Blogs
          </Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/login"
            className="hidden font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground sm:inline"
          >
            Sign in
          </Link>
          <Link
            href="/apply"
            className="group inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-slate-950 via-slate-800 to-slate-700 whitespace-nowrap px-3.5 py-2.5 sm:px-4 font-mono text-xs font-semibold uppercase tracking-wider sm:tracking-widest text-white shadow-sm shadow-slate-950/20 transition duration-200 hover:-translate-y-[0.35px] hover:shadow-lg hover:from-slate-900 hover:via-slate-700 hover:to-slate-600"
          >
            Sign up
            <ArrowUpRight className="hidden h-3.5 w-3.5 sm:block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

const HERO_POINTS = ["From 30 pieces", "Dispatch in 48 hours", "Direct importer rates"];

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-neutral-950 text-white">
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
        {/* Darkest behind the headline (left) and the search panel (bottom), so white text reads on the photo. */}
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/80 to-neutral-950/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/50 via-transparent to-neutral-950" />
        <div className="absolute -left-48 -top-40 h-[560px] w-[560px] rounded-full bg-primary/25 blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_65%)]" />
      </div>

      <div className="mx-auto max-w-[1400px] px-6 pb-12 pt-10 lg:pb-14 lg:pt-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-7">
            <h1 className="font-heading text-[40px] font-bold leading-[1.04] tracking-tight text-white sm:text-5xl xl:text-[64px]">
              Wholesale,{" "}
              <span className="relative inline-block whitespace-nowrap text-primary">
                the way
                <svg
                  aria-hidden
                  viewBox="0 0 300 20"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full text-primary/70 sm:-bottom-2 sm:h-3"
                >
                  <path d="M3 15C70 6 165 3 297 9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none" />
                </svg>
              </span>
              <br />
              it should be.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
              The reseller&apos;s sourcing engine. Trending e-commerce products from China, unpacked into B2B
              lots you can actually order — from just 30 pieces, delivered in 48 hours.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/apply"
                className="group inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-primary pl-7 pr-6 font-heading text-[15px] font-bold text-primary-foreground shadow-lg shadow-primary/30 transition hover:bg-accent-hover hover:shadow-primary/40"
              >
                Sign up
                <span className="rounded-full bg-white/20 px-2 py-0.5 font-mono text-[11px] font-semibold">60 sec</span>
                <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link
                href="/products"
                className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-7 font-heading text-[15px] font-bold text-white backdrop-blur transition hover:border-white/40 hover:bg-white/10"
              >
                <LayoutGrid className="h-4 w-4" aria-hidden />
                Browse catalog
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
              {HERO_POINTS.map(point => (
                <li key={point} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden lg:col-span-5 lg:block">
            <PortalTour />
          </div>
        </div>

        <div className="mt-10 lg:mt-12">
          <HeroSearch
            aside={
              <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5 lg:flex lg:gap-0 lg:divide-x lg:divide-white/15 lg:border-t-0 lg:pt-0 lg:[&>*:first-child]:pl-0 lg:[&>*:last-child]:pr-0 lg:[&>*]:px-8">
                <Stat kpi="500+" label="Verified resellers" />
                <Stat kpi="1,200" label="Live SKUs" />
                <Stat kpi="22%" label="Avg. savings" />
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}

function useCountUp(target: number, duration = 1600) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || target === 0) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function Stat({ kpi, label }: { kpi: string; label: string }) {
  const match = kpi.match(/^([^\d]*)([\d,.]+)(.*)$/);
  const prefix = match?.[1] ?? "";
  const numeric = match ? Number(match[2].replace(/,/g, "")) : 0;
  const suffix = match?.[3] ?? "";
  const current = useCountUp(numeric);
  const formatted =
    numeric >= 1000 ? current.toLocaleString() : String(current);
  return (
    <div>
      <div className="font-heading text-2xl font-bold tabular-nums text-white sm:text-3xl md:text-4xl">
        {prefix}
        {formatted}
        <span className="text-primary">{suffix}</span>
      </div>
      <div className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-white/55 sm:text-[11px]">
        {label}
      </div>
    </div>
  );
}

function Marquee() {
  return (
    <div className="border-b border-border/60 bg-primary text-primary-foreground">
      <div className="flex gap-8 overflow-hidden py-3 font-mono text-xs font-bold uppercase tracking-widest">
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
  { key: "buy", label: "You buy it for", min: 50, max: 3000, step: 10, unit: "rs" },
  { key: "sell", label: "You sell it for", min: 100, max: 6000, step: 50, unit: "rs" },
  { key: "ads", label: "Ad cost per order", min: 0, max: 1500, step: 10, unit: "rs" },
  { key: "delivered", label: "Orders delivered", min: 40, max: 100, step: 5, unit: "%" },
] as const;
type SliderKey = (typeof PROFIT_SLIDERS)[number]["key"];

// Bar colours, in bar order: checked together for colour-blind separation on white.
const PROFIT_PARTS = [
  { key: "profit", label: "Your profit", color: "#f27a2b" },
  { key: "product", label: "Product cost", color: "#257de0" },
  { key: "courier", label: "Courier", color: "#00b894" },
  { key: "ads", label: "Ads", color: "#6a4ce2" },
  { key: "returns", label: "Lost to returns", color: "#ee7fac" },
] as const;

const SELLER_TOOLS = [
  { icon: Calculator, label: "Full profit calculator" },
  { icon: RefreshCw, label: "Shopify store sync" },
  { icon: FileText, label: "Invoices for your customers" },
];

function rs(n: number) {
  return `Rs ${Math.round(n).toLocaleString("en-US")}`;
}

function ProfitChecker() {
  const [v, setV] = useState<Record<SliderKey, number>>({ buy: 450, sell: 1500, ads: 250, delivered: 75 });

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
  const loss = result.verdict === "loss";

  return (
    <section id="profit" className="border-b border-border/60 bg-background">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-14 md:py-16 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="lg:col-span-5">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">Free profit checker</p>
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
            Know your profit
            <br />
            <span className="text-primary">before you buy.</span>
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground">
            Move the sliders. See what you really keep after ads, courier and returns.
          </p>

          <p className="mt-8 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Free when you join</p>
          <ul className="mt-3 flex flex-wrap gap-2">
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
            className="group mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-heading text-[15px] font-bold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-accent-hover"
          >
            Join free
            <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>

        <div className="grid gap-6 rounded-2xl border border-[hsl(24_89%_85%)] bg-white p-6 shadow-[0_28px_60px_-32px_hsl(var(--primary)/0.45)] sm:grid-cols-2 sm:p-8 lg:col-span-7">
          <div className="space-y-5">
            {PROFIT_SLIDERS.map(s => (
              <label key={s.key} className="block">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-sm text-muted-foreground">{s.label}</span>
                  <span className="font-heading text-base font-bold tabular-nums text-foreground">
                    {s.unit === "rs" ? rs(v[s.key]) : `${v[s.key]}%`}
                  </span>
                </span>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={v[s.key]}
                  onChange={e => setV(prev => ({ ...prev, [s.key]: Number(e.target.value) }))}
                  className="profit-range mt-3 w-full cursor-pointer"
                  style={{ "--fill": `${((v[s.key] - s.min) / (s.max - s.min)) * 100}%` } as CSSProperties}
                />
              </label>
            ))}
            <p className="text-xs text-muted-foreground">
              Courier counted at {rs(COURIER_RS)} per parcel, also when it comes back.
            </p>
          </div>

          <div className="flex flex-col rounded-xl bg-[hsl(24_100%_97%)] p-5" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">Profit per order</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
                  loss ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {loss ? <TrendingDown className="h-3.5 w-3.5" aria-hidden /> : <TrendingUp className="h-3.5 w-3.5" aria-hidden />}
                {loss ? "Loss" : "Profit"}
              </span>
            </div>
            <div className="mt-1 font-heading text-4xl font-bold tabular-nums tracking-tight text-foreground">
              {loss ? "−" : ""}
              {rs(Math.abs(profit))}
            </div>
            <div className="mt-1 text-sm text-muted-foreground">
              On 100 orders:{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {loss ? "−" : ""}
                {rs(Math.abs(profit) * 100)}
              </span>
            </div>

            <div className="mt-5 text-xs font-medium text-muted-foreground">
              Where your {rs(v.sell)} goes, on average
            </div>
            <div className="mt-2 flex h-2 gap-[2px] overflow-hidden rounded-full bg-white">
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

// Products whose photos look best large, by category. A category that isn't here, or whose
// product is gone, shows its newest product's photo instead.
const CATEGORY_COVERS: Record<string, string> = {
  Home: "royal-heavy-duty-reusable-waterproof-cleaning-gloves-for-kitchen-laundry-4c1c81",
  Electronics: "adium-portable-inflatable-camping-led-light-strip-usb-powered-outdoor-tent-light-6ae8e7",
  Kids: "0689-02-baby-feeder-brush-cleaning-set-0018",
  Beauty: "360-rotating-clear-acrylic-cosmetic-skincare-organizer-tower-5d770e",
  Fashion: "travel-mini-leather-jewelry-organizer-box-portable-storage-case-for-rings-earrings-necklaces-0ab80d",
};

/** The categories that have products right now, with their real counts and lowest prices. */
function Categories() {
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  // Loaded only once the visitor scrolls close to the section, to keep the page light.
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

  // The same list, under the same key, as the search box above, so it's fetched once for both.
  const { data, isError } = useQuery({
    queryKey: ["product-search-index"],
    queryFn: fetchSearchIndex,
    enabled: near,
    staleTime: 5 * 60_000,
  });
  const categories = useMemo(() => {
    if (!data) return null;
    return countCategories(data).map(c => {
      const items = data.filter(i => i.category === c.name); // newest first
      const photos = items.filter(i => i.image && !isLikelyVideoUrl(i.image));
      const cover = photos.find(i => i.slug === CATEGORY_COVERS[c.name]) ?? photos[0];
      const prices = items.map(i => i.pricePerPc).filter(price => price > 0);
      return { ...c, fromPrice: prices.length ? Math.min(...prices) : null, image: cover?.image ?? null };
    });
  }, [data]);

  // Nothing to browse, so no section.
  if (isError || categories?.length === 0) return null;

  return (
    <section ref={section} className="border-b border-border/60 bg-[hsl(24_100%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-6 py-14 md:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-5 md:mb-10">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">Ready stock in Pakistan</p>
            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl">
              Browse by category
            </h2>
            <p className="mt-2 text-sm text-neutral-600 md:text-base">
              {data ? `${data.length.toLocaleString("en-US")} products, restocked weekly.` : "Restocked weekly."}
            </p>
          </div>
          <Link
            href="/products"
            className="group inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-900 transition-colors hover:border-primary hover:text-primary"
          >
            View all products
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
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
  { icon: Sparkles, t: "Before they trend", d: "We watch TikTok, Daraz and Instagram." },
  { icon: Package, t: "From 30 pieces", d: "Test small, then order more." },
  { icon: ShieldCheck, t: "Checked and duty paid", d: "Every product is checked before it ships." },
  { icon: Truck, t: "Sent in 48 hours", d: "From our stock to any city in Pakistan." },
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
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">How we source</p>
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
            Direct from China. <span className="text-primary">Ready in Pakistan.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Our team in China finds products before they trend and ships them here. You order from our stock.{" "}
            <Link href="/sourcing" className="group inline-flex items-center gap-0.5 font-semibold text-foreground hover:text-primary">
              See how we source
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </div>

        <div className="mt-7 overflow-hidden rounded-2xl border border-[hsl(24_89%_85%)] bg-white shadow-[0_28px_60px_-32px_hsl(var(--primary)/0.45)]">
          <div className="grid items-center gap-6 p-6 md:grid-cols-[auto_1fr_auto] md:gap-8 md:px-8 md:py-6">
            <div className={`flex items-center gap-4 ${seen ? "tour-in" : "opacity-0"}`}>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[hsl(24_100%_95%)] text-primary">
                <Factory className="h-7 w-7" aria-hidden />
              </span>
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">China</div>
                <div className="font-heading text-lg font-bold leading-snug">500+ checked factories</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {SOURCING_CITIES.map(city => (
                    <span
                      key={city}
                      className="rounded-full border border-[hsl(24_89%_88%)] bg-[hsl(24_100%_98%)] px-2 py-0.5 text-[11px] font-medium text-neutral-700"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* The route draws itself in, then a ship keeps sailing along it. */}
            <div aria-hidden className="relative hidden md:block">
              <span className="absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap rounded-full border border-[hsl(24_89%_85%)] bg-white px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                Checked, packed and shipped by our team
              </span>
              <svg viewBox="0 0 400 70" className="mt-7 h-auto w-full overflow-visible">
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
                {seen && !reducedMotion && (
                  <g>
                    <animateMotion dur="8s" repeatCount="indefinite" path={ROUTE_PATH} />
                    <circle r="14" className="fill-white stroke-[hsl(24_89%_85%)]" strokeWidth="1.5" />
                    <Ship x={-8} y={-8} size={16} className="text-primary" />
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
                <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Pakistan</div>
                <div className="font-heading text-lg font-bold leading-snug">Ready stock</div>
                <div className="mt-0.5 text-sm text-muted-foreground">Sent to you in 48 hours</div>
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
                  <p className="mt-0.5 text-sm text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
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
    { t: "Find products", d: "See the wholesale price and your profit on every item.", visual: <ProductVisual product={sample} loading={isLoading} /> },
    { t: "Order from 30 pieces", d: "Start small to test. Order more when it sells.", visual: <OrderVisual /> },
    { t: "Track on WhatsApp", d: "We send it in 48 hours. The tracking link comes on WhatsApp.", visual: <TrackVisual /> },
  ];

  return (
    <section ref={section} id="how" className="border-b border-border/60 bg-[hsl(24_100%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-6 py-12 md:py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-5 md:mb-10">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">How it works</p>
            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
              Start selling in <span className="text-primary">4 easy steps.</span>
            </h2>
          </div>
          <Link
            href="/how-it-works"
            className="group inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-900 transition-colors hover:border-primary hover:text-primary"
          >
            See full guide
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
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
                0{i + 1}
              </span>
              {seen && (
                <span
                  className="tour-pop absolute top-0 grid h-10 w-10 place-items-center rounded-full bg-primary font-mono text-sm font-bold text-primary-foreground shadow-md shadow-primary/30"
                  style={{ "--d": `${0.2 + (STEP_LINE_S * i) / (steps.length - 1)}s` } as CSSProperties}
                >
                  0{i + 1}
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
                <div aria-hidden className="relative grid h-[132px] place-items-center bg-[hsl(24_100%_97%)] px-5">
                  {s.visual}
                  <span className="absolute left-4 top-3 font-mono text-[11px] font-bold text-primary lg:hidden">
                    0{i + 1}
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
      <div className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[11px] font-bold text-white">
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

// Our own figure for the same stock bought from us instead of the big markets (most sellers: 15–30%).
const SAVING_RATE = 0.22;
const SPEND_OPTIONS = [
  { value: 25_000, label: "Rs 25K" },
  { value: 50_000, label: "Rs 50K" },
  { value: 100_000, label: "Rs 1 lakh" },
  { value: 200_000, label: "Rs 2 lakh" },
  { value: 500_000, label: "Rs 5 lakh" },
];
const MARKET_CHAIN = ["Factory", "Importer", "Wholesaler", "Market shop", "You"];
const OUR_CHAIN = ["Factory", "The Local Baba", "You"];

function Savings() {
  const [spend, setSpend] = useState(50_000);
  const [section, seen] = useSeenOnce<HTMLElement>();
  const ours = spend * (1 - SAVING_RATE);
  const saved = spend - ours;

  return (
    <section id="savings" ref={section} className="border-b border-border/60 bg-[hsl(0_0%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-6 py-14">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-14">
          <div className="lg:col-span-6">
            <p className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">Pay less</p>
            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
              Same stock.
              <br />
              <span className="text-primary">Less money.</span>
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="max-w-lg text-muted-foreground">
              Most sellers pay 15–30% less than at Hall Road or Bolton Market. How much do you spend on stock in a
              month?
            </p>
            <div role="radiogroup" aria-label="Your monthly spend on stock" className="mt-4 flex flex-wrap gap-2">
              {SPEND_OPTIONS.map(o => {
                const on = o.value === spend;
                return (
                  <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setSpend(o.value)}
                    className={`h-10 rounded-full border px-4 text-sm font-semibold tabular-nums transition ${
                      on
                        ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                        : "border-border bg-white text-foreground hover:border-[hsl(24_89%_80%)] hover:text-primary"
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-[hsl(24_89%_85%)] bg-white shadow-[0_28px_60px_-32px_hsl(var(--primary)/0.45)]">
          <div className="space-y-6 p-6 sm:p-8">
            <PriceRoute title="At the market" chain={MARKET_CHAIN} amount={spend} share={1} seen={seen} />
            <PriceRoute
              title="With The Local Baba"
              chain={OUR_CHAIN}
              amount={ours}
              share={1 - SAVING_RATE}
              seen={seen}
              ours
            />
          </div>

          <div className="flex flex-col gap-4 border-t border-[hsl(24_89%_88%)] bg-[hsl(24_100%_97%)] px-6 py-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:px-8">
            <div aria-live="polite">
              <div className="text-sm text-muted-foreground">You save</div>
              <div key={spend} className="tour-pop font-heading text-3xl font-bold tabular-nums tracking-tight text-primary md:text-4xl">
                {rs(saved)}
                <span className="ml-2 text-base font-semibold text-foreground">a month</span>
              </div>
            </div>
            <div className="sm:border-l sm:border-[hsl(24_89%_85%)] sm:pl-8">
              <div className="text-sm text-muted-foreground">In a year</div>
              <div className="font-heading text-2xl font-bold tabular-nums tracking-tight text-foreground">{rs(saved * 12)}</div>
            </div>
            <p className="text-xs text-muted-foreground sm:ml-auto sm:max-w-[15rem]">
              Based on our 22% average. Your saving depends on what you buy.
            </p>
            <Link
              href="/products"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground px-5 font-heading text-sm font-bold text-background transition hover:bg-foreground/85"
            >
              See our prices
              <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One way stock reaches the seller: who it passes through, and what it costs at the end. */
function PriceRoute({
  title,
  chain,
  amount,
  share,
  seen,
  ours = false,
}: {
  title: string;
  chain: string[];
  amount: number;
  share: number;
  seen: boolean;
  ours?: boolean;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,29rem)_1fr] md:items-center md:gap-8">
      <div>
        <div className="font-heading font-bold text-foreground">{title}</div>
        <ol className="mt-2 flex flex-wrap items-center gap-1" aria-label={`${title}: ${chain.join(", then ")}`}>
          {chain.map((step, i) => (
            <li key={step} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" aria-hidden />}
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  ours && step === "The Local Baba"
                    ? "border-primary bg-primary text-primary-foreground"
                    : step === "You"
                      ? "border-foreground/15 bg-foreground/5 text-foreground"
                      : "border-border bg-white text-muted-foreground"
                }`}
              >
                {step}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative h-9 flex-1 overflow-hidden rounded-lg bg-[hsl(0_0%_96%)]">
          <div
            className={`h-full rounded-lg transition-[width] duration-1000 ease-out motion-reduce:transition-none ${
              ours ? "bg-primary" : "bg-[hsl(0_0%_78%)]"
            }`}
            style={{ width: seen ? `${share * 100}%` : "0%" }}
          />
          {ours && (
            <div
              className={`absolute inset-y-0 right-0 grid place-items-center rounded-lg border-2 border-dashed border-[hsl(24_89%_70%)] text-xs font-bold text-[hsl(22_80%_36%)] transition-opacity delay-700 duration-500 ${
                seen ? "opacity-100" : "opacity-0"
              }`}
              style={{ width: `${(1 - share) * 100}%` }}
            >
              <span className="hidden sm:inline">−{Math.round((1 - share) * 100)}%</span>
            </div>
          )}
        </div>
        <div
          key={amount}
          className={`tour-pop w-28 shrink-0 text-right font-heading text-lg font-bold tabular-nums sm:text-xl ${
            ours ? "text-primary" : "text-foreground"
          }`}
        >
          {rs(amount)}
        </div>
      </div>
    </div>
  );
}

// Each story's headline is taken from its own quote, so the big number says nothing the reseller didn't.
const STORIES = [
  {
    quote: "They actually reply! I ordered at 11pm and had my tracking link by noon.",
    name: "Ayesha R.",
    role: "Instagram reseller",
    city: "Lahore",
    result: "11pm → noon",
    resultLabel: "From order to tracking link",
  },
  {
    quote: "Prices really are cheaper than Hall Road. I saved almost Rs 40,000 in 3 months.",
    name: "Usman K.",
    role: "Daraz seller",
    city: "Karachi",
    result: "Almost Rs 40K",
    resultLabel: "Saved in 3 months",
  },
  {
    quote: "New products come every Thursday and I check them first. It's like having a friend in the market.",
    name: "Fatima M.",
    role: "Boutique owner",
    city: "Islamabad",
    result: "Every Thursday",
    resultLabel: "Checks new stock first",
  },
];
const STORY_MS = 7000;

function initials(name: string) {
  return name
    .split(" ")
    .map(word => word[0])
    .join("");
}

function Testimonials() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [replay, setReplay] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);

  // The stories move on by themselves while the section is in view, also with the pointer over
  // them. They stop when the visitor presses pause or moves keyboard focus into them, and with
  // reduced motion they don't move at all.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const paused = !onScreen || focused || stopped;

  const show = (i: number) => {
    setActive(i);
    setReplay(n => n + 1);
  };
  const story = STORIES[active];

  return (
    <section
      ref={section}
      className="border-b border-border/60 bg-[hsl(24_100%_97%)]/50"
      onFocus={e => setFocused(e.target.matches(":focus-visible"))}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <div className="mx-auto grid max-w-[1400px] gap-8 px-6 py-14 md:py-16 lg:grid-cols-12 lg:gap-x-14">
        <div className="lg:col-span-5">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">What sellers say</p>
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
            Real sellers.
            <br />
            <span className="text-primary">Real results.</span>
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground">Hear it from sellers across Pakistan.</p>
        </div>

        <figure className="relative self-center overflow-hidden rounded-2xl border border-[hsl(24_89%_85%)] bg-white p-7 shadow-[0_28px_60px_-32px_hsl(var(--primary)/0.45)] sm:p-10 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:p-12">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <Quote aria-hidden strokeWidth={0} className="absolute right-10 top-10 hidden h-20 w-20 fill-primary/15 sm:block" />

          <div key={`${active}-${replay}`} className="tour-in relative">
            <div className="font-heading text-4xl font-bold tracking-tight text-primary md:text-5xl">{story.result}</div>
            <div className="mt-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              {story.resultLabel}
            </div>

            <blockquote className="mt-8 font-heading text-xl font-medium leading-snug tracking-tight text-foreground sm:text-2xl lg:text-[28px] lg:leading-[1.35]">
              &ldquo;{story.quote}&rdquo;
            </blockquote>

            <figcaption className="mt-10 flex items-center gap-4 border-t border-[hsl(24_89%_88%)] pt-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary font-heading text-sm font-bold text-primary-foreground">
                {initials(story.name)}
              </span>
              <span className="min-w-0">
                <span className="block font-heading font-bold text-foreground">{story.name}</span>
                <span className="block text-sm text-muted-foreground">
                  {story.role} · {story.city}
                </span>
              </span>
              <span className="ml-auto flex shrink-0 items-center gap-3">
                <span className="font-mono text-xs text-muted-foreground" aria-hidden>
                  0{active + 1} / 0{STORIES.length}
                </span>
                <button
                  type="button"
                  onClick={() => setStopped(s => !s)}
                  aria-label={stopped ? "Play stories" : "Pause stories"}
                  className="grid h-8 w-8 place-items-center rounded-full border border-[hsl(24_89%_85%)] text-primary transition hover:bg-[hsl(24_100%_96%)]"
                >
                  {stopped ? <Play className="h-3.5 w-3.5 fill-current" aria-hidden /> : <Pause className="h-3.5 w-3.5 fill-current" aria-hidden />}
                </button>
              </span>
            </figcaption>
          </div>
        </figure>

        <div className="space-y-2 self-end lg:col-span-5 lg:col-start-1 lg:row-start-2">
          {STORIES.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.name}
                type="button"
                onClick={() => show(i)}
                aria-pressed={on}
                aria-label={`Show ${s.name}'s story`}
                className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-xl border px-4 py-3 text-left transition duration-300 ${
                  on
                    ? "border-[hsl(24_89%_85%)] bg-white shadow-[0_12px_30px_-20px_hsl(var(--primary)/0.6)]"
                    : "border-transparent hover:border-[hsl(24_89%_90%)] hover:bg-white/70"
                }`}
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-heading text-sm font-bold transition-colors duration-300 ${
                    on ? "bg-primary text-primary-foreground" : "bg-[hsl(24_100%_93%)] text-primary"
                  }`}
                >
                  {initials(s.name)}
                </span>
                <span className="min-w-0">
                  <span className="block font-heading font-bold text-foreground">{s.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {s.role} · {s.city}
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  className={`ml-auto h-4 w-4 shrink-0 transition duration-300 ${
                    on ? "text-primary" : "text-muted-foreground/0 group-hover:text-muted-foreground"
                  }`}
                />
                <span aria-hidden className="absolute inset-x-4 bottom-0 h-0.5 overflow-hidden rounded-full">
                  {on && (
                    <span
                      key={replay}
                      className="tour-progress block h-full w-full bg-primary"
                      style={{ "--dur": `${STORY_MS}ms`, animationPlayState: paused ? "paused" : "running" } as CSSProperties}
                      onAnimationEnd={e => {
                        if (e.animationName === "tour-progress") show((active + 1) % STORIES.length);
                      }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section id="register" className="relative overflow-hidden bg-background text-foreground">
      <div className="mx-auto max-w-[1400px] px-6 py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-4 font-mono text-xs uppercase tracking-widest text-slate-500">
              Ready to order smarter?
            </div>
            <h2 className="font-heading text-4xl font-bold leading-tight tracking-tight text-slate-950 md:text-6xl">
              Skip the middlemen.
              <br />
              Sell the trend.
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="mb-6 max-w-xl text-slate-600">
              Join 500+ verified resellers already sourcing with The Local Baba. Free to join. Takes
              60 seconds.
            </p>
            <Link
              href="/apply"
              className="group inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3.5 font-mono text-sm font-semibold uppercase tracking-widest text-white shadow-lg shadow-slate-950/15 transition duration-200 hover:bg-slate-800"
            >
              Sign up
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return <SiteFooter />;
}
