import type { Metadata } from "next";
import { StorefrontHeader } from "@/components/public/StorefrontHeader";
import Apply from "@/screens/Apply";

const TITLE = "Create your free account — The Local Baba";
const DESCRIPTION =
  "Sign up to The Local Baba in about a minute and order wholesale at importer prices, from 30 pieces. No documents needed.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
};

export default function ApplyPage() {
  return (
    <main className="theme-landing min-h-screen bg-background font-body text-foreground">
      <StorefrontHeader />
      <Apply />
    </main>
  );
}
