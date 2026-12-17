"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { ProductMedia } from "@/components/ProductMedia";
import { catalogHref, formatRs } from "@/lib/catalog";
import { fetchLatestProducts } from "@/lib/productSearch";

const FETCHED = 24;
const SHOWN = 6;

/** The newest products on the site, as proof of what the sourcing team has brought in. */
export function LatestArrivals() {
  // The same list, under the same key, as the home page's product strip, so it's fetched once for both.
  const { data, isError } = useQuery({
    queryKey: ["latest-products", FETCHED],
    queryFn: () => fetchLatestProducts(FETCHED),
    staleTime: 60_000,
  });

  const items = (data ?? []).filter(p => p.image).slice(0, SHOWN);
  if (isError || (data && items.length === 0)) return null;

  return (
    <section className="border-b border-neutral-200 bg-white">
      <div className="mx-auto max-w-[1400px] px-6 py-14 md:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-5 md:mb-10">
          <div>
            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl">
              Our newest arrivals
            </h2>
            <p className="mt-2 text-neutral-600">Products our team has sourced and added to the website.</p>
          </div>
          <Link
            href={catalogHref({ sort: "newest" })}
            className="group inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-900 transition-colors hover:border-primary hover:text-primary"
          >
            View all products
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-6 lg:gap-x-5">
          {!data
            ? Array.from({ length: SHOWN }).map((_, i) => (
                <li key={i} aria-hidden>
                  <div className="aspect-square animate-pulse rounded-2xl bg-neutral-100" />
                  <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-neutral-100" />
                  <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-neutral-100" />
                </li>
              ))
            : items.map(p => (
                <li key={p.id} className="min-w-0">
                  <Link href={`/products/${p.slug}`} title={p.name} className="group block rounded-2xl outline-offset-4">
                    <div className="aspect-square overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
                      <ProductMedia
                        src={p.image!}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-3 truncate text-sm text-neutral-700 transition-colors group-hover:text-neutral-950">
                      {p.name}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-neutral-950">
                      {formatRs(p.pricePerPc)}
                      <span className="font-normal text-neutral-500"> / piece</span>
                    </p>
                  </Link>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}
