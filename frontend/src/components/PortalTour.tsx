"use client";

import { useMemo, useState, type AnimationEvent, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  Calculator,
  Check,
  CheckCircle2,
  Grid3X3,
  Heart,
  Landmark,
  Layers,
  LayoutDashboard,
  Link2,
  Lock,
  MapPin,
  Minus,
  MousePointer2,
  Package,
  Plus,
  Printer,
  Receipt,
  Search,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Truck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { fetchNewestProducts } from "@/lib/supabase/productsApi";
import { formatRs, isInStock, marginPct } from "@/lib/catalog";
import { minOrderQty } from "@/components/QtyInput";
import { isLikelyVideoUrl } from "@/lib/mediaUrl";
import { cn } from "@/lib/utils";

/** How long each scene plays before the next one. */
const SCENE_MS = 6000;

type NavKey = "dashboard" | "catalogue" | "orders" | "track" | "invoice" | "calculator" | "ai" | "integrations";

// The seller portal's own menu, in its order, as icons.
const NAV: { key: NavKey; icon: LucideIcon }[] = [
  { key: "dashboard", icon: LayoutDashboard },
  { key: "catalogue", icon: Grid3X3 },
  { key: "orders", icon: Package },
  { key: "track", icon: MapPin },
  { key: "invoice", icon: Receipt },
  { key: "calculator", icon: Calculator },
  { key: "ai", icon: Sparkles },
  { key: "integrations", icon: Layers },
];

const SCENES: { label: string; name: string; nav: NavKey }[] = [
  { label: "Find products", name: "Find products that sell", nav: "catalogue" },
  { label: "Check profit", name: "Check your profit with the calculator", nav: "calculator" },
  { label: "Place order", name: "Order from 30 pieces", nav: "orders" },
  { label: "Track order", name: "Track your dispatch", nav: "track" },
  { label: "Connect Shopify", name: "Connect your Shopify store", nav: "integrations" },
  { label: "AI listing", name: "Publish an AI-written listing to Shopify", nav: "ai" },
  { label: "Invoice", name: "Invoice your customers", nav: "invoice" },
];

/** A product a scene shows: one of the newest in the catalogue. */
type Demo = { name: string; category: string; image: string | null; price: number; retail: number; moq: number };

// Only shown if the catalogue can't be loaded.
const FALLBACK: Demo = { name: "Portable mini bag sealer", category: "Home", image: null, price: 175, retail: 280, moq: 30 };

const SHOP_DOMAIN = "yourstore.myshopify.com";

/** Delay (and optionally duration and step count) for the tour-* animation classes in globals.css. */
function timing(d: number, dur?: number, n?: number): CSSProperties {
  return { "--d": `${d}s`, ...(dur ? { "--dur": `${dur}s` } : {}), ...(n ? { "--n": n } : {}) } as CSSProperties;
}

function shorten(name: string, max: number): string {
  return name.length > max ? `${name.slice(0, max - 1).trimEnd()}…` : name;
}

/**
 * The home page hero's preview of the seller portal: a small portal window that plays a seller's
 * main jobs one after another, from finding a product to invoicing a customer. Hovering pauses it;
 * the bars underneath jump to a scene. Each round features other real products.
 */
export function PortalTour() {
  const [scene, setScene] = useState(0);
  const [round, setRound] = useState(0);
  const [paused, setPaused] = useState(false);
  // Bumped when a scene is picked, so picking the current one plays it again.
  const [replay, setReplay] = useState(0);

  const { data } = useQuery({
    queryKey: ["hero-deals"],
    queryFn: () => fetchNewestProducts(12),
    staleTime: 60_000,
  });
  const demos = useMemo<Demo[]>(
    () =>
      (data ?? [])
        .filter(p => p.images[0] && !isLikelyVideoUrl(p.images[0]) && isInStock(p) && marginPct(p) >= 10)
        .sort((a, b) => marginPct(b) - marginPct(a))
        .slice(0, 8)
        .map(p => ({
          name: p.name,
          category: p.category,
          image: p.images[0],
          price: p.pricePerPc,
          retail: p.marketRate,
          moq: minOrderQty(p.moq),
        })),
    [data],
  );
  const pool = demos.length ? demos : [FALLBACK];
  const demo = pool[round % pool.length];
  // The catalogue scene shows four, starting with this round's product.
  const grid = Array.from({ length: 4 }, (_, i) => pool[(round + i) % pool.length]);

  const onProgressEnd = (e: AnimationEvent) => {
    if (e.animationName !== "tour-progress") return;
    if (scene === SCENES.length - 1) setRound(r => r + 1);
    setScene((scene + 1) % SCENES.length);
  };

  const key = `${scene}-${round}-${replay}`;
  const next = SCENES[(scene + 1) % SCENES.length];

  return (
    <figure
      className={cn("relative ml-auto w-full max-w-[480px]", paused && "tour-paused")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <figcaption className="sr-only">
        A preview of the seller portal: find products, check your profit, order from 30 pieces, track the
        dispatch, connect your Shopify store, publish AI-written listings to it, and invoice your customers.
      </figcaption>

      <div aria-hidden className="absolute -inset-8 -z-10 rounded-[48px] bg-primary/15 blur-3xl" />

      <div
        aria-hidden
        className="relative overflow-hidden rounded-2xl bg-white text-neutral-900 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
      >
        {/* Window bar */}
        <div className="flex h-10 items-center gap-3 border-b border-neutral-200 bg-neutral-50 px-4">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </span>
          <span className="mx-auto flex items-center gap-1.5 rounded-md bg-white px-3 py-1 text-[11px] font-medium text-neutral-500 ring-1 ring-neutral-200">
            <Lock className="h-3 w-3" />
            Seller portal
          </span>
          <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/15 text-primary">
            <UserRound className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="flex h-[320px]">
          {/* Sidebar */}
          <div className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-neutral-200 bg-neutral-50 py-3">
            <Image src="/logo-mark.png" alt="" width={22} height={22} className="mb-2 h-[22px] w-[22px]" />
            {NAV.map(({ key: k, icon: Icon }) => (
              <span
                key={k}
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-lg transition-colors duration-300",
                  k === SCENES[scene].nav ? "bg-primary text-white shadow-sm shadow-primary/40" : "text-neutral-400",
                )}
              >
                <Icon className="h-[15px] w-[15px]" />
              </span>
            ))}
          </div>

          <div key={key} className="flex min-w-0 flex-1 flex-col p-4">
            {scene === 0 && <FindScene items={grid} />}
            {scene === 1 && <ProfitScene p={demo} />}
            {scene === 2 && <OrderScene p={demo} />}
            {scene === 3 && <TrackScene p={demo} />}
            {scene === 4 && <ConnectScene />}
            {scene === 5 && <ListScene p={demo} />}
            {scene === 6 && <InvoiceScene p={demo} />}
          </div>
        </div>

        <SceneToast key={`toast-${key}`} scene={scene} p={demo} />
      </div>

      {/* Scene picker: one bar per scene, the current one filling up */}
      <div className="mt-5 flex gap-1.5">
        {SCENES.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setScene(i);
              setReplay(n => n + 1);
            }}
            aria-current={i === scene ? "step" : undefined}
            aria-label={`Show step ${i + 1}: ${s.name}`}
            className="group -my-2 flex-1 rounded py-2 outline-offset-2"
          >
            <span className="block h-1 overflow-hidden rounded-full bg-white/15 transition-colors group-hover:bg-white/30">
              {i < scene && <span className="block h-full w-full bg-primary" />}
              {i === scene && (
                <span
                  key={key}
                  className="tour-progress block h-full w-full bg-primary"
                  style={{ "--dur": `${SCENE_MS}ms` } as CSSProperties}
                  onAnimationEnd={onProgressEnd}
                />
              )}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 flex items-baseline gap-3" aria-hidden>
        <span className="font-mono text-[11px] font-semibold text-primary">
          0{scene + 1} / 0{SCENES.length}
        </span>
        <span key={key} className="tour-in font-heading text-sm font-bold text-white" style={timing(0)}>
          {SCENES[scene].label}
        </span>
        <span className="ml-auto truncate text-xs text-white/45">Next: {next.label}</span>
      </p>
    </figure>
  );
}

function SceneHead({ crumb, title }: { crumb: string; title: string }) {
  return (
    <div className="tour-in" style={timing(0)}>
      <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">{crumb}</p>
      <p className="mt-0.5 font-heading text-[15px] font-bold leading-tight">{title}</p>
    </div>
  );
}

function Thumb({ p, className }: { p: Demo; className?: string }) {
  return (
    <span className={cn("grid shrink-0 place-items-center overflow-hidden bg-neutral-100", className)}>
      {p.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- product photos come from many hosts
        <img src={p.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <Package className="h-5 w-5 text-neutral-400" />
      )}
    </span>
  );
}

/** Text that types itself out. */
function Typed({ text, d, dur }: { text: string; d: number; dur: number }) {
  return (
    <span className="tour-type inline-block whitespace-nowrap" style={timing(d, dur, text.length)}>
      {text}
    </span>
  );
}

/** The mouse pointer gliding in to click at `at` seconds. Place it inside a positioned box. */
function Cursor({ at, className }: { at: number; className: string }) {
  return (
    <MousePointer2
      className={cn("tour-cursor absolute z-10 h-5 w-5 fill-neutral-900 text-white drop-shadow", className)}
      style={timing(at - 0.75)}
    />
  );
}

/** A button the cursor clicks, which then turns into its "done" state. */
function ClickButton({ idle, done, at, icon: Icon }: { idle: string; done: string; at: number; icon: LucideIcon }) {
  return (
    <div className="tour-in relative mt-auto" style={timing(0.5)}>
      <span
        className="tour-press flex h-10 items-center justify-center gap-2 rounded-xl bg-primary font-heading text-[13px] font-bold text-primary-foreground"
        style={timing(at)}
      >
        <Icon className="h-4 w-4" />
        {idle}
      </span>
      <span
        className="tour-pop absolute inset-0 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 font-heading text-[13px] font-bold text-white"
        style={timing(at + 0.3)}
      >
        <Check className="h-4 w-4" />
        {done}
      </span>
      <Cursor at={at} className="right-[18%] top-1/2" />
    </div>
  );
}

function Line({ label, d, children, strong }: { label: string; d: number; children: ReactNode; strong?: boolean }) {
  return (
    <div className="tour-in flex items-center justify-between gap-3" style={timing(d)}>
      <span className="text-neutral-500">{label}</span>
      <span className={cn("flex items-center", strong && "font-heading text-sm font-bold text-neutral-950")}>{children}</span>
    </div>
  );
}

function Field({ label, d, children, className }: { label: string; d: number; children: ReactNode; className?: string }) {
  return (
    <div className={cn("tour-in", className)} style={timing(d)}>
      <p className="truncate text-[11px] font-medium text-neutral-500">{label}</p>
      <div className="mt-1 flex h-8 items-center overflow-hidden rounded-lg border border-neutral-200 px-2.5 font-mono text-[11px] text-neutral-800">
        {children}
      </div>
    </div>
  );
}

const FILTERS = ["All", "Trending", "New in", "Best margin"];

function FindScene({ items }: { items: Demo[] }) {
  return (
    <>
      <SceneHead crumb="Catalogue" title="Find products that sell" />
      <div
        className="tour-in mt-3 flex h-8 items-center gap-2 rounded-lg border border-neutral-200 px-2.5 text-[11px] text-neutral-400"
        style={timing(0.1)}
      >
        <Search className="h-3.5 w-3.5" />
        Search the catalogue
      </div>
      <div className="tour-in mt-2.5 flex gap-1.5" style={timing(0.2)}>
        {FILTERS.map(f => (
          <span key={f} className="relative whitespace-nowrap rounded-full border border-neutral-200 px-2 py-0.5 text-[10px] font-medium text-neutral-500">
            {f}
            {f === "Trending" && (
              <span
                className="tour-pop absolute inset-[-1px] grid place-items-center rounded-full bg-neutral-900 font-semibold text-white"
                style={timing(0.8)}
              >
                {f}
              </span>
            )}
          </span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {items.map((p, i) => (
          <div key={i} className="tour-in relative min-w-0" style={timing(1.1 + i * 0.12)}>
            <span className="relative block">
              <Thumb p={p} className="aspect-square w-full rounded-lg" />
              {i === 1 && (
                <>
                  <span className="tour-pop absolute inset-0 rounded-lg ring-2 ring-primary" style={timing(2.6)} />
                  <span
                    className="tour-pop absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white text-rose-500 shadow"
                    style={timing(2.7)}
                  >
                    <Heart className="h-3 w-3 fill-current" />
                  </span>
                  <Cursor at={2.5} className="bottom-2 right-3" />
                </>
              )}
            </span>
            <p className="mt-1 truncate text-[10px] text-neutral-600">{p.name}</p>
            <p className="font-heading text-[11px] font-bold text-primary">{formatRs(p.price)}</p>
          </div>
        ))}
      </div>
      <div
        className="tour-in mt-auto flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2 text-[11px]"
        style={timing(1.7)}
      >
        <span className="text-neutral-500">Wholesale price, per piece</span>
        <span className="font-semibold text-neutral-800">From 30 pcs</span>
      </div>
    </>
  );
}

function ProfitScene({ p }: { p: Demo }) {
  const profit = p.retail - p.price;
  const costShare = Math.round((p.price / p.retail) * 100);
  return (
    <>
      <SceneHead crumb="Financial calculator" title="Check your profit first" />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Field label="Product cost (Rs)" d={0.15}>
          <Typed text={p.price.toLocaleString("en-US")} d={0.5} dur={0.4} />
        </Field>
        <Field label="Selling price (Rs)" d={0.25}>
          <Typed text={p.retail.toLocaleString("en-US")} d={1.1} dur={0.4} />
        </Field>
      </div>
      <div className="tour-pop mt-3 rounded-xl bg-emerald-50 p-3" style={timing(1.8)}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] text-emerald-800/70">Expected profit</p>
            <p className="font-heading text-lg font-bold leading-tight text-emerald-700">
              {formatRs(profit)} <span className="text-xs font-semibold">per piece</span>
            </p>
          </div>
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
            {Math.round((profit / p.retail) * 100)}% margin
          </span>
        </div>
        <div className="mt-2.5 flex h-1.5 overflow-hidden rounded-full bg-emerald-500">
          <span className="tour-fill-x block h-full bg-primary" style={{ ...timing(2.1, 0.6), width: `${costShare}%` }} />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px]">
          <span className="text-neutral-500">Cost {formatRs(p.price)}</span>
          <span className="font-semibold text-emerald-700">Profit {formatRs(profit)}</span>
        </div>
      </div>
      <div className="tour-in mt-auto flex items-center gap-2.5 rounded-lg bg-neutral-50 p-2 text-[11px]" style={timing(2.6)}>
        <Thumb p={p} className="h-7 w-7 rounded-md" />
        <span className="min-w-0 flex-1 truncate text-neutral-600">{p.name}</span>
        <span className="shrink-0 font-semibold text-neutral-900">
          {p.moq} pcs → {formatRs(profit * p.moq)}
        </span>
      </div>
    </>
  );
}

function OrderScene({ p }: { p: Demo }) {
  return (
    <>
      <SceneHead crumb="Catalogue" title="Place a wholesale order" />
      <div className="tour-in mt-3 flex gap-3 rounded-xl border border-neutral-200 p-2.5" style={timing(0.1)}>
        <Thumb p={p} className="h-14 w-14 rounded-lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold">{p.name}</p>
          <p className="mt-0.5 truncate text-[11px] text-neutral-500">{p.category}</p>
          <p className="mt-1 font-heading text-sm font-bold text-primary">
            {formatRs(p.price)} <span className="text-[11px] font-medium text-neutral-500">/ pc</span>
          </p>
        </div>
      </div>
      <div className="mt-3 space-y-2 text-[12px]">
        <Line label="Quantity" d={0.3}>
          <span className="flex items-center gap-2.5 rounded-lg border border-neutral-200 px-1.5 py-0.5 font-semibold">
            <Minus className="h-3 w-3 text-neutral-400" />
            {p.moq} pcs
            <Plus className="h-3 w-3 text-neutral-400" />
          </span>
        </Line>
        <Line label="Payment" d={0.45}>
          <span className="flex items-center gap-1.5 font-medium">
            <Landmark className="h-3.5 w-3.5 text-neutral-500" />
            Bank transfer
          </span>
        </Line>
        <Line label="Total" d={0.6} strong>
          {formatRs(p.moq * p.price)}
        </Line>
      </div>
      <ClickButton idle="Place order" done="Order placed" at={2.3} icon={Package} />
    </>
  );
}

const TRACK_STEPS = [
  { label: "Order received", note: "Just now" },
  { label: "Payment confirmed", note: "Within 2 hours of transfer" },
  { label: "Dispatched via TCS", note: "Within 48 hours" },
  { label: "Tracking sent on WhatsApp", note: "Live updates to your phone" },
];

function TrackScene({ p }: { p: Demo }) {
  return (
    <>
      <SceneHead crumb="Track order" title="Dispatched within 48 hours" />
      <div className="tour-in mt-3 flex items-center gap-2.5 rounded-xl bg-neutral-50 p-2" style={timing(0.1)}>
        <Thumb p={p} className="h-9 w-9 rounded-lg" />
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold">{p.name}</p>
          <p className="text-[11px] text-neutral-500">
            {p.moq} pcs · {formatRs(p.moq * p.price)}
          </p>
        </div>
      </div>
      <ol className="mt-4">
        {TRACK_STEPS.map((s, i) => {
          const at = 0.35 + i * 0.7;
          return (
            <li key={s.label} className="relative flex gap-3 pb-3 last:pb-0">
              {i < TRACK_STEPS.length - 1 && (
                <span className="absolute bottom-0 left-[11px] top-6 w-0.5 bg-neutral-200">
                  <span className="tour-fill-y block h-full w-full bg-emerald-500" style={timing(at + 0.25, 0.4)} />
                </span>
              )}
              <span className="tour-pop relative grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500 text-white" style={timing(at)}>
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="tour-in min-w-0" style={timing(at)}>
                <span className="block truncate text-[12px] font-semibold leading-6">{s.label}</span>
                <span className="-mt-1 block truncate text-[11px] text-neutral-500">{s.note}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function ConnectScene() {
  return (
    <>
      <SceneHead crumb="Integrations" title="Connect your Shopify store" />
      <div className="tour-in mt-3 flex items-center gap-3 rounded-xl border border-neutral-200 p-2.5" style={timing(0.1)}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#95bf47]/15 text-[#5e8e3e]">
          <ShoppingBag className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold">Shopify</span>
          <span className="block truncate text-[11px] text-neutral-500">Sync products, publish listings</span>
        </span>
        <span className="relative grid w-[88px] shrink-0">
          <span className="rounded-full bg-neutral-100 py-0.5 text-center text-[10px] font-semibold text-neutral-500">
            Not connected
          </span>
          <span
            className="tour-pop absolute inset-0 flex items-center justify-center gap-1 rounded-full bg-emerald-100 text-[10px] font-semibold text-emerald-700"
            style={timing(3.3)}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Connected
          </span>
        </span>
      </div>
      <Field label="Store domain" d={0.3} className="mt-2.5">
        <Typed text={SHOP_DOMAIN} d={0.6} dur={1.2} />
      </Field>
      <Field label="Admin API access token" d={0.45} className="mt-2.5">
        <Typed text="shpat_••••••••••••••••" d={1.9} dur={0.7} />
      </Field>
      <ClickButton idle="Connect store" done="Store connected" at={3} icon={Link2} />
    </>
  );
}

function ListScene({ p }: { p: Demo }) {
  return (
    <>
      <SceneHead crumb="My AI listings" title="Write a listing, then publish" />
      <div className="mt-3 flex gap-3">
        <span className="tour-in" style={timing(0.1)}>
          <Thumb p={p} className="h-[88px] w-[88px] rounded-xl" />
        </span>
        <div className="min-w-0 flex-1">
          <span
            className="tour-pop inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary"
            style={timing(0.25)}
          >
            <Sparkles className="h-3 w-3" />
            AI generated listing
          </span>
          <p className="mt-1.5 overflow-hidden text-[13px] font-semibold">
            <Typed text={shorten(p.name, 34)} d={0.55} dur={1} />
          </p>
          <div className="mt-2 space-y-1.5">
            {["w-full", "w-[90%]", "w-[65%]"].map((w, i) => (
              <span key={w} className={cn("tour-fill-x block h-1.5 rounded-full bg-neutral-200", w)} style={timing(1.5 + i * 0.2, 0.5)} />
            ))}
          </div>
        </div>
      </div>
      <div className="tour-in mt-3 grid grid-cols-2 gap-2 text-[11px]" style={timing(2.1)}>
        <div className="rounded-lg bg-neutral-50 px-2.5 py-2">
          <p className="text-neutral-500">Your selling price</p>
          <p className="font-heading text-[13px] font-bold">{formatRs(p.retail)}</p>
        </div>
        <div className="rounded-lg bg-emerald-50 px-2.5 py-2">
          <p className="text-emerald-700/80">Profit per piece</p>
          <p className="font-heading text-[13px] font-bold text-emerald-700">{formatRs(p.retail - p.price)}</p>
        </div>
      </div>
      <ClickButton idle="Post to Shopify" done="Live on your store" at={3} icon={ShoppingBag} />
    </>
  );
}

// What the invoice scene bills: a sample customer buying a dozen at the selling price.
const INVOICE_CUSTOMER = "Hamza Traders, Karachi";
const INVOICE_QTY = 12;

function InvoiceScene({ p }: { p: Demo }) {
  const total = INVOICE_QTY * p.retail;
  return (
    <>
      <SceneHead crumb="Invoice" title="Bill your customers in seconds" />
      <div className="tour-in mt-3 rounded-xl border border-neutral-200 p-3 text-[11px]" style={timing(0.1)}>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-neutral-400">Invoice</span>
          <span className="text-neutral-500">#0042 · Today</span>
        </div>
        <p className="mt-2.5 text-neutral-500">Customer name</p>
        <p className="h-4 font-semibold text-neutral-900">
          <Typed text={INVOICE_CUSTOMER} d={0.5} dur={1} />
        </p>
        <div className="tour-in mt-2.5 flex items-center justify-between gap-3 border-t border-dashed border-neutral-200 pt-2" style={timing(1.6)}>
          <span className="min-w-0 truncate text-neutral-700">
            {p.name} <span className="text-neutral-400">× {INVOICE_QTY}</span>
          </span>
          <span className="shrink-0 text-neutral-700">{formatRs(total)}</span>
        </div>
        <div className="tour-in mt-2 flex items-center justify-between border-t border-neutral-200 pt-2" style={timing(1.9)}>
          <span className="font-semibold text-neutral-900">Total</span>
          <span className="font-heading text-[13px] font-bold text-neutral-950">{formatRs(total)}</span>
        </div>
      </div>
      <ClickButton idle="Print invoice" done="Invoice ready" at={3} icon={Printer} />
    </>
  );
}

/** The confirmation that pops up inside the window's top corner once a scene's action is done. */
function SceneToast({ scene, p }: { scene: number; p: Demo }) {
  const profit = p.retail - p.price;
  const toasts: { icon: LucideIcon; title: string; note: string; at: number }[] = [
    { icon: Heart, title: "Saved to favourites", note: shorten(p.name, 28), at: 2.9 },
    { icon: TrendingUp, title: `${formatRs(profit)} profit / pc`, note: `${formatRs(profit * p.moq)} on ${p.moq} pcs`, at: 2.3 },
    { icon: CheckCircle2, title: "Order placed", note: `${p.moq} pcs · ${formatRs(p.moq * p.price)}`, at: 2.8 },
    { icon: Truck, title: "Dispatched via TCS", note: "Tracking sent on WhatsApp", at: 2.6 },
    { icon: ShoppingBag, title: "Shopify connected", note: SHOP_DOMAIN, at: 3.5 },
    { icon: CheckCircle2, title: "Published to Shopify", note: "Live on your store", at: 3.5 },
    { icon: Receipt, title: "Invoice ready", note: "Print it or save as PDF", at: 3.4 },
  ];
  const t = toasts[scene];
  return (
    <div
      className="tour-pop absolute right-2 top-2 z-20 flex max-w-[250px] items-center gap-2.5 rounded-xl bg-neutral-900/95 py-2.5 pl-2.5 pr-4 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur"
      style={timing(t.at)}
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
        <t.icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold leading-tight">{t.title}</span>
        <span className="block truncate text-[11px] text-white/55">{t.note}</span>
      </span>
    </div>
  );
}
