import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Heart, Truck, MessageCircle, Shield, ChevronDown, ChevronUp, Sparkles, Lock } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useAuth } from "@/contexts/AuthContext";
import { ProductCard } from "@/components/ProductCard";
import { ProductMedia } from "@/components/ProductMedia";
import { QtyInput, MAX_ORDER_QTY, minOrderQty } from "@/components/QtyInput";
import { MagnifierImage, ImageLightbox } from "@/components/ProductImageZoom";
import { isLikelyVideoUrl } from "@/lib/mediaUrl";
import { CartSidebar } from "@/components/CartSidebar";
import { SellerAiModal } from "@/components/SellerAiModal";
import { SubscriptionModal } from "@/components/SubscriptionModal";
import { checkSubscriptionStatus } from "@/lib/api/subscriptionApi";
import { useMergedCatalog } from "@/hooks/useMergedCatalog";
import { useTrackProductView } from "@/hooks/useTrackProductView";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : undefined;
  const { merged, isLoading } = useMergedCatalog();
  const product = useMemo(() => merged.find(p => p.slug === slug), [merged, slug]);
  useTrackProductView(product);
  const { items, addItem, updateQty, closeCart } = useCart();
  const router = useRouter();
  const { isFavorite, toggleFavorite } = useFavorites();
  const wishlisted = isFavorite(product?.id ?? "");
  const { member, isSubscribed } = useAuth();
  const [qty, setQty] = useState(minOrderQty());
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [mainImage, setMainImage] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [descExpanded, setDescExpanded] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [subStatus, setSubStatus] = useState<"pending" | "active" | "rejected" | "expired" | "none">("none");
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [zoomKey, setZoomKey] = useState(0);

  useEffect(() => {
    if (!product) return;
    // A quantity chosen on the public product page arrives as ?qty= (see lib/catalog orderHref).
    const fromLink = Number(new URLSearchParams(window.location.search).get("qty"));
    setQty(Math.max(minOrderQty(product.moq), Number.isInteger(fromLink) ? Math.min(fromLink, MAX_ORDER_QTY) : 0));
    setSelectedVariants({});
    setMainImage(0);
  }, [product?.id, product?.slug]);

  if (isLoading && !product) {
    return <div className="p-8 text-center text-muted-foreground">Loading product…</div>;
  }
  if (!product) {
    return <div className="p-8 text-center">Product not found</div>;
  }

  const isSoldOut = product.status === "sold_out";
  const totalPrice = Math.round(product.pricePerPc * qty);
  const savings = Math.round((product.marketRate - product.pricePerPc));
  const savingsPercent = Math.round((savings / product.marketRate) * 100);
  const related = merged.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  // Full-screen zoom viewer: photos only (videos keep their own player).
  const mainSrc = product.images[mainImage];
  const mainIsVideo = !!mainSrc && isLikelyVideoUrl(mainSrc);
  const zoomImages = product.images.filter(u => !isLikelyVideoUrl(u));
  const openZoom = () => {
    setZoomIndex(Math.max(0, zoomImages.indexOf(mainSrc)));
    setZoomKey(k => k + 1); // fresh viewer each time, so it opens un-zoomed
    setZoomOpen(true);
  };
  const handleZoomIndexChange = (i: number) => {
    setZoomIndex(i);
    const pageIndex = product.images.indexOf(zoomImages[i]);
    if (pageIndex >= 0) setMainImage(pageIndex); // page shows the last photo viewed
  };

  const handleAdd = () => {
    addItem({
      productId: product.id, name: product.name, pricePerPc: product.pricePerPc,
      qty, image: product.images[0], moq: product.moq,
    });
  };

  // Same as the product card's Buy now: put exactly the chosen quantity in the
  // cart (set, not added to, if it's already there) and go straight to checkout.
  const handleBuyNow = () => {
    if (items.some(i => i.productId === product.id)) {
      updateQty(product.id, qty);
    } else {
      handleAdd();
    }
    closeCart();
    router.push("/checkout");
  };

  const handleAiClick = async () => {
    const email = member?.email || "";
    if (!email) {
      setSubModalOpen(true);
      return;
    }

    const sub = await checkSubscriptionStatus(email);
    setSubStatus(sub.status);

    if (sub.isSubscribed) {
      setAiModalOpen(true);
    } else {
      setSubModalOpen(true);
    }
  };

  const badge = isSoldOut ? { label: "SOLD OUT", cls: "bg-muted-foreground" }
    : product.tags.includes("hot") ? { label: "HOT", cls: "bg-primary" }
    : product.tags.includes("new") ? { label: "NEW", cls: "bg-success" }
    : product.tags.includes("low_stock") ? { label: "LOW STOCK", cls: "bg-danger" }
    : null;

  const accordionSections = [
    { key: "specs", title: "Specifications", content: product.specs.map(s => `${s.label}: ${s.value}`).join("\n") },
    { key: "shipping", title: "Shipping & returns", content: "All orders dispatched within 48 hours. Free tracking via WhatsApp. Returns accepted within 7 days if product is damaged or defective. Contact WhatsApp support for return requests." },
    { key: "faq", title: "FAQ", content: "MOQ: 30 pieces per SKU\nPayment: Bank transfer, EasyPaisa/JazzCash, COD (select cities)\nDelivery: 48-hour dispatch, 2-5 day delivery depending on city\nTracking: Automatic WhatsApp updates" },
  ];

  return (
    <div className="p-4 pb-24 md:p-8 animate-fade-in-up">
      <p className="text-xs text-muted-foreground mb-4">
        <Link href="/dashboard" className="hover:text-primary">Home</Link> › <Link href="/catalogue" className="hover:text-primary">Catalogue</Link> › {product.category} › {product.name}
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className={`relative aspect-square bg-muted rounded-card overflow-hidden ${isSoldOut ? "grayscale" : ""}`}>
            {mainSrc && !mainIsVideo ? (
              <MagnifierImage src={mainSrc} alt={product.name} onOpen={openZoom} />
            ) : (
              <ProductMedia
                src={mainSrc}
                alt={product.name}
                videoControls
                className="w-full h-full object-cover"
              />
            )}
            {badge && <span className={`pointer-events-none absolute top-3 left-3 px-3 py-1 rounded-pill text-xs font-bold text-primary-foreground ${badge.cls}`}>{badge.label}</span>}
          </div>
          <div className="flex gap-2 mt-3">
            {product.images.slice(0, 4).map((img, i) => (
              <button key={i} onClick={() => setMainImage(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${mainImage === i ? "border-primary" : "border-transparent"}`}>
                <ProductMedia src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Order panel */}
        <div className="space-y-6">
          <div>
            <h1 className="font-heading font-bold text-2xl md:text-[28px] leading-tight">{product.name}</h1>
            <div className="flex flex-col items-start gap-2 mt-2">
              {product.sku && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-primary/30 bg-primary/10">
                  <span className="text-foreground font-bold text-xs">SKU</span>
                  <span className="font-mono tracking-wide text-foreground/90 text-xs">{product.sku}</span>
                </div>
              )}
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2 h-2 rounded-full bg-primary" /> Direct import · No middlemen
              </span>
            </div>

            {product.description && (
              <div className="bg-primary/5 border border-primary/20 rounded-card p-3 mt-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-heading font-bold text-sm truncate">Product Description</p>
                  <button
                    onClick={() => setDescExpanded(v => !v)}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-pill bg-primary text-primary-foreground text-xs font-bold hover:bg-accent-hover transition-colors"
                  >
                    {descExpanded ? "Close" : "View description"}
                    {descExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
                {descExpanded && (
                  <div className="mt-2 pt-2 border-t border-primary/20 animate-fade-in-up">
                    <p className="font-heading font-semibold text-xs mb-1">Full Description</p>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{product.description}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pricing block */}
          <div className="bg-card border-l-[3px] border-primary rounded-card p-5 border border-border">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-heading font-bold text-[28px] text-primary leading-tight">Rs {product.pricePerPc.toLocaleString()} <span className="text-sm font-body text-muted-foreground">/ pc</span></p>
                <p className="text-sm text-muted-foreground line-through mt-1">Market rate: ~Rs {product.marketRate.toLocaleString()} / pc</p>
                <p className="text-sm text-muted-foreground mt-2">Minimum order: {product.moq} pcs</p>
              </div>
              {!isSoldOut && (
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-pill bg-success/10 text-success text-xs font-medium whitespace-nowrap">
                    You save Rs {savings} / pc ({savingsPercent}%)
                  </span>
                  <QtyInput value={qty} onChange={setQty} min={minOrderQty(product.moq)} />
                </div>
              )}
            </div>
            <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total ({qty} pcs)</span>
              <span className="font-heading font-bold text-xl">Rs {totalPrice.toLocaleString()}</span>
            </div>
          </div>

          {/* Variants */}
          {product.variants.map(v => (
            <div key={v.type}>
              <label className="text-sm font-medium block mb-2">{v.type}</label>
              <div className="flex flex-wrap gap-2">
                {v.options.map(opt => (
                  <button
                    key={opt}
                    onClick={() => setSelectedVariants(prev => ({ ...prev, [v.type]: opt }))}
                    className={`h-9 px-4 rounded-pill text-sm border transition-colors ${
                      selectedVariants[v.type] === opt ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"
                    }`}
                  >{opt}</button>
                ))}
              </div>
            </div>
          ))}

          {/* Qty + CTA */}
          {!isSoldOut ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={handleAdd} className="h-[52px] rounded-lg bg-primary text-primary-foreground font-heading font-semibold text-base md:text-lg hover:bg-accent-hover transition-all active:scale-[0.97]">
                  Add to cart
                </button>
                <button onClick={handleBuyNow} className="h-[52px] rounded-lg border-2 border-primary text-primary font-heading font-semibold text-base md:text-lg hover:bg-primary/10 transition-all active:scale-[0.97]">
                  Buy now
                </button>
              </div>
              <button
                onClick={handleAiClick}
                className="w-full h-11 rounded-lg border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 text-sm font-semibold transition-all active:scale-[0.97] inline-flex items-center justify-center gap-2"
                title="Generate AI Product Listing"
              >
                <Sparkles size={16} />
                AI Listing
                {!isSubscribed && <Lock size={13} className="text-amber-500" />}
              </button>
              <button onClick={() => toggleFavorite(product.id)} className="w-full h-11 rounded-lg border border-border flex items-center justify-center gap-2 text-sm hover:bg-muted transition-colors">
                <Heart size={16} className={wishlisted ? "fill-primary text-primary" : ""} /> {wishlisted ? "Saved to favourites" : "Save to favourites"}
              </button>
            </div>
          ) : (
            <button className="w-full h-[52px] rounded-lg border border-border text-muted-foreground font-medium">Notify me when back</button>
          )}

          {/* Delivery strip */}
          <div className="grid grid-cols-3 gap-3 py-4 border-y border-border">
            {[
              { icon: Truck, lines: ["48hr", "dispatch"] },
              { icon: MessageCircle, lines: ["Live WA", "tracking"] },
              { icon: Shield, lines: ["Secure", "payment"] },
            ].map((d, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <d.icon size={16} className="text-primary flex-shrink-0" />
                <div>{d.lines.map(l => <p key={l}>{l}</p>)}</div>
              </div>
            ))}
          </div>

          {/* Accordion */}
          {accordionSections.map(s => (
            <div key={s.key} className="border-b border-border">
              <button onClick={() => setOpenAccordion(openAccordion === s.key ? null : s.key)} className="w-full flex items-center justify-between py-3 text-sm font-medium">
                {s.title}
                {openAccordion === s.key ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openAccordion === s.key && (
                <div className="pb-3 text-sm text-muted-foreground whitespace-pre-line animate-fade-in-up">{s.content}</div>
              )}
            </div>
          ))}

          {/* Seller tips — dropdown, matching the FAQ accordion above */}
          {product.sellerTips.length > 0 && (
            <div className="border-b border-border">
              <button onClick={() => setOpenAccordion(openAccordion === "tips" ? null : "tips")} className="w-full flex items-center justify-between py-3 text-sm font-medium">
                How sellers are using this
                {openAccordion === "tips" ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openAccordion === "tips" && (
                <ul className="pb-3 space-y-1 animate-fade-in-up">
                  {product.sellerTips.map((t, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>{t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-12">
          <h3 className="font-heading font-bold text-lg mb-4">You might also need</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {/* Sticky mobile bar */}
      {!isSoldOut && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border p-3 pr-[6.5rem] flex items-center justify-between z-40">
          <div className="text-sm">
            <span className="font-heading font-bold text-primary">Rs {product.pricePerPc}/pc</span>
            <span className="text-muted-foreground"> · {product.moq} pcs min</span>
          </div>
          <button onClick={handleAdd} className="h-10 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-accent-hover">
            Add to cart
          </button>
        </div>
      )}

      {zoomImages.length > 0 && (
        <ImageLightbox
          key={zoomKey}
          images={zoomImages}
          index={zoomIndex}
          open={zoomOpen}
          alt={product.name}
          onIndexChange={handleZoomIndexChange}
          onClose={() => setZoomOpen(false)}
        />
      )}

      <CartSidebar />
      <SellerAiModal product={product} open={aiModalOpen} onOpenChange={setAiModalOpen} />
      <SubscriptionModal
        isOpen={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        userEmail={member?.email || ""}
        userName={member?.name || ""}
        currentStatus={subStatus}
        onSuccess={() => setAiModalOpen(true)}
      />
    </div>
  );
}
