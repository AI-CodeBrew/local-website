"use client";

import { useEffect, useRef } from "react";
import type { Product } from "@/data/mockData";
import { track } from "@/lib/analytics";
import { isInStock } from "@/lib/catalog";

/** Counts a product page view, once for each product opened. */
export function useTrackProductView(product: Product | undefined) {
  const counted = useRef<string | null>(null);

  useEffect(() => {
    if (!product || counted.current === product.id) return;
    counted.current = product.id;
    track("product_viewed", {
      product_id: product.id,
      product_name: product.name,
      category: product.category,
      price: product.pricePerPc,
      in_stock: isInStock(product),
    });
  }, [product]);
}
