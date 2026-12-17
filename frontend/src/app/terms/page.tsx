"use client";

import { ContactBlock, LegalPageShell } from "@/components/layout/LegalPageShell";

export default function TermsPage() {
  return (
    <LegalPageShell title="Terms & Conditions">
      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">1. Who Can Use The Local Baba</h2>
        <p>
          The Local Baba is a B2B (business-to-business) sourcing platform intended for resellers,
          retailers, e-commerce sellers, and other business buyers — not individual end consumers. To
          register, you must:
        </p>
        <ul className="list-disc pl-6 mt-3 space-y-2">
          <li>Be at least 18 years old and able to enter into a legally binding contract.</li>
          <li>Provide accurate details about yourself and your business, including a valid email address and WhatsApp number.</li>
          <li>Use the Platform for legitimate reselling or business purposes.</li>
        </ul>
        <p className="mt-3">
          We reserve the right to approve, decline, suspend, or terminate any account at our discretion,
          including where information provided is inaccurate, incomplete, or where activity on the
          account appears fraudulent or abusive.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">2. Account Registration</h2>
        <p>When you register, you agree to:</p>
        <ul className="list-disc pl-6 mt-3 space-y-2">
          <li>Keep your login credentials confidential and be responsible for all activity under your account.</li>
          <li>Notify us promptly of any unauthorized use of your account.</li>
          <li>Update your business and contact information if it changes.</li>
        </ul>
        <p className="mt-3">
          Registration is free and does not guarantee access to every SKU, drop, or catalog item, which
          may be limited by stock availability.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">
          3. Orders, Pricing &amp; Minimum Order Quantity (MOQ)
        </h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            All products are offered subject to a minimum order quantity (MOQ), currently as low as 30
            pieces per SKU, unless otherwise stated on the product listing.
          </li>
          <li>
            Prices displayed on the Platform reflect direct-importer wholesale rates and are subject to
            change without prior notice due to sourcing costs, exchange rates, duties, or supplier
            pricing.
          </li>
          <li>
            Placing an order constitutes an offer to purchase, which we may accept or decline. An order
            is confirmed only once you receive confirmation via the Platform or WhatsApp.
          </li>
          <li>
            Stock levels shown are indicative and may change in real time; we are not liable if a SKU
            sells out after you have added it to cart but before checkout is completed.
          </li>
          <li>We reserve the right to limit order quantities per buyer, particularly during high-demand &quot;drops.&quot;</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">4. Dispatch &amp; Delivery</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            We aim to dispatch confirmed orders within 48 hours, subject to product availability, payment
            confirmation, and courier operations.
          </li>
          <li>
            Delivery timelines after dispatch depend on your location within Pakistan and our
            courier/logistics partners, and are estimates only, not guaranteed delivery windows.
          </li>
          <li>Order tracking will be shared via WhatsApp or the Platform where available.</li>
          <li>
            Risk of loss and title to products passes to you upon dispatch to the courier, unless
            otherwise required by applicable law.
          </li>
        </ul>
        <p className="mt-3">
          See also our{" "}
          <a href="/shipping-policy" className="text-primary underline underline-offset-2">
            Shipping Policy
          </a>
          .
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">5. Payments</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Accepted payment methods will be displayed at checkout or communicated via our sales team.</li>
          <li>
            You are responsible for ensuring payments are made accurately and on time. Orders may be held
            or cancelled if payment is not received or verified.
          </li>
          <li>
            All prices are in Pakistani Rupees (PKR) unless stated otherwise and are exclusive of any
            applicable duties, taxes, or courier charges unless explicitly stated as inclusive.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">
          6. Returns, Refunds &amp; Quality Issues
        </h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            Because products are sold in bulk B2B lots, returns are handled on a case-by-case basis and
            are generally limited to verifiable manufacturing defects, incorrect items, or damage during
            transit.
          </li>
          <li>
            Claims for defective, damaged, or incorrect items must be reported within a reasonable period
            (e.g., 48–72 hours of delivery) with supporting evidence (photos/videos), after which we will
            assess eligibility for replacement, credit, or refund.
          </li>
          <li>
            We do not accept returns for reasons of changed preference, slow-moving stock, or normal
            variation in imported goods (e.g., minor packaging or shade variance), except where required
            by law.
          </li>
        </ul>
        <p className="mt-3">
          Full details:{" "}
          <a href="/return-policy" className="text-primary underline underline-offset-2">
            Return Policy
          </a>{" "}
          and{" "}
          <a href="/refund-policy" className="text-primary underline underline-offset-2">
            Refund Policy
          </a>
          .
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">7. Product Listings &amp; Sourcing</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            We make reasonable efforts to verify factories, quality-check inventory, and accurately
            describe products, but product images, colors, and specifications may vary slightly from the
            physical item due to sourcing from third-party manufacturers.
          </li>
          <li>
            Trend information, projected margins, or &quot;savings&quot; estimates shown on the Platform
            are illustrative only and do not guarantee resale performance or profit.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">8. Acceptable Use</h2>
        <p>You agree not to:</p>
        <ul className="list-disc pl-6 mt-3 space-y-2">
          <li>Use the Platform for any unlawful purpose, including reselling counterfeit, prohibited, or restricted goods.</li>
          <li>Misrepresent your identity, business, or intentions when registering or ordering.</li>
          <li>Attempt to circumvent MOQs, pricing, or access controls, or resell your account access to others.</li>
          <li>Scrape, copy, or misuse catalog data, pricing, or supplier information for purposes outside your own business use.</li>
          <li>Interfere with the security or normal operation of the Platform.</li>
        </ul>
        <p className="mt-3">
          Violation of this section may result in suspension or termination of your account and
          forfeiture of pending orders.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">9. Intellectual Property</h2>
        <p>
          All content on the Platform — including the &quot;The Local Baba&quot; name, logo, catalog
          design, sourcing content, and website materials — is owned by us or our licensors and may not
          be copied, reproduced, or used without our prior written consent, except as necessary for your
          own business use of purchased inventory.
        </p>
        <p className="mt-3">
          Photo credits for the Sourcing page, cropped from the originals:{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Yiwu_International_Trade_Mart_-_District_3,_Gate_59.jpg" target="_blank" rel="noopener noreferrer" className="underline">
            Yiwu
          </a>{" "}
          by iamdanw (
          <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener noreferrer" className="underline">
            CC BY 2.0
          </a>
          ) and{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Canton_Tower_20241027.jpg" target="_blank" rel="noopener noreferrer" className="underline">
            Guangzhou
          </a>{" "}
          by Tim Wu (
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" className="underline">
            CC BY-SA 4.0
          </a>
          ).
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">10. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by law, The Local Baba shall not be liable for indirect,
          incidental, or consequential damages, including lost profits or lost sales, arising from your
          use of the Platform or purchased inventory. Our total liability for any claim relating to an
          order shall not exceed the amount paid for that order.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">11. Disclaimer</h2>
        <p>
          The Platform and all products are provided on an &quot;as available&quot; basis. While we vet
          suppliers and quality-check inventory, we do not guarantee that products will be free of all
          defects, meet every buyer&apos;s specific resale requirements, or achieve any particular sales
          outcome.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">12. Changes to These Terms</h2>
        <p>
          We may update these Terms from time to time. Continued use of the Platform after changes are
          posted constitutes acceptance of the revised Terms. We will update the &quot;Last updated&quot;
          date above when changes are made.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">13. Governing Law</h2>
        <p>
          These Terms are governed by the laws of the Islamic Republic of Pakistan, and any disputes
          shall be subject to the exclusive jurisdiction of the courts of Pakistan.
        </p>
      </section>

      <ContactBlock />
    </LegalPageShell>
  );
}
