"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { ProductMedia } from "@/components/ProductMedia";
import { catalogHref, formatRs } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export interface CategoryPanel {
  name: string;
  count: number;
  /** Lowest price per piece in the category, if known. */
  fromPrice: number | null;
  image: string | null;
}

// More than this and the closed panels get too narrow for their names.
const MAX_PANELS = 6;

const LIST = "flex flex-col gap-2.5 lg:h-[440px] lg:flex-row lg:gap-3";
const PANEL =
  "relative min-w-0 overflow-hidden rounded-2xl transition-[height,flex-grow] duration-500 ease-out motion-reduce:transition-none lg:h-full lg:basis-0";
const OPEN = "h-[300px] lg:grow-[4]";
const CLOSED = "h-[84px] lg:grow";

/**
 * Category photos side by side: one panel is open and the rest are narrow. Pointing at another
 * opens it and narrows the one before. On phones the panels are stacked: the first tap opens
 * a panel, the next one goes to its products.
 */
export function CategoryPanels({ categories }: { categories: CategoryPanel[] | null }) {
  const [open, setOpen] = useState(0);

  if (!categories) {
    return (
      <div className={LIST} aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={cn(PANEL, "animate-pulse bg-neutral-200/70", i === 0 ? OPEN : CLOSED)} />
        ))}
      </div>
    );
  }

  const panels = categories.slice(0, MAX_PANELS);
  const openIndex = Math.min(open, panels.length - 1);

  return (
    <ul className={LIST}>
      {panels.map((c, i) => {
        const isOpen = i === openIndex;

        const onClick = (e: MouseEvent) => {
          // A mouse has already opened the panel by now, so this is the first tap on a touch
          // screen. Keyboard presses (detail 0) and "open in new tab" clicks go straight through.
          if (isOpen || e.detail === 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          setOpen(i);
        };

        return (
          <li key={c.name} className={cn(PANEL, "bg-neutral-800", isOpen ? OPEN : CLOSED)}>
            <Link
              href={catalogHref({ category: c.name })}
              onPointerEnter={e => e.pointerType === "mouse" && setOpen(i)}
              onFocus={e => e.currentTarget.matches(":focus-visible") && setOpen(i)}
              onClick={onClick}
              className="group absolute inset-0 isolate block rounded-2xl text-white focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary"
            >
              {c.image && (
                <ProductMedia
                  src={c.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 -z-10 h-full w-full object-cover"
                />
              )}
              {/* Dark at the bottom so the white text reads on any photo; closed panels are darker all over. */}
              <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/50 via-40% to-transparent to-75%" />
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 -z-10 bg-black/40 transition-opacity duration-500 motion-reduce:transition-none",
                  isOpen && "opacity-0",
                )}
              />

              <span className="absolute inset-x-0 bottom-0 block p-4 xl:p-5">
                <span
                  className={cn(
                    "block truncate font-heading font-bold leading-tight transition-[font-size] duration-500 motion-reduce:transition-none",
                    isOpen ? "text-[28px] lg:text-[34px]" : "text-lg lg:text-[15px] xl:text-lg",
                  )}
                >
                  {c.name}
                </span>
                <span className="mt-0.5 block truncate text-[13px] text-white/85 sm:text-sm">
                  {c.count.toLocaleString("en-US")} {c.count === 1 ? "product" : "products"}
                </span>

                {/* The rest of the content, only while the panel is open. */}
                <span
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-500 motion-reduce:transition-none",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <span className="block overflow-hidden">
                    <span className="flex items-center gap-4 whitespace-nowrap pt-4">
                      <span className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors group-hover:bg-accent-hover">
                        See products
                        <ArrowUpRight className="h-4 w-4" aria-hidden />
                      </span>
                      {c.fromPrice !== null && (
                        <span className="text-sm text-white/90">
                          From <span className="font-bold text-white">{formatRs(c.fromPrice)}</span> a piece
                        </span>
                      )}
                    </span>
                  </span>
                </span>
              </span>

              <ChevronDown
                aria-hidden
                className={cn("absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/80 lg:hidden", isOpen && "hidden")}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
