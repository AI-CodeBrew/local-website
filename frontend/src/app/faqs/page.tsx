"use client";

import { ContactBlock, LegalPageShell } from "@/components/layout/LegalPageShell";
import { COMPANY } from "@/lib/company";

const faqs: { q: string; a: string }[] = [
  {
    q: "Who is The Local Baba for?",
    a: "It is a B2B platform for Pakistani resellers, retailers, and e-commerce sellers — not individual retail shoppers buying single pieces.",
  },
  {
    q: "What is the minimum order quantity (MOQ)?",
    a: "MOQ is typically 30 pieces per SKU unless a product page states otherwise.",
  },
  {
    q: "How fast do you dispatch?",
    a: "We aim to dispatch confirmed orders within 48 hours, then delivery usually takes 2–5 business days depending on your city and courier.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "Bank transfer, EasyPaisa/JazzCash, and COD in select cities. Exact options are shown at checkout or confirmed by our team.",
  },
  {
    q: "How do I track my order?",
    a: "Tracking is shared on WhatsApp and in your member Track Order area after dispatch.",
  },
  {
    q: "Can I return products?",
    a: "Returns are for wrong items, manufacturing defects, or transit damage reported within 48–72 hours with evidence. See our Return Policy for full details.",
  },
  {
    q: "How do refunds work?",
    a: "Approved refunds go back via the original method or store credit, usually within 7–14 business days. See our Refund Policy.",
  },
  {
    q: "Do you ship across Pakistan?",
    a: "Yes. We use major national couriers. Remote areas may take longer and may have different charges.",
  },
  {
    q: "How do I contact customer service?",
    a: `Call or WhatsApp ${COMPANY.phoneDisplay}, or email ${COMPANY.email}. Our head office is at ${COMPANY.headOffice}.`,
  },
];

export default function FaqsPage() {
  return (
    <LegalPageShell eyebrow="Help" title="FAQs">
      <section>
        <p>
          Quick answers for resellers using The Local Baba. For order-specific help, message us on
          WhatsApp — we reply during business hours.
        </p>
      </section>

      {faqs.map((item, i) => (
        <section key={item.q}>
          <h2 className="font-heading text-xl font-bold text-foreground mb-3">
            {i + 1}. {item.q}
          </h2>
          <p>{item.a}</p>
        </section>
      ))}

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">Related policies</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <a href="/shipping-policy" className="text-primary underline underline-offset-2">
              Shipping Policy
            </a>
          </li>
          <li>
            <a href="/return-policy" className="text-primary underline underline-offset-2">
              Return Policy
            </a>
          </li>
          <li>
            <a href="/refund-policy" className="text-primary underline underline-offset-2">
              Refund Policy
            </a>
          </li>
          <li>
            <a href="/privacy" className="text-primary underline underline-offset-2">
              Privacy Policy
            </a>
          </li>
          <li>
            <a href="/terms" className="text-primary underline underline-offset-2">
              Terms &amp; Conditions
            </a>
          </li>
        </ul>
      </section>

      <ContactBlock />
    </LegalPageShell>
  );
}
