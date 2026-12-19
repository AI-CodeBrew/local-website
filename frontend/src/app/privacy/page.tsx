"use client";

import { ContactBlock, LegalPageShell } from "@/components/layout/LegalPageShell";

export default function PrivacyPage() {
  return (
    <LegalPageShell title="Privacy Policy" updated="December 2026">
      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">1. Information We Collect</h2>
        <p className="font-semibold text-foreground mt-4 mb-2">Information you provide directly:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <span className="font-medium text-foreground">Registration details:</span> name, email address,
            WhatsApp/phone number, and information about your business or what you sell.
          </li>
          <li>
            <span className="font-medium text-foreground">Order information:</span> shipping/delivery address,
            products ordered, quantities, and order history.
          </li>
          <li>
            <span className="font-medium text-foreground">Payment-related information:</span> payment method
            details and transaction confirmations (sensitive card data, if applicable, is processed by our
            payment partners and is not stored directly by us).
          </li>
          <li>
            <span className="font-medium text-foreground">Communications:</span> messages you send us via
            WhatsApp, email, or the Platform, including support requests.
          </li>
        </ul>
        <p className="font-semibold text-foreground mt-5 mb-2">Information collected automatically:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <span className="font-medium text-foreground">Device and usage data:</span> IP address, browser
            type, pages visited, time spent on the Platform, and referring pages.
          </li>
          <li>Cookies and similar technologies used to keep you signed in, remember preferences, and understand how the Platform is used.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">2. How We Use Your Information</h2>
        <p>We use the information we collect to:</p>
        <ul className="list-disc pl-6 mt-3 space-y-2">
          <li>Create and manage your account, and verify you as a legitimate reseller/buyer.</li>
          <li>Process, confirm, and dispatch your orders, and provide order tracking via WhatsApp or the Platform.</li>
          <li>Communicate with you about drops, new SKUs, pricing, order status, and customer support.</li>
          <li>Calculate and display catalog stock, pricing, and margin information.</li>
          <li>Improve, secure, and troubleshoot the Platform, and understand how resellers use our catalog.</li>
          <li>Detect and prevent fraud, abuse, or violations of our Terms of Service.</li>
          <li>Comply with legal, tax, and regulatory obligations.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">3. How We Share Your Information</h2>
        <p>We do not sell your personal information. We may share information with:</p>
        <ul className="list-disc pl-6 mt-3 space-y-2">
          <li>
            <span className="font-medium text-foreground">Logistics &amp; courier partners</span> — to deliver
            your orders and provide tracking.
          </li>
          <li>
            <span className="font-medium text-foreground">Payment processors</span> — to process payments
            securely.
          </li>
          <li>
            <span className="font-medium text-foreground">Service providers</span> — such as hosting,
            analytics, WhatsApp business messaging, and customer support tools, who process data on our
            behalf.
          </li>
          <li>
            <span className="font-medium text-foreground">Suppliers/factories,</span> only where necessary and
            in aggregated or limited form (e.g., for fulfillment), not for their independent marketing use.
          </li>
          <li>
            <span className="font-medium text-foreground">Legal &amp; regulatory authorities,</span> where
            required by law, to enforce our Terms, or to protect the rights, safety, or property of The
            Local Baba, our users, or others.
          </li>
          <li>
            <span className="font-medium text-foreground">Business transfers</span> — if The Local Baba is
            involved in a merger, acquisition, or sale of assets, your information may be transferred as
            part of that transaction.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">4. WhatsApp Communications</h2>
        <p>
          Because order tracking, drops, and support are communicated via WhatsApp, by registering with
          your WhatsApp number you consent to receive order-related and, where you opt in, promotional
          messages from us on WhatsApp. You may opt out of promotional messages at any time by contacting
          us or following opt-out instructions provided in the message.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">5. Cookies</h2>
        <p>
          We use cookies and similar technologies to operate the Platform (e.g., keeping you logged in),
          understand usage patterns, and improve your experience. You can control cookies through your
          browser settings; disabling certain cookies may affect Platform functionality.
        </p>
        <p className="mt-3">
          We use PostHog to see how the Platform is used: the pages you visit, what you click and search
          for, and recordings of visits. What you type into forms, your account and order details, and your
          support chats are hidden in these recordings.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">6. Data Retention</h2>
        <p>
          We retain your personal information for as long as your account is active or as needed to
          provide our services, comply with legal/tax obligations, resolve disputes, and enforce our
          agreements. When no longer needed, we take reasonable steps to delete or anonymize your data.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">7. Data Security</h2>
        <p>
          We take reasonable technical and organizational measures to protect your information from
          unauthorized access, loss, misuse, or alteration. However, no method of transmission or storage
          is completely secure, and we cannot guarantee absolute security.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">8. Your Rights &amp; Choices</h2>
        <p>Depending on applicable law, you may have the right to:</p>
        <ul className="list-disc pl-6 mt-3 space-y-2">
          <li>Access, correct, or update the personal information we hold about you.</li>
          <li>
            Request deletion of your account and associated data, subject to legal/record-keeping
            requirements (e.g., completed order records).
          </li>
          <li>Opt out of promotional communications (WhatsApp, email) at any time.</li>
        </ul>
        <p className="mt-3">To exercise these rights, contact us using the details below.</p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">9. Children&apos;s Privacy</h2>
        <p>
          The Platform is intended for business use by individuals aged 18 and older. We do not knowingly
          collect information from anyone under 18.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">10. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time to reflect changes in our practices or legal
          requirements. We will update the &quot;Last updated&quot; date above when changes are made, and
          material changes will be communicated where appropriate.
        </p>
      </section>

      <ContactBlock />
    </LegalPageShell>
  );
}
