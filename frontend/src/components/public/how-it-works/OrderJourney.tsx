"use client";

import { ClipboardCheck, PackageCheck, ReceiptText, Store, Truck, type LucideIcon } from "lucide-react";
import { timing, useOnScreen } from "@/lib/useOnScreen";
import { cn } from "@/lib/utils";

const STOPS: { icon: LucideIcon; when: string; title: string; text: string }[] = [
  { icon: ReceiptText, when: "Right away", title: "Order received", text: "You can see it in your account." },
  { icon: ClipboardCheck, when: "2 hours", title: "Payment confirmed", text: "Our team checks your receipt." },
  { icon: PackageCheck, when: "48 hours", title: "Order dispatched", text: "Tracking comes on WhatsApp." },
  { icon: Store, when: "2–5 days", title: "Delivered", text: "To your shop or home." },
];

/** Seconds the truck takes between two stops. */
const LEG = 1.1;

/** What happens after an order, as stops on a road that a truck drives along once it's on the screen. */
export function OrderJourney() {
  const { ref, seen } = useOnScreen<HTMLDivElement>(0.35);

  return (
    <div
      ref={ref}
      className="relative rounded-3xl border-[1.5px] border-primary/60 bg-white px-5 py-7 shadow-[0_20px_45px_-20px_hsl(24_60%_25%/0.45)] lg:px-4 lg:pb-9 lg:pt-12"
    >
      {seen && (
        // From the middle of the first column to the middle of the last, stopping just before the shop.
        <div aria-hidden className="absolute inset-x-4 top-12 z-10 hidden h-14 lg:block">
          <div className="absolute inset-y-0 left-[12.5%] right-[calc(12.5%+60px)]">
            <span
              className="order-truck absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-neutral-950 text-white shadow-lg"
              style={timing(0.3, LEG * 3)}
            >
              <Truck className="h-5 w-5" />
            </span>
          </div>
        </div>
      )}

      <ol className="grid lg:grid-cols-4">
        {STOPS.map(({ icon: Icon, when, title, text }, i) => (
          <li key={title} className="relative flex gap-5 pb-7 last:pb-0 lg:block lg:px-4 lg:pb-0 lg:text-center">
            {i < STOPS.length - 1 && (
              <span
                aria-hidden
                className="absolute bottom-0 left-[27px] top-14 w-1 overflow-hidden bg-orange-100 lg:bottom-auto lg:left-1/2 lg:top-[26px] lg:h-1 lg:w-full"
              >
                {seen && (
                  <>
                    <span className="tour-fill-y block h-full bg-primary lg:hidden" style={timing(0.3 + i * 0.5, 0.5)} />
                    <span className="order-road hidden h-full bg-primary lg:block" style={timing(0.3 + i * LEG, LEG)} />
                  </>
                )}
              </span>
            )}
            <span
              className={cn(
                "relative grid h-14 w-14 shrink-0 place-items-center rounded-full border-[3px] border-primary bg-white text-primary lg:mx-auto",
                seen ? "tour-pop" : "opacity-0",
              )}
              style={timing(0.2 + i * 0.9)}
            >
              <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden />
            </span>
            <div className={cn("min-w-0 lg:mt-6", seen ? "tour-in" : "opacity-0")} style={timing(0.35 + i * 0.9)}>
              <p className="font-heading text-2xl font-bold leading-none tracking-tight text-primary lg:text-[34px]">{when}</p>
              <h3 className="mt-2 font-heading text-lg font-bold text-neutral-950 lg:mt-3 lg:text-xl">{title}</h3>
              <p className="mt-0.5 text-neutral-600">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
