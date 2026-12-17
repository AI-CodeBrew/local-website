"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { COMPANY, POLICY_LINKS } from "@/lib/company";
import { SOCIAL } from "@/lib/social";

export function LegalNav() {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md"
      style={{ borderBottom: "0.5px solid rgb(249 115 22)" }}
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <Image src="/logo-mark.png" alt="" width={32} height={32} loading="eager" className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
          <span className="truncate font-heading text-[15px] font-bold tracking-tight sm:text-lg">THE LOCAL BABA</span>
        </Link>
        <nav className="hidden items-center gap-8 font-mono text-xs uppercase tracking-widest text-primary md:flex">
          <Link href="/products" className="transition duration-200 hover:text-primary/80">
            Products
          </Link>
          <Link href="/sourcing" className="transition duration-200 hover:text-primary/80">
            Sourcing
          </Link>
          <Link href="/how-it-works" className="transition duration-200 hover:text-primary/80">
            How it works
          </Link>
          <Link href="/#savings" className="transition duration-200 hover:text-primary/80">
            Pricing
          </Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/login"
            className="hidden font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground sm:inline"
          >
            Sign in
          </Link>
          <Link
            href="/apply"
            className="group inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-slate-950 via-slate-800 to-slate-700 px-3.5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition duration-200 hover:-translate-y-[0.35px] hover:shadow-lg sm:px-4 sm:tracking-widest"
          >
            Sign up
            <ArrowUpRight className="hidden h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block" />
          </Link>
        </div>
      </div>
    </header>
  );
}

const FOOTER_COLUMNS: { title: string; links: readonly { label: string; href: string }[] }[] = [
  {
    title: "Platform",
    links: [
      { label: "Products", href: "/products" },
      { label: "Sourcing", href: "/sourcing" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Pricing", href: "/#savings" },
      { label: "Blogs", href: "/blogs" },
      { label: "FAQs", href: "/faqs" },
    ],
  },
  { title: "Policies", links: POLICY_LINKS },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Sign up", href: "/apply" },
    ],
  },
];

const footerLink = "text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline";

export function SiteFooter() {
  return (
    <footer className="bg-orange-500 text-white">
      <div className="mx-auto grid max-w-[1400px] gap-x-8 gap-y-12 px-6 py-14 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-5">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white shadow-md shadow-orange-900/15">
              <Image src="/logo-mark.png" alt="" width={28} height={28} className="h-7 w-7" />
            </span>
            <span className="font-heading text-xl font-bold tracking-tight text-white">THE LOCAL BABA</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/85">
            The B2B sourcing platform for Pakistani resellers. Direct-importer rates, tested SKUs,
            48-hour dispatch.
          </p>

          <address className="mt-6 space-y-3 text-sm not-italic text-white/85">
            <p className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden />
              <span>
                <span className="font-semibold text-white">Head Office:</span> {COMPANY.headOffice}
              </span>
            </p>
            <p className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden />
              <span>
                <span className="font-semibold text-white">Karachi:</span> {COMPANY.karachi}
              </span>
            </p>
            <p className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden />
              <span>
                <span className="font-semibold text-white">Customer Service:</span>{" "}
                <a href={COMPANY.telUrl} className={footerLink}>
                  {COMPANY.phoneDisplay}
                </a>
              </span>
            </p>
            <p className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden />
              <span>
                <span className="font-semibold text-white">Email:</span>{" "}
                <a href={`mailto:${COMPANY.email}`} className={footerLink}>
                  {COMPANY.email}
                </a>
              </span>
            </p>
          </address>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:col-span-7">
          {FOOTER_COLUMNS.map(col => (
            <nav key={col.title} aria-label={col.title}>
              <p className="font-heading text-sm font-bold text-white">{col.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map(l => (
                  <li key={l.href}>
                    <Link href={l.href} className={footerLink}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-[1400px] flex-col-reverse items-center justify-between gap-5 px-6 py-6 sm:flex-row">
          <p className="text-xs text-white/80">© {new Date().getFullYear()} The Local Baba · Pakistan</p>
          <ul className="flex items-center gap-3">
            {Object.values(SOCIAL).map(s => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white hover:text-orange-600"
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden>
                    <path d={s.icon} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

type LegalPageShellProps = {
  eyebrow?: string;
  title: string;
  updated?: string;
  children: ReactNode;
};

export function LegalPageShell({
  eyebrow = "Legal",
  title,
  updated = "November 2026",
  children,
}: LegalPageShellProps) {
  return (
    <main className="min-h-screen bg-background text-foreground font-body">
      <LegalNav />
      <div className="mx-auto max-w-[860px] px-6 pt-32 pb-20">
        <div className="mb-4 font-mono text-xs uppercase tracking-widest text-primary">{eyebrow}</div>
        <h1 className="font-heading text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
        <p className="mt-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Last updated: {updated}
        </p>
        <div className="mt-12 space-y-10 text-muted-foreground leading-relaxed text-justify">{children}</div>
      </div>
      <SiteFooter />
    </main>
  );
}

export function ContactBlock() {
  return (
    <section>
      <h2 className="font-heading text-xl font-bold text-foreground mb-3">Contact Us</h2>
      <p>For questions about these policies or your orders, reach us at:</p>
      <ul className="list-none mt-3 space-y-2">
        <li>
          <span className="font-medium text-foreground">Customer Service:</span>{" "}
          <a href={COMPANY.telUrl} className="text-primary underline underline-offset-2">
            {COMPANY.phoneDisplay}
          </a>
        </li>
        <li>
          <span className="font-medium text-foreground">WhatsApp:</span>{" "}
          <a
            href={COMPANY.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-2"
          >
            {COMPANY.phoneDisplay}
          </a>
        </li>
        <li>
          <span className="font-medium text-foreground">Email:</span>{" "}
          <a href={`mailto:${COMPANY.email}`} className="text-primary underline underline-offset-2">
            {COMPANY.email}
          </a>
        </li>
        <li>
          <span className="font-medium text-foreground">Head Office:</span> {COMPANY.headOffice}
        </li>
        <li>
          <span className="font-medium text-foreground">Karachi:</span> {COMPANY.karachi}
        </li>
      </ul>
    </section>
  );
}
