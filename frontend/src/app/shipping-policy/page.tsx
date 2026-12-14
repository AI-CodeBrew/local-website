"use client";

import { ContactBlock, LegalPageShell } from "@/components/layout/LegalPageShell";

export default function ShippingPolicyPage() {
  return (
    <LegalPageShell title="Shipping Policy">
      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">1. Dispatch</h2>
        <p>
          Confirmed and paid (or COD-approved) orders are aimed for dispatch within{" "}
          <span className="font-medium text-foreground">48 hours</span>, subject to stock, payment
          verification, and courier cut-off times. High-demand drops or remote destinations may take
          longer; we will notify you on WhatsApp when that happens.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">2. Delivery Coverage</h2>
        <p>
          We ship across Pakistan through established courier partners (such as TCS, Leopards, PostEx,
          Trax, BlueEx, M&amp;P, or equivalent). Delivery performance varies by city. Estimated
          doorstep delivery after dispatch is typically{" "}
          <span className="font-medium text-foreground">2–5 business days</span> for major cities and
          longer for remote areas. These are estimates, not guaranteed windows.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">3. Shipping Charges</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Courier charges may be included in the order total, shown at checkout, or communicated before confirmation.</li>
          <li>Bulk / heavy parcels may attract weight-based rates.</li>
          <li>Any free-shipping threshold or promo is stated clearly on the Platform when available.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">4. Tracking</h2>
        <p>
          Tracking details are shared via WhatsApp and/or your member dashboard once the parcel is
          booked. Please keep your WhatsApp number and delivery address accurate so couriers can
          reach you.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">5. Failed Delivery & Address Issues</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Provide a complete address with landmark and a reachable mobile number.</li>
          <li>If a parcel is returned for an incorrect / unreachable address, re-shipment charges may apply.</li>
          <li>COD refusals without a valid claim may forfeit courier costs as per our Refund and Return policies.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">6. Risk of Loss</h2>
        <p>
          Unless required otherwise by law, risk of loss passes to you when the order is handed to
          the courier. Transit damage claims must follow our Return Policy with photos and packaging
          evidence.
        </p>
      </section>

      <ContactBlock />
    </LegalPageShell>
  );
}
