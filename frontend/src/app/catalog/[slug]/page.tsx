import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StorefrontHeader } from "@/components/public/StorefrontHeader";
import { StorefrontFooter } from "@/components/public/StorefrontFooter";
import PublicProduct from "@/screens/PublicProduct";
import { getCatalogProduct } from "@/lib/catalogServer";
import { formatRs, isInStock } from "@/lib/catalog";
import { isLikelyVideoUrl } from "@/lib/mediaUrl";

type Props = { params: Promise<{ slug: string }> };

/** The description's opening, cut at a word, for search results and link previews. */
function summary(text: string, max = 155): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.lastIndexOf(" ", max - 1);
  const head = cut > max / 2 ? flat.slice(0, cut) : flat.slice(0, max - 1);
  return `${head.replace(/[,.;:–-]+$/, "")}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);
  if (!product) return { title: "Product not found — The Local Baba" };

  const title = `${product.name} — Wholesale ${formatRs(product.pricePerPc)}/pc | The Local Baba`;
  const description =
    summary(product.description) ||
    `${product.name} at a wholesale price of ${formatRs(product.pricePerPc)} per piece, from ${product.moq} pieces.`;
  const image = product.images.find(u => !isLikelyVideoUrl(u));
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: image ? [{ url: image, alt: product.name }] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function CatalogProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);
  if (!product) notFound();

  // Lets search engines show the price and stock with the result.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    category: product.category,
    description: summary(product.description, 5000),
    image: product.images.filter(u => !isLikelyVideoUrl(u)),
    brand: { "@type": "Brand", name: "The Local Baba" },
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: product.pricePerPc,
      availability: isInStock(product) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      eligibleQuantity: { "@type": "QuantitativeValue", minValue: product.moq, unitCode: "C62" },
    },
  };

  return (
    // On phones an in-stock product has a fixed order bar at the bottom; the padding keeps it off the footer.
    <main
      className={`theme-landing min-h-screen bg-background font-body text-foreground ${isInStock(product) ? "pb-[69px] md:pb-0" : ""}`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <StorefrontHeader />
      {/* A fresh page (quantity, photo) for each product. */}
      <PublicProduct key={product.id} product={product} />
      <StorefrontFooter />
    </main>
  );
}
