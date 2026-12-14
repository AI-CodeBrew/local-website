import type { Metadata } from "next";
import { Suspense } from "react";
import { StorefrontHeader } from "@/components/public/StorefrontHeader";
import { StorefrontFooter } from "@/components/public/StorefrontFooter";
import PublicCatalog from "@/screens/PublicCatalog";

const TITLE = "Wholesale catalog — The Local Baba";
const DESCRIPTION =
  "Browse ready-stock wholesale products in Pakistan at direct-importer prices. Prices per piece, 30-piece minimum, 48-hour dispatch.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
};

export default function CatalogPage() {
  return (
    <main className="theme-landing min-h-screen bg-background font-body text-foreground">
      <StorefrontHeader />
      {/* The catalogue reads its filters from the URL, which is only known in the browser. */}
      <Suspense fallback={<CatalogFallback />}>
        <PublicCatalog />
      </Suspense>
      <StorefrontFooter />
    </main>
  );
}

function CatalogFallback() {
  return (
    <div aria-hidden>
      <div className="border-b border-neutral-200 bg-[hsl(24_100%_98%)]">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-5 sm:px-6 sm:py-6 lg:py-7">
          <div className="h-10 w-72 max-w-full rounded bg-neutral-200/70" />
          <div className="mt-4 h-4 w-[32rem] max-w-full rounded bg-neutral-200/70" />
        </div>
      </div>
      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-4 px-4 py-24 sm:px-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-neutral-100" />
        ))}
      </div>
    </div>
  );
}
