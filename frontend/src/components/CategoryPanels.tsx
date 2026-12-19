"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { catalogHref } from "@/lib/catalog";

export interface CategoryPanel {
  name: string;
  image: string | null;
}

/**
 * Category cards in a centred grid. Every category is shown, including ones
 * that do not have a product yet. A leftover card on the last row stays centred.
 */
export function CategoryPanels({ categories }: { categories: CategoryPanel[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-3 sm:gap-4">
      {categories.map(c => (
        <li key={c.name} className="w-[calc(50%-6px)] sm:w-[calc(33.333%-11px)] lg:w-[calc(25%-12px)]">
          <Link
            href={catalogHref({ category: c.name })}
            className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-800 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary"
          >
            {c.image && (
              <img
                src={c.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            )}
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
            <span className="absolute inset-x-2 bottom-3 flex flex-col items-center gap-2 text-center sm:bottom-4">
              <span className="font-heading text-sm font-bold leading-tight text-white sm:text-base">{c.name}</span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral-800">
                Explore
                <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
