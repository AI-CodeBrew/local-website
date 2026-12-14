import { useEffect, useId } from "react";
import { ArrowRight, ShoppingBag, Trash2, X } from "lucide-react";
import Link from "next/link";

import { ProductMedia } from "@/components/ProductMedia";
import { QtyInput, minOrderQty } from "@/components/QtyInput";
import { useCart } from "@/contexts/CartContext";

const rupees = (n: number) => `Rs ${Math.round(n).toLocaleString()}`;

export function CartSidebar() {
  const { items, isOpen, closeCart, removeItem, updateQty, total, itemCount } = useCart();
  const titleId = useId();
  const hasMoqIssue = items.some(i => i.qty < minOrderQty(i.moq));

  // Esc closes the cart.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-[2px] animate-in fade-in duration-200" onClick={closeCart} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-card shadow-2xl animate-in slide-in-from-right duration-300"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="font-heading text-lg font-bold leading-tight">
              Your cart
            </h2>
            {items.length > 0 && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {items.length} {items.length === 1 ? "product" : "products"} · {itemCount.toLocaleString()} pcs
              </p>
            )}
          </div>
          <button
            onClick={closeCart}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-primary/10 text-primary">
              <ShoppingBag size={28} />
            </span>
            <p className="mt-4 font-heading text-base font-bold">Your cart is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">Add products from the catalogue, from {minOrderQty()} pieces each.</p>
            <Link
              href="/catalogue"
              onClick={closeCart}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-accent-hover"
            >
              Browse the catalogue
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <ul className="flex-1 divide-y divide-border overflow-y-auto px-5">
            {items.map(item => {
              const min = minOrderQty(item.moq);
              const belowMin = item.qty < min;
              return (
                <li key={item.productId} className="flex gap-3.5 py-4">
                  <ProductMedia
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-lg border border-border bg-muted object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start gap-2">
                      <p className="line-clamp-2 flex-1 text-sm font-medium leading-snug">{item.name}</p>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="-mr-1.5 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger"
                        aria-label={`Remove ${item.name}`}
                        title="Remove"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{rupees(item.pricePerPc)} / pc</p>
                    <div className="mt-2.5 flex items-center justify-between gap-3">
                      <QtyInput
                        value={item.qty}
                        onChange={q => updateQty(item.productId, q)}
                        min={min}
                        suffix="pcs"
                        live={false}
                        joined
                        className="w-[132px]"
                      />
                      <p className="font-heading text-sm font-bold tabular-nums">{rupees(item.pricePerPc * item.qty)}</p>
                    </div>
                    {belowMin && <p className="mt-1.5 text-xs text-danger">Minimum order is {min} pcs</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Summary */}
        {items.length > 0 && (
          <div className="space-y-3 border-t border-border bg-muted/40 px-5 pb-5 pt-4">
            {hasMoqIssue && (
              <div className="rounded-lg bg-danger/10 p-3 text-sm text-danger">
                Some products are below the {minOrderQty()}-piece minimum.
              </div>
            )}
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Subtotal</span>
              <span className="font-heading text-xl font-bold tabular-nums">{rupees(total)}</span>
            </div>
            <p className="text-xs text-muted-foreground">Delivery and any promo code are added at checkout.</p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-heading font-semibold text-primary-foreground shadow-sm shadow-primary/30 transition-colors hover:bg-accent-hover"
            >
              Proceed to checkout
              <ArrowRight size={18} />
            </Link>
            <button
              onClick={closeCart}
              className="w-full text-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Continue shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
