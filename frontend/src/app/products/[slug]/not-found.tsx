import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { StorefrontHeader } from "@/components/public/StorefrontHeader";
import { StorefrontFooter } from "@/components/public/StorefrontFooter";

export default function CatalogProductNotFound() {
  return (
    <main className="theme-landing min-h-screen bg-background font-body text-foreground">
      <StorefrontHeader />
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <PackageSearch className="mx-auto h-12 w-12 text-neutral-400" aria-hidden />
        <h1 className="mt-5 font-heading text-3xl font-bold tracking-tight">This product isn&apos;t in the catalog</h1>
        <p className="mt-3 text-neutral-600">
          It may have been renamed or taken down. Everything we stock right now is in the catalog.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-neutral-900 px-8 text-sm font-semibold text-white hover:bg-primary"
        >
          Browse the catalog
        </Link>
      </div>
      <StorefrontFooter />
    </main>
  );
}
