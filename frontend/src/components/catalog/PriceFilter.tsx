"use client";

import { useMemo, useState } from "react";
import * as Slider from "@radix-ui/react-slider";
import { PRICE_PRESETS, formatRs, priceLabel } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const BARS = 28;
const STEPS = 100;

/** Steps along the slider to a price and back. Each step is a percentage more, as most products are cheap. */
function makeScale([low, high]: [number, number]) {
  const span = Math.log(high / low);
  const toPrice = (step: number) => {
    const raw = low * Math.exp((span * step) / STEPS);
    const unit = raw < 1000 ? 10 : raw < 5000 ? 50 : 100;
    return Math.round(raw / unit) * unit;
  };
  const toStep = (price: number) => Math.min(STEPS, Math.max(0, (Math.log(Math.max(price, low) / low) / span) * STEPS));
  return { toPrice, toStep };
}

/**
 * The price per piece: a chart of how many products cost what, with a handle for each end,
 * boxes to type exact prices in, and ready-made ranges. The ends of the slider mean "no limit".
 */
export function PriceFilter({
  bounds,
  points,
  presetCounts,
  min,
  max,
  onChange,
}: {
  /** The cheapest and dearest product of the catalogue. */
  bounds: [number, number];
  /** The price of every product the other filters let through. */
  points: number[];
  presetCounts: number[];
  min: number | null;
  max: number | null;
  onChange: (min: number | null, max: number | null) => void;
}) {
  const [low, high] = bounds;
  const scale = useMemo(() => makeScale([low, high]), [low, high]);
  // While a handle is being dragged; the filter itself changes when it's let go.
  const [drag, setDrag] = useState<[number, number] | null>(null);

  const steps = drag ?? [min === null ? 0 : scale.toStep(min), max === null ? STEPS : scale.toStep(max)];
  const from = drag ? (drag[0] <= 0 ? null : scale.toPrice(drag[0])) : min;
  const to = drag ? (drag[1] >= STEPS ? null : scale.toPrice(drag[1])) : max;
  const matches = points.filter(p => (from === null || p >= from) && (to === null || p <= to)).length;

  const bars = useMemo(() => {
    const counts = new Array<number>(BARS).fill(0);
    for (const p of points) counts[Math.min(BARS - 1, Math.floor((scale.toStep(p) / STEPS) * BARS))]++;
    const tallest = Math.max(1, ...counts);
    return counts.map(n => (n ? Math.max(8, (n / tallest) * 100) : 0));
  }, [points, scale]);

  return (
    <div>
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-heading text-lg font-bold text-neutral-950">{priceLabel(from, to)}</span>
        <span className="text-sm text-neutral-600">
          {matches} {matches === 1 ? "product" : "products"}
        </span>
      </p>

      <div className="mt-2 px-2.5">
        <div aria-hidden className="flex h-12 items-end gap-[3px]">
          {bars.map((height, i) => {
            const middle = ((i + 0.5) / BARS) * STEPS;
            return (
              <span
                key={i}
                style={{ height: `${height}%` }}
                className={cn(
                  "flex-1 rounded-t-[3px] transition-colors",
                  middle >= steps[0] && middle <= steps[1] ? "bg-primary/70" : "bg-neutral-200",
                )}
              />
            );
          })}
        </div>
        <Slider.Root
          value={steps}
          min={0}
          max={STEPS}
          step={1}
          minStepsBetweenThumbs={2}
          onValueChange={v => setDrag([v[0], v[1]])}
          onValueCommit={v => {
            setDrag(null);
            onChange(v[0] <= 0 ? null : scale.toPrice(v[0]), v[1] >= STEPS ? null : scale.toPrice(v[1]));
          }}
          className="relative -mt-2.5 flex h-6 touch-none select-none items-center"
        >
          <Slider.Track className="relative h-1 grow rounded-full bg-neutral-200">
            <Slider.Range className="absolute h-full rounded-full bg-primary" />
          </Slider.Track>
          {(["Lowest price", "Highest price"] as const).map((label, i) => (
            <Slider.Thumb
              key={label}
              aria-label={label}
              aria-valuetext={[from, to][i] === null ? "No limit" : formatRs([from, to][i]!)}
              className="block h-6 w-6 cursor-grab rounded-full border-2 border-primary bg-white shadow-md outline-none transition-shadow hover:ring-4 hover:ring-primary/15 focus-visible:ring-4 focus-visible:ring-primary/30 active:cursor-grabbing"
            />
          ))}
        </Slider.Root>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-3">
        <PriceBox key={`from-${from}`} label="From" value={from} placeholder={String(low)} onCommit={v => commit(v, max)} />
        <PriceBox key={`to-${to}`} label="To" value={to} placeholder={String(high)} onCommit={v => commit(min, v)} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {PRICE_PRESETS.map((p, i) => {
          const on = min === p.min && max === p.max;
          return (
            <button
              key={p.label}
              type="button"
              aria-pressed={on}
              disabled={presetCounts[i] === 0 && !on}
              onClick={() => (on ? onChange(null, null) : onChange(p.min, p.max))}
              className={cn(
                "h-9 rounded-full border px-2.5 text-[13px] font-medium transition-colors disabled:opacity-40",
                on
                  ? "border-primary bg-[hsl(24_100%_93%)] font-semibold text-neutral-950"
                  : "border-neutral-300 bg-white text-neutral-800 enabled:hover:border-primary",
              )}
            >
              {p.label} <span className="text-neutral-500">{presetCounts[i]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  function commit(a: number | null, b: number | null) {
    if (a === min && b === max) return;
    if (a !== null && b !== null && a > b) onChange(b, a);
    else onChange(a, b);
  }
}

/** Applies when you press Enter or leave the box. Re-mounted (via `key`) when the price changes elsewhere. */
function PriceBox({
  label,
  value,
  placeholder,
  onCommit,
}: {
  label: string;
  value: number | null;
  placeholder: string;
  onCommit: (value: number | null) => void;
}) {
  const [text, setText] = useState(value === null ? "" : String(value));
  const commit = () => onCommit(text === "" ? null : Number(text));

  return (
    <label className="block text-[13px] font-medium text-neutral-600">
      {label}
      <span className="mt-1 flex h-11 items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
        <span className="text-sm text-neutral-500">Rs</span>
        <input
          inputMode="numeric"
          value={text}
          maxLength={7}
          placeholder={placeholder}
          onChange={e => setText(e.target.value.replace(/\D/g, ""))}
          onBlur={commit}
          onKeyDown={e => e.key === "Enter" && commit()}
          className="w-full min-w-0 bg-transparent text-base text-neutral-950 outline-none placeholder:text-neutral-400"
        />
      </span>
    </label>
  );
}
