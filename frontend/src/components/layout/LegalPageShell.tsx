"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { COMPANY, POLICY_LINKS } from "@/lib/company";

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
          <Link href="/catalog" className="transition duration-200 hover:text-primary/80">
            Catalog
          </Link>
          <Link href="/#sourcing" className="transition duration-200 hover:text-primary/80">
            Sourcing
          </Link>
          <Link href="/#how" className="transition duration-200 hover:text-primary/80">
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
            Register free
            <ArrowUpRight className="hidden h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block" />
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-orange-500 text-white">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center bg-white">
              <Image src="/logo-mark.png" alt="" width={24} height={24} className="h-6 w-6" />
            </span>
            <span className="font-heading text-lg font-bold tracking-tight text-white">THE LOCAL BABA</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-white/80">
            The B2B sourcing platform for Pakistani resellers. Direct-importer rates, tested SKUs,
            48-hour dispatch.
          </p>
          <div className="mt-4 space-y-1">
            <p className="text-sm text-white/80">
              <span className="font-semibold text-white">Head Office:</span> {COMPANY.headOffice}
            </p>
            <p className="text-sm text-white/80">
              <span className="font-semibold text-white">Karachi:</span> {COMPANY.karachi}
            </p>
            <p className="text-sm text-white/80">
              <span className="font-semibold text-white">Customer Service:</span>{" "}
              <a href={COMPANY.telUrl} className="underline underline-offset-2 hover:text-slate-800">
                {COMPANY.phoneDisplay}
              </a>
            </p>
            <p className="text-sm text-white/80">
              <span className="font-semibold text-white">Email:</span>{" "}
              <a href={`mailto:${COMPANY.email}`} className="underline underline-offset-2 hover:text-slate-800">
                {COMPANY.email}
              </a>
            </p>
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-white font-bold">Platform</div>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/catalog" className="text-white hover:text-slate-800 transition-colors">
                Catalog
              </Link>
            </li>
            <li>
              <Link href="/#sourcing" className="text-white hover:text-slate-800 transition-colors">
                Sourcing
              </Link>
            </li>
            <li>
              <Link href="/#how" className="text-white hover:text-slate-800 transition-colors">
                How it works
              </Link>
            </li>
            <li>
              <Link href="/#savings" className="text-white hover:text-slate-800 transition-colors">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/blogs" className="text-white hover:text-slate-800 transition-colors">
                Blogs
              </Link>
            </li>
            <li>
              <Link href="/faqs" className="text-white hover:text-slate-800 transition-colors">
                FAQs
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-white font-bold">Policies</div>
          <ul className="mt-4 space-y-2 text-sm">
            {POLICY_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white hover:text-slate-800 transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/apply" className="text-white hover:text-slate-800 transition-colors">
                Register
              </Link>
            </li>
            <li>
              <Link href="/login" className="text-white hover:text-slate-800 transition-colors">
                Sign in
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-6 py-6 font-mono text-[11px] uppercase tracking-widest text-white/70">
          <span>© {new Date().getFullYear()} The Local Baba · Lahore · Karachi</span>
          <span>Made with ◆ for resellers</span>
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
