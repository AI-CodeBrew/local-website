"use client";

import { useEffect, useRef, useState, type AnimationEvent, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, FileImage, Landmark, MessageCircle, Package, Pause, Play, Truck } from "lucide-react";
import { ProductMedia } from "@/components/ProductMedia";
import { Photo, type PhotoFiles } from "@/components/public/Photo";
import { formatRs } from "@/lib/catalog";
import { BROWSE, DELIVER, PAY, SIGN_UP } from "@/lib/howItWorksPhotos";
import { isLikelyVideoUrl } from "@/lib/mediaUrl";
import { MIN_ORDER_QTY } from "@/lib/order";
import { fetchLatestProducts } from "@/lib/productSearch";
import { timing, useOnScreen } from "@/lib/useOnScreen";
import { cn } from "@/lib/utils";

/** How long each step plays before the next one, in seconds. */
const STEP_SECONDS = 7;

interface Demo {
  name: string;
  image: string | null;
  price: number;
}

// Only shown if the products can't be loaded.
const FALLBACK: Demo = { name: "Portable mini bag sealer", image: null, price: 175 };

const STEPS: { title: string; text: string; photo: PhotoFiles; Scene: (p: { demo: Demo }) => ReactNode }[] = [
  {
    title: "Create your account",
    text: "Sign up with your email and WhatsApp number. It takes about 60 seconds.",
    photo: SIGN_UP,
    Scene: SignUpScene,
  },
  {
    title: "Choose your products",
    text: `Check the price, then order from ${MIN_ORDER_QTY} pieces.`,
    photo: BROWSE,
    Scene: ChooseScene,
  },
  {
    title: "Pay by bank transfer",
    text: "Our account details are at checkout. Upload your receipt there.",
    photo: PAY,
    Scene: PayScene,
  },
  {
    title: "Get your delivery",
    text: "A courier brings it to your door. We send the tracking on WhatsApp.",
    photo: DELIVER,
    Scene: DeliverScene,
  },
];

/**
 * The four steps of an order, played one after another beside a photo. Picking a step plays it
 * and stops there; the pause button stops and restarts the round. It waits while off the screen,
 * and stays on the first step for visitors who ask for less motion.
 */
export function OrderWalkthrough() {
  const { ref, onScreen } = useOnScreen<HTMLDivElement>(0.3);
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(true);
  const stage = useRef<HTMLDivElement>(null);

  // The same list, under the same key, as the product strips, so it's fetched once for all of them.
  const { data } = useQuery({
    queryKey: ["latest-products", 24],
    queryFn: () => fetchLatestProducts(24),
    staleTime: 60_000,
  });
  const products = (data ?? []).filter(p => p.image && !isLikelyVideoUrl(p.image) && p.pricePerPc > 0);
  const product = products[round % (products.length || 1)];
  const demo: Demo = product ? { name: product.name, image: product.image, price: product.pricePerPc } : FALLBACK;

  const go = (to: number) => {
    setStep(to);
    setRound(r => r + (to === 0 ? 1 : 0));
  };
  const onProgressEnd = (e: AnimationEvent) => {
    if (e.animationName === "tour-progress" && playing) go((step + 1) % STEPS.length);
  };

  const { Scene } = STEPS[step];

  return (
    <div ref={ref} className={cn("grid gap-5 lg:grid-cols-12 lg:gap-8", !onScreen && "tour-paused")}>
      <div className="order-2 flex flex-col lg:order-1 lg:col-span-5">
        <ol className="flex flex-1 flex-col gap-2.5">
          {STEPS.map(({ title, text }, i) => {
            const active = i === step;
            return (
              <li
                key={title}
                className={cn(
                  "relative overflow-hidden rounded-2xl border-[1.5px] transition-[border-color,background-color,box-shadow] duration-300",
                  active
                    ? "border-primary/60 bg-[hsl(24_100%_97%)] shadow-[0_16px_36px_-20px_hsl(24_60%_25%/0.45)]"
                    : "border-neutral-200 bg-white hover:border-primary/50",
                )}
              >
                <button
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => {
                    setPlaying(false);
                    go(i);
                    // On phones the photo is above the steps and may have scrolled away.
                    stage.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                  }}
                  className="flex w-full items-center gap-4 rounded-2xl px-4 py-3.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:px-5"
                >
                  <span
                    className={cn(
                      "grid h-10 w-10 shrink-0 place-items-center rounded-full font-heading text-lg font-bold transition-colors duration-300",
                      active ? "bg-primary text-white" : "bg-[hsl(24_100%_93%)] text-primary",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-heading text-lg font-bold leading-snug text-neutral-950">{title}</span>
                    <span
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none",
                        active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <span className="block overflow-hidden leading-relaxed text-neutral-600">{text}</span>
                    </span>
                  </span>
                </button>
                {active && playing && (
                  <span
                    key={`${step}-${round}`}
                    aria-hidden
                    onAnimationEnd={onProgressEnd}
                    className="tour-progress absolute inset-x-0 bottom-0 h-1 bg-primary motion-reduce:hidden"
                    style={timing(0, STEP_SECONDS)}
                  />
                )}
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={() => setPlaying(p => !p)}
          className="mt-3 inline-flex items-center gap-2 self-start rounded-full px-1 py-1 text-sm font-semibold text-neutral-600 transition-colors hover:text-primary motion-reduce:hidden"
        >
          {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          {playing ? "Pause" : "Play the steps"}
        </button>
      </div>

      <div
        ref={stage}
        aria-hidden
        className="relative isolate order-1 scroll-mt-20 h-[400px] overflow-hidden rounded-3xl border-[1.5px] border-primary/60 bg-neutral-200 shadow-[0_20px_45px_-20px_hsl(24_60%_25%/0.45)] lg:order-2 lg:col-span-7"
      >
        {STEPS.map(({ title, photo }, i) => (
          <div
            key={title}
            className={cn(
              "absolute inset-0 -z-10 transition-[opacity,transform] duration-1000 ease-out motion-reduce:transition-none",
              i === step ? "scale-100 opacity-100" : "scale-110 opacity-0",
            )}
          >
            <Photo files={photo} sizes="(min-width: 1024px) 760px, 100vw" />
          </div>
        ))}
        <div className="absolute inset-0 grid place-items-center p-4 sm:place-items-center sm:justify-items-end sm:p-8">
          <div
            key={`${step}-${round}`}
            className="tour-pop w-full max-w-[310px] rounded-2xl bg-white p-5 text-left shadow-[0_24px_60px_-12px_rgba(0,0,0,0.55)]"
            style={timing(0.15)}
          >
            <Scene demo={demo} />
          </div>
        </div>
      </div>
    </div>
  );
}

function SceneTitle({ children }: { children: ReactNode }) {
  return <p className="font-heading text-lg font-bold text-neutral-950">{children}</p>;
}

/** A button that gets pressed and turns into a green "done" line. */
function PressThenDone({ label, done, at }: { label: string; done: string; at: number }) {
  return (
    <div className="relative mt-4 h-11">
      <span
        className="tour-press absolute inset-0 grid place-items-center rounded-full bg-primary text-sm font-bold text-white"
        style={timing(at)}
      >
        {label}
      </span>
      <span
        className="tour-pop absolute inset-0 flex items-center justify-center gap-2 rounded-full bg-green-600 text-sm font-bold text-white"
        style={timing(at + 0.35)}
      >
        <Check className="h-4 w-4" strokeWidth={3} />
        {done}
      </span>
    </div>
  );
}

function SignUpScene() {
  const fields = [
    { label: "Email", value: "you@yourshop.pk" },
    { label: "WhatsApp number", value: "03XX XXXXXXX" },
    { label: "Shop name", value: "Your shop" },
  ];
  return (
    <>
      <SceneTitle>Sign up</SceneTitle>
      {fields.map(({ label, value }, i) => (
        <div key={label} className="mt-2.5">
          <p className="text-xs font-semibold text-neutral-600">{label}</p>
          <p className="mt-1 h-9 rounded-lg border border-neutral-300 px-3 text-sm leading-9 text-neutral-950">
            <span className="tour-type inline-block" style={timing(0.7 + i * 0.95, 0.8, value.length)}>
              {value}
            </span>
          </p>
        </div>
      ))}
      <PressThenDone label="Sign up" done="Account ready" at={3.9} />
    </>
  );
}

/** Counts from 0 to `to`, starting after `delay` seconds. */
function CountUp({ to, delay, format = String }: { to: number; delay: number; format?: (n: number) => string }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setValue(to));
      return () => cancelAnimationFrame(id);
    }
    let frame = 0;
    const start = performance.now() + delay * 1000;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1300));
      setValue(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, delay]);
  return <>{format(value)}</>;
}

function ChooseScene({ demo }: { demo: Demo }) {
  return (
    <>
      <div className="flex items-center gap-3.5">
        <span className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 text-neutral-400">
          {demo.image ? (
            <ProductMedia src={demo.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <Package className="h-7 w-7" />
          )}
        </span>
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-950">{demo.name}</p>
          <p className="mt-1 text-sm text-neutral-600">
            <span className="font-bold text-primary">{formatRs(demo.price)}</span> / piece
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-[hsl(24_100%_97%)] px-4 py-3">
        <span className="text-sm font-semibold text-neutral-600">Pieces</span>
        <span className="font-heading text-2xl font-bold tabular-nums text-neutral-950">
          <CountUp to={MIN_ORDER_QTY} delay={1} />
        </span>
      </div>
      <div className="mt-2.5 flex items-center justify-between px-4">
        <span className="text-sm font-semibold text-neutral-600">Total</span>
        <span className="font-heading text-lg font-bold tabular-nums text-neutral-950">
          <CountUp to={demo.price * MIN_ORDER_QTY} delay={1} format={formatRs} />
        </span>
      </div>
      <PressThenDone label="Add to cart" done="Added" at={3.4} />
    </>
  );
}

function PayScene({ demo }: { demo: Demo }) {
  return (
    <>
      <p className="text-sm font-semibold text-neutral-600">Total to pay</p>
      <p className="font-heading text-3xl font-bold tracking-tight text-neutral-950">
        {formatRs(demo.price * MIN_ORDER_QTY)}
      </p>
      <div
        className="tour-in mt-4 flex items-center gap-3 rounded-xl border-2 border-primary bg-[hsl(24_100%_97%)] px-4 py-3"
        style={timing(0.8)}
      >
        <Landmark className="h-5 w-5 text-primary" strokeWidth={1.75} />
        <span className="text-sm font-bold text-neutral-950">Bank transfer</span>
        <Check className="ml-auto h-4 w-4 text-primary" strokeWidth={3} />
      </div>
      <div className="tour-in mt-3 rounded-xl border border-neutral-200 px-4 py-3" style={timing(1.7)}>
        <p className="flex items-center gap-3 text-sm font-semibold text-neutral-950">
          <FileImage className="h-5 w-5 text-neutral-500" strokeWidth={1.75} />
          Payment receipt
        </p>
        <span className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-neutral-200">
          <span className="tour-fill-x block h-full rounded-full bg-primary" style={timing(2.2, 1.5)} />
        </span>
      </div>
      <PressThenDone label="Place order" done="Order placed" at={4.1} />
    </>
  );
}

function DeliverScene() {
  const stages = ["Order received", "Payment confirmed", "Order dispatched"];
  return (
    <>
      <SceneTitle>Your order</SceneTitle>
      <ul className="mt-3 space-y-2.5">
        {stages.map((stage, i) => (
          <li key={stage} className="flex items-center gap-3 text-sm font-semibold text-neutral-950">
            <span
              className="tour-pop grid h-7 w-7 place-items-center rounded-full bg-green-600 text-white"
              style={timing(0.6 + i * 0.7)}
            >
              <Check className="h-4 w-4" strokeWidth={3} />
            </span>
            {stage}
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-xl bg-[hsl(24_100%_95%)] px-4 pb-4 pt-3">
        <p className="text-sm font-bold text-neutral-950">On its way to you</p>
        <div className="relative mt-5 h-1.5 rounded-full bg-orange-200">
          <span className="tour-fill-x absolute inset-0 rounded-full bg-primary" style={timing(2.7, 3)} />
          <span className="order-truck absolute -top-[13px] grid h-8 w-8 -translate-x-1/2 place-items-center rounded-full bg-primary text-white shadow-md" style={timing(2.7, 3)}>
            <Truck className="h-4 w-4" />
          </span>
        </div>
      </div>
      <p className="tour-in mt-3 flex items-center gap-2 text-sm text-neutral-600" style={timing(3.2)}>
        <MessageCircle className="h-4 w-4 text-green-600" />
        Tracking sent on WhatsApp
      </p>
    </>
  );
}
