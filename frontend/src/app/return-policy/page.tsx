"use client";

import { ContactBlock, LegalPageShell } from "@/components/layout/LegalPageShell";

export default function ReturnPolicyPage() {
  return (
    <LegalPageShell title="Return Policy">
      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">1. Overview</h2>
        <p>
          The Local Baba is a B2B wholesale platform. Returns are limited to verified manufacturing
          defects, incorrect items shipped, or damage that occurred in transit. We do not accept
          returns for change of mind, slow-moving stock, or normal variation in imported goods
          (minor shade, packaging, or finish differences), except where required by applicable law.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">2. Eligible Returns</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Wrong SKU, size, or colour shipped relative to your confirmed order.</li>
          <li>Manufacturing defects that make the product unsellable.</li>
          <li>Damage clearly caused during courier transit (with packaging evidence).</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">3. How to Request a Return</h2>
        <ol className="list-decimal pl-6 space-y-2">
          <li>
            Contact Customer Service within <span className="font-medium text-foreground">48–72 hours</span> of
            delivery via WhatsApp or phone.
          </li>
          <li>Share your order ID, photos/videos of the issue, and packaging labels.</li>
          <li>Our team will confirm whether the claim is eligible for replacement, credit, or refund.</li>
          <li>Do not discard the original packaging until the claim is resolved.</li>
        </ol>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">4. Return Shipping</h2>
        <p>
          If the return is approved because of our error (wrong item, defect, or transit damage we
          accept), we arrange or cover return logistics. If a return is approved for other reasons,
          return freight may be deducted or charged to the member, as confirmed in writing before
          pickup.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">5. Non-Returnable Items</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Opened, used, or resold stock that cannot be verified as unused.</li>
          <li>Products returned after the claim window without prior written approval.</li>
          <li>Items damaged after delivery due to mishandling by the member or end customer.</li>
        </ul>
      </section>

      <ContactBlock />
    </LegalPageShell>
  );
}
