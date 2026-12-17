"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { MIN_ORDER_QTY } from "@/lib/order";
import { timing, useOnScreen } from "@/lib/useOnScreen";
import { cn } from "@/lib/utils";

const NEED = [
  "Your email and WhatsApp number",
  "Your shop or business name",
  "A delivery address in Pakistan",
  `An order of ${MIN_ORDER_QTY} pieces or more`,
];

const NO_NEED = ["Import licence", "Import agent", "Documents to sign up", "Orders of 500 pieces"];

/** What a new customer needs (ticked off one by one) and doesn't need (crossed out). */
export function StartChecklist() {
  const { ref, seen } = useOnScreen<HTMLDivElement>(0.4);

  return (
    <div ref={ref}>
      <ul className="space-y-3.5">
        {NEED.map((item, i) => (
          <li key={item} className="flex items-center gap-4 font-heading text-lg font-bold text-neutral-950 md:text-xl">
            <span className="relative h-9 w-9 shrink-0 rounded-full border-2 border-orange-200 bg-white">
              <span
                className={cn(
                  "absolute -inset-0.5 grid place-items-center rounded-full bg-green-600 text-white",
                  seen ? "tour-pop" : "opacity-0",
                )}
                style={timing(0.3 + i * 0.35)}
              >
                <Check className="h-5 w-5" strokeWidth={3} aria-hidden />
              </span>
            </span>
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-7 border-t border-orange-200 pt-6">
        <h3 className="text-lg font-bold text-neutral-700">You don&apos;t need</h3>
        <ul className="mt-3 flex flex-wrap gap-2.5">
          {NO_NEED.map((item, i) => (
            <li
              key={item}
              className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-[15px] font-semibold text-neutral-500"
            >
              <span className="relative">
                {item}
                <span
                  aria-hidden
                  className={cn(
                    "absolute -inset-x-1 top-1/2 h-[2px] rounded-full bg-primary",
                    seen ? "tour-fill-x" : "opacity-0",
                  )}
                  style={timing(1.9 + i * 0.3, 0.35)}
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** A message that arrives over the photo once the checklist has been ticked off. */
export function AccountReady() {
  const { ref, seen } = useOnScreen<HTMLDivElement>(0.6);

  return (
    <div ref={ref} aria-hidden className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6">
      <div
        className={cn(
          "flex items-center gap-3.5 rounded-2xl bg-white py-3 pl-3.5 pr-6 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)]",
          seen ? "tour-pop" : "opacity-0",
        )}
        style={timing(1.7)}
      >
        <Image src="/logo-mark.png" alt="" width={36} height={36} className="h-9 w-9" />
        <div>
          <p className="font-heading font-bold leading-snug text-neutral-950">Your account is ready</p>
          <p className="text-sm text-neutral-600">You can place your first order.</p>
        </div>
      </div>
    </div>
  );
}
