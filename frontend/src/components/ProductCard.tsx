import { Heart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/data/mockData";
import { ProductMedia } from "@/components/ProductMedia";
import { QtyInput, minOrderQty } from "@/components/QtyInput";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";

interface Props {
  product: Product;
  deliveryPrice?: number | null;
}

export function ProductCard({ product, deliveryPrice }: Props) {
  const [qty, setQty] = useState(minOrderQty(product.moq));
  const { isFavorite, toggleFavorite } = useFavorites();
  const wishlisted = isFavorite(product.id);
  const { items, addItem, updateQty, closeCart } = useCart();
  const router = useRouter();
  const isSoldOut = product.status === "sold_out";

  const badge = isSoldOut
    ? { label: "SOLD OUT", className: "bg-muted-foreground text-primary-foreground" }
    : product.tags.includes("new")
    ? { label: "NEW", className: "bg-success text-primary-foreground" }
    : product.tags.includes("hot")
    ? { label: "HOT", className: "bg-primary text-primary-foreground" }
    : product.tags.includes("low_stock")
    ? { label: "LOW STOCK", className: "bg-danger text-primary-foreground" }
    : null;

  const handleAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      pricePerPc: product.pricePerPc,
      qty,
      image: product.images[0],
      moq: product.moq,
    });
  };

  // Puts exactly the chosen quantity of this product in the cart and goes
  // straight to checkout (if it's already in the cart, its quantity is set to
  // the chosen one rather than added to, so tapping twice doesn't double it).
  const handleBuyNow = () => {
    if (items.some(i => i.productId === product.id)) {
      updateQty(product.id, qty);
    } else {
      handleAdd();
    }
    closeCart();
    router.push("/checkout");
  };

  return (
    <div className="bg-card rounded-card border border-border overflow-hidden group hover:border-primary/50 transition-all shadow-card flex flex-col justify-between">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative">
          <ProductMedia
            src={product.images[0]}
            alt={product.name}
            className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {badge && (
            <span
              className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded font-heading sm:top-3 sm:left-3 ${badge.className}`}
            >
              {badge.label}
            </span>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              toggleFavorite(product.id);
            }}
            aria-label={wishlisted ? "Remove from favourites" : "Add to favourites"}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-card/80 backdrop-blur-sm border border-border flex items-center justify-center text-foreground hover:text-danger transition-colors sm:top-3 sm:right-3 sm:w-8 sm:h-8"
          >
            <Heart size={15} fill={wishlisted ? "currentColor" : "none"} className={wishlisted ? "text-danger" : ""} />
          </button>
        </div>

        <div className="px-3 pt-3 sm:px-4 sm:pt-4">
          <h3 className="font-heading font-semibold text-sm leading-snug line-clamp-2 hover:text-primary transition-colors sm:text-base">
            {product.name}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
            <span className="font-heading font-bold text-base text-primary sm:text-lg">Rs. {product.pricePerPc}</span>
            <span className="text-xs text-muted-foreground">/ pc</span>
            {deliveryPrice != null && (
              <span className="text-xs text-muted-foreground">
                (+Rs. {deliveryPrice.toLocaleString("en-PK")} del)
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">MOQ: {product.moq} pcs</p>
        </div>
      </Link>

      <div className="p-3 space-y-2 sm:p-4 sm:pt-3">
        {!isSoldOut ? (
          <>
            <QtyInput value={qty} onChange={setQty} min={minOrderQty(product.moq)} suffix="pcs" joined />
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={handleAdd}
                className="flex-1 h-9 whitespace-nowrap rounded-lg bg-primary px-1 text-primary-foreground text-xs font-semibold hover:bg-accent-hover transition-colors active:scale-[0.97] sm:text-sm"
              >
                Add to cart
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 h-9 whitespace-nowrap rounded-lg border border-primary px-1 text-primary hover:bg-primary/10 text-xs font-semibold transition-colors active:scale-[0.97] sm:text-sm"
              >
                Buy now
              </button>
            </div>
          </>
        ) : (
          <button className="w-full h-9 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">
            Notify me when back
          </button>
        )}
      </div>
    </div>
  );
}
