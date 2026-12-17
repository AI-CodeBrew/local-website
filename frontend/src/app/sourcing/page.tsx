import type { Metadata } from "next";
import { StorefrontHeader } from "@/components/public/StorefrontHeader";
import { StorefrontFooter } from "@/components/public/StorefrontFooter";
import Sourcing from "@/screens/Sourcing";

const TITLE = "How we source — The Local Baba";
const DESCRIPTION =
  "How The Local Baba finds products in China, checks the factory, tests the stock and brings it to Pakistan, so resellers can order from 30 pieces. Or ask us to source a product for you.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
};

export default function SourcingPage() {
  return (
    <main className="theme-landing min-h-screen bg-background font-body text-foreground">
      <StorefrontHeader />
      <Sourcing />
      <StorefrontFooter />
    </main>
  );
}
