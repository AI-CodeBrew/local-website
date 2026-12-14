"use client";

import { useState, type ChangeEvent, type FocusEvent, type KeyboardEvent } from "react";
import { toast } from "sonner";

/** Lowest quantity a member can order of any product. */
export const MIN_ORDER_QTY = 30;
/** Upper limit, to catch typos like 300000. */
export const MAX_ORDER_QTY = 99999;

/** The minimum for a product: its own MOQ, but never below MIN_ORDER_QTY. */
export const minOrderQty = (moq?: number) => Math.max(MIN_ORDER_QTY, moq || 0);

const SIZES = {
  sm: { button: "w-6 h-6 rounded text-xs", input: "w-12 h-6 rounded text-xs" },
  md: { button: "w-8 h-8 rounded-lg text-sm", input: "w-14 h-8 rounded-lg text-sm" },
} as const;

type Props = {
  value: number;
  onChange: (qty: number) => void;
  /** Minimum allowed quantity (use minOrderQty(product.moq)). */
  min: number;
  size?: keyof typeof SIZES;
  /** Text after the number, e.g. "pcs". */
  suffix?: string;
  /**
   * true: send valid numbers to onChange while the member types (prices update live).
   * false: only when they leave the box or press Enter (use where each change hits the API).
   */
  live?: boolean;
  /** One bordered control, − [ 50 pcs ] +, that fills its row (for narrow product cards). */
  joined?: boolean;
  className?: string;
};

/**
 * − [ 50 ] + quantity selector. The number can be typed directly; anything
 * below `min` snaps up to `min` (with a toast) when the member leaves the box.
 */
export function QtyInput({ value, onChange, min, size = "md", suffix, live = true, joined = false, className = "" }: Props) {
  // null = not editing (show `value`); string = what the member is typing.
  const [draft, setDraft] = useState<string | null>(null);
  const s = SIZES[size];

  const shown = draft ?? String(value);
  const typed = parseInt(shown, 10);
  // Only flag "too low" once they've typed as many digits as the minimum has,
  // so typing "5" on the way to "50" doesn't flash red.
  const tooLow = draft !== null && draft.length >= String(min).length && typed < min;

  const commit = () => {
    if (draft === null) return;
    setDraft(null);
    const n = parseInt(draft, 10);
    if (Number.isNaN(n)) return; // left empty: keep the previous quantity
    if (n < min) {
      toast.error(`Minimum order is ${min} pcs`);
      onChange(min);
    } else if (n > MAX_ORDER_QTY) {
      toast.error(`Maximum is ${MAX_ORDER_QTY.toLocaleString()} pcs per order`);
      onChange(MAX_ORDER_QTY);
    } else if (n !== value) {
      onChange(n);
    }
  };

  const handleType = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 5);
    setDraft(digits);
    const n = parseInt(digits, 10);
    if (live && n >= min && n <= MAX_ORDER_QTY && n !== value) onChange(n);
  };

  const step = (delta: number) => onChange(Math.min(MAX_ORDER_QTY, Math.max(min, value + delta)));

  const inputProps = {
    type: "text",
    inputMode: "numeric",
    pattern: "[0-9]*",
    autoComplete: "off",
    "aria-label": "Quantity",
    "aria-invalid": tooLow,
    title: `Minimum ${min} pcs`,
    value: shown,
    onFocus: (e: FocusEvent<HTMLInputElement>) => {
      setDraft(String(value));
      e.target.select();
    },
    onChange: (e: ChangeEvent<HTMLInputElement>) => handleType(e.target.value),
    onBlur: commit,
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") e.currentTarget.blur();
    },
  } as const;

  if (joined) {
    const joinedButton =
      "grid w-9 shrink-0 place-items-center text-base text-foreground transition-colors hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent";
    return (
      <div
        className={`flex h-9 items-stretch overflow-hidden rounded-lg border bg-background transition-colors focus-within:ring-2 ${
          tooLow ? "border-danger focus-within:ring-danger/30" : "border-border focus-within:border-primary focus-within:ring-primary/30"
        } ${className}`}
      >
        <button type="button" onClick={() => step(-1)} disabled={value <= min} className={joinedButton} aria-label="Decrease quantity">
          −
        </button>
        <label className="flex min-w-0 flex-1 cursor-text items-center justify-center gap-1 border-x border-border">
          <input
            {...inputProps}
            className={`w-full min-w-0 max-w-[3.5rem] bg-transparent text-right font-mono text-sm font-semibold tabular-nums outline-none ${
              tooLow ? "text-danger" : ""
            }`}
          />
          {suffix && <span className="shrink-0 text-xs text-muted-foreground">{suffix}</span>}
        </label>
        <button type="button" onClick={() => step(1)} disabled={value >= MAX_ORDER_QTY} className={joinedButton} aria-label="Increase quantity">
          +
        </button>
      </div>
    );
  }

  const buttonClass = `${s.button} border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors disabled:opacity-40 disabled:hover:bg-transparent shrink-0`;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button type="button" onClick={() => step(-1)} disabled={value <= min} className={buttonClass} aria-label="Decrease quantity">
        −
      </button>
      <label className="flex items-center justify-center gap-1">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          aria-label="Quantity"
          aria-invalid={tooLow}
          title={`Minimum ${min} pcs`}
          value={shown}
          onFocus={e => {
            setDraft(String(value));
            e.target.select();
          }}
          onChange={e => handleType(e.target.value)}
          onBlur={commit}
          onKeyDown={e => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          className={`${s.input} border bg-background text-center font-mono font-semibold tabular-nums outline-none transition-colors focus:ring-2 ${
            tooLow ? "border-danger focus:ring-danger/30 text-danger" : "border-border focus:border-primary focus:ring-primary/30"
          }`}
        />
        {suffix && <span className={`${size === "sm" ? "text-xs" : "text-sm"} text-muted-foreground`}>{suffix}</span>}
      </label>
      <button type="button" onClick={() => step(1)} disabled={value >= MAX_ORDER_QTY} className={buttonClass} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}
