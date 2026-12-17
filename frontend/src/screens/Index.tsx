"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CheckCircle2,
  LayoutGrid,
  Zap,
  Truck,
  ShieldCheck,
  Package,
  Sparkles,
  Globe2,
} from "lucide-react";

import { fetchLandingProducts } from "@/lib/supabase/productsApi";
import { HeroSearch } from "@/components/HeroSearch";
import { PortalTour } from "@/components/PortalTour";
import { CategoryPanels } from "@/components/CategoryPanels";
import { countCategories, fetchSearchIndex } from "@/lib/productSearch";
import { isLikelyVideoUrl } from "@/lib/mediaUrl";
import { ProductMedia } from "@/components/ProductMedia";
import { SiteFooter } from "@/components/layout/LegalPageShell";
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
      <Sourcing />
      <Categories />
      <TrendingDrop products={products} isLoading={isLoading} />
      <Process />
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

function TrendingDrop({ products, isLoading }: { products: Product[]; isLoading: boolean }) {
  return (
    <section id="catalog" className="border-b border-border/60">
      <div className="mx-auto max-w-[1400px] px-6 py-12 md:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">
              Curated drop · Featured picks
            </div>
            <h2 className="max-w-2xl font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
              Trending on TikTok. Priced for your shelf.
            </h2>
          </div>
          <Link
            href="/products"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-mono text-xs uppercase tracking-widest font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition duration-200 hover:bg-accent-hover hover:-translate-y-[0.35px] hover:shadow-md"
          >
            View full catalog
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="border border-border bg-muted/30">
                <div className="aspect-[4/3] animate-pulse bg-muted" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-24 animate-pulse bg-muted" />
                  <div className="h-5 w-40 animate-pulse bg-muted" />
                  <div className="h-6 w-20 animate-pulse bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="border border-dashed border-border p-12 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              No products selected for the landing page yet.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Admins can curate this drop from{" "}
              <Link href="/admin/landing-products" className="text-primary underline">
                Admin → Landing page
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map(p => (
              <LandingDropCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function LandingDropCard({ product }: { product: Product }) {
  const margin =
    product.marketRate > product.pricePerPc && product.marketRate > 0
      ? Math.round(((product.marketRate - product.pricePerPc) / product.marketRate) * 100)
      : 0;

  const tag = product.tags.includes("hot")
    ? "TRENDING"
    : product.tags.includes("new")
      ? "NEW"
      : product.tags.includes("featured")
        ? "FEATURED"
        : product.catalogType === "china"
          ? "CHINA"
          : "LOCAL";

  return (
    <article className="group relative border border-border bg-secondary/40 transition hover:border-primary">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <ProductMedia
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 bg-primary px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-primary-foreground">
          {tag}
        </span>
        <span className="absolute right-3 top-3 border border-border bg-background/80 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground backdrop-blur">
          MOQ {product.moq}
        </span>
      </div>
      <div className="p-5">
        <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          <span>{product.category}</span>
          {margin > 0 && <span className="text-primary">+{margin}% margin</span>}
        </div>
        <h3 className="font-heading text-xl font-bold">
          {/* Stretched over the card: the whole card opens the product. */}
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 group-hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <div className="mt-4 flex items-end justify-between border-t border-border/60 pt-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Unit / wholesale
            </div>
            <div className="font-heading text-2xl font-bold text-primary">
              Rs {product.pricePerPc.toLocaleString()}
            </div>
          </div>
          {product.marketRate > product.pricePerPc && (
            <div className="text-right">
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Retail
              </div>
              <div className="font-mono text-sm text-muted-foreground line-through">
                Rs {product.marketRate.toLocaleString()}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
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

function Sourcing() {
  const items = [
    { icon: Globe2, t: "Sourced in China", d: "500+ factories vetted across Yiwu, Guangzhou, Shenzhen." },
    { icon: Sparkles, t: "Curated on trend", d: "We track TikTok, Daraz & IG so you get products before they peak." },
    { icon: Package, t: "Broken into B2B lots", d: "Container loads split into 30-piece MOQs. Test before you scale." },
    { icon: Truck, t: "Landed in Pakistan", d: "Duty-paid, quality-checked, in-stock. 48-hour dispatch nationwide." },
  ];
  return (
    <section id="sourcing" className="border-b border-border/60 bg-[hsl(0_0%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-6 py-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">
              The sourcing layer
            </div>
            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
              We speak Yiwu.
              <br />
              You speak <span className="text-primary">Instagram.</span>
            </h2>
            <p className="mt-4 max-w-md text-muted-foreground leading-relaxed">
              Our team lives on the ground in Guangzhou, Yiwu and Shenzhen. We scout what&apos;s about to trend, negotiate importer pricing, verify the factory, and land the SKU in Pakistan — so you can order it like a normal e-commerce product.
            </p>
            <Link
              href="/sourcing"
              className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-900 transition-colors hover:border-primary hover:text-primary"
            >
              See how we source
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
          <div className="lg:col-span-7">
            <ol className="grid gap-px bg-border sm:grid-cols-2">
              {items.map(({ icon: Icon, t, d }) => (
                <li key={t} className="bg-[hsl(0_0%_98%)] p-5">
                  <Icon className="h-6 w-6 text-primary" />
                  <div className="mt-3 font-heading text-xl font-bold">{t}</div>
                  <p className="mt-2 text-sm text-muted-foreground">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

function Process() {
  const steps = [
    { n: "01", t: "Sign up in 60 seconds", d: "Email, WhatsApp, and what you sell. No documents, no approval wait." },
    { n: "02", t: "Browse the drop", d: "Live catalog with wholesale pricing, margin math, and stock counters." },
    { n: "03", t: "Order from 30 pcs", d: "Test-lot pricing on every SKU. Reorder in bulk once it moves." },
    { n: "04", t: "Track on WhatsApp", d: "Dispatch inside 48 hours with a live tracking link to your phone." },
  ];
  return (
    <section id="how" className="border-b border-border/60 bg-[hsl(24_100%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-6 py-14 md:py-18">
        <div className="mb-10 max-w-3xl">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">
            The process
          </div>
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
            From signup to shipped in one afternoon.
          </h2>
        </div>
        <div className="grid gap-px bg-border md:grid-cols-4">
          {steps.map(s => (
            <div key={s.n} className="bg-[hsl(24_100%_98%)] p-8">
              <div className="font-mono text-xs uppercase tracking-widest text-primary">{s.n}</div>
              <div className="mt-8 font-heading text-2xl font-bold leading-tight">{s.t}</div>
              <p className="mt-3 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Savings() {
  const perks: Array<[typeof Zap, string]> = [
    [Zap, "No middlemen"],
    [ShieldCheck, "Verified stock"],
    [Truck, "48h dispatch"],
  ];
  return (
    <section id="savings" className="border-b border-border/60 bg-[hsl(0_0%_97%)]/50">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-14 md:py-20 lg:grid-cols-2">
        <div>
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-primary">
            Real margin math
          </div>
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
            See how much
            <br />
            you actually save.
          </h2>
          <p className="mt-6 max-w-md text-muted-foreground">
            Our direct-importer model saves most resellers 15–30% per order versus Hall Road, Bolton
            Market and traditional broadcast wholesalers.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            {perks.map(([Icon, label]) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 border border-border px-3 py-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground"
              >
                <Icon className="h-3.5 w-3.5 text-primary" /> {label}
              </span>
            ))}
          </div>
        </div>
        <div className="border border-[hsl(24_89%_85%)] bg-[hsl(24_100%_97%)] p-8 md:p-10">
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Monthly order value
          </div>
          <div className="mt-2 font-heading text-5xl font-bold">Rs 50,000</div>
          <div className="mt-10 space-y-6">
            <Bar label="Typical market cost" amount="Rs 50,000" width="100%" tone="muted" />
            <Bar label="Your cost with LocalBaba" amount="Rs 39,000" width="78%" tone="primary" />
          </div>
          <div className="mt-10 border-t border-[hsl(24_89%_85%)] pt-6">
            <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              You save
            </div>
            <div className="mt-2 font-heading text-4xl font-bold text-primary md:text-5xl">
              Rs 11,000 / month
            </div>
            <div className="mt-1 font-mono text-xs text-muted-foreground">
              Rs 132,000 per year · 22% average
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Bar({
  label,
  amount,
  width,
  tone,
}: {
  label: string;
  amount: string;
  width: string;
  tone: "muted" | "primary";
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between font-mono text-xs">
        <span className="uppercase tracking-widest text-muted-foreground">{label}</span>
        <span className="text-foreground">{amount}</span>
      </div>
      <div className="h-3 border border-border bg-background">
        <div
          className={tone === "primary" ? "h-full bg-primary" : "h-full bg-muted-foreground/40"}
          style={{ width }}
        />
      </div>
    </div>
  );
}

function Testimonials() {
  const t = [
    {
      q: "Finally a wholesaler that actually replies. Placed an order at 11pm, tracking by noon.",
      n: "Ayesha R.",
      r: "Instagram reseller · Lahore",
    },
    {
      q: "Prices are genuinely lower than Hall Road. Saved almost Rs 40,000 in three months.",
      n: "Usman K.",
      r: "Daraz seller · Karachi",
    },
    {
      q: "The Thursday drop is the first thing I open every week. Feels like having an insider.",
      n: "Fatima M.",
      r: "Boutique owner · Islamabad",
    },
  ];
  return (
    <section className="border-b border-border/60 bg-[hsl(0_0%_97%)]/50">
      <div className="mx-auto max-w-[1400px] px-6 py-14 md:py-18">
        <h2 className="mb-10 max-w-3xl font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
          They switched.
          <br />
          <span className="text-primary">They stayed.</span>
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {t.map(x => (
            <figure key={x.n} className="border border-[hsl(24_89%_85%)] bg-[hsl(24_100%_98%)] p-8">
              <div className="font-heading text-6xl leading-none text-primary">&ldquo;</div>
              <blockquote className="mt-4 text-lg leading-relaxed text-foreground">{x.q}</blockquote>
              <figcaption className="mt-8 border-t border-[hsl(24_89%_85%)] pt-4 font-mono text-xs uppercase tracking-widest">
                <div className="text-foreground">{x.n}</div>
                <div className="text-muted-foreground">{x.r}</div>
              </figcaption>
            </figure>
          ))}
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
