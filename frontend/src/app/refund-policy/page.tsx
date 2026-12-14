"use client";

import { ContactBlock, LegalPageShell } from "@/components/layout/LegalPageShell";

export default function RefundPolicyPage() {
  return (
    <LegalPageShell title="Refund Policy">
      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">1. Overview</h2>
        <p>
          Refunds on The Local Baba are issued only for approved claims — typically wrong items,
          verified defects, transit damage we accept, cancelled orders before dispatch, or undelivered
          parcels where payment was already collected. Wholesale preference changes and unsold
          inventory are not refundable.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">2. When Refunds Apply</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Order cancelled by us before dispatch (e.g. stock unavailable).</li>
          <li>Approved return after inspection of defective / incorrect / damaged goods.</li>
          <li>Duplicate payment or overpayment verified against our records.</li>
          <li>Paid order that was never dispatched and cannot be fulfilled.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">3. Refund Method & Timeline</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            Refunds are returned via the original payment method where possible (bank transfer,
            EasyPaisa/JazzCash, or store credit).
          </li>
          <li>
            For COD orders, any approved refund is processed by bank transfer or wallet after we
            receive and verify returned stock (if a return is required).
          </li>
          <li>
            Once approved, refunds are typically completed within{" "}
            <span className="font-medium text-foreground">7–14 business days</span>, depending on your
            bank or wallet provider.
          </li>
          <li>Store credit may be offered as a faster alternative when both parties agree.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">4. Partial Refunds</h2>
        <p>
          If only part of a bulk order is defective or incorrect, we may refund or replace that
          portion only. Courier fees already incurred may be adjusted based on who was at fault.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">5. Non-Refundable Situations</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Orders refused at the door without a valid quality or wrong-item claim.</li>
          <li>Late claims filed after the return window without prior approval.</li>
          <li>Membership or subscription fees already activated for the billing period (unless stated otherwise at purchase).</li>
        </ul>
      </section>

      <ContactBlock />
    </LegalPageShell>
  );
}
