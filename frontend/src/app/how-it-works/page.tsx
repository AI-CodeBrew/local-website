import type { Metadata } from "next";
import { StorefrontHeader } from "@/components/public/StorefrontHeader";
import { StorefrontFooter } from "@/components/public/StorefrontFooter";
import HowItWorks from "@/screens/HowItWorks";

const TITLE = "How it works — The Local Baba";
const DESCRIPTION =
  "How to order wholesale from The Local Baba: create an account, choose products from 30 pieces, pay by bank transfer and get delivery anywhere in Pakistan.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
};

export default function HowItWorksPage() {
  return (
    <main className="theme-landing min-h-screen bg-background font-body text-foreground">
      <StorefrontHeader />
      <HowItWorks />
      <StorefrontFooter />
    </main>
  );
}
