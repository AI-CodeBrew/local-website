"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Products", href: "/products" },
  { label: "Sourcing", href: "/sourcing" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/#savings" },
  { label: "Blogs", href: "/blogs" },
];

const DARK_PILL =
  "group inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-slate-950 via-slate-800 to-slate-700 px-3.5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white shadow-sm shadow-slate-950/20 transition duration-200 hover:-translate-y-[0.35px] hover:from-slate-900 hover:via-slate-700 hover:to-slate-600 hover:shadow-lg sm:px-4 sm:tracking-widest";

/** The public pages' header (products, sourcing and how it works), styled like the home page's. */
export function StorefrontHeader() {
  const pathname = usePathname();
  const { authReady, isLoggedIn } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="The Local Baba, home" className="flex min-w-0 items-center gap-2">
          <Image src="/logo-mark.png" alt="" width={32} height={32} loading="eager" className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
          <span className="truncate font-heading text-[15px] font-bold tracking-tight sm:text-lg md:hidden lg:inline">THE LOCAL BABA</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-5 whitespace-nowrap font-mono text-xs uppercase tracking-widest text-primary md:flex lg:gap-8">
          {LINKS.map(l => {
            const active = !l.href.includes("#") && !!pathname?.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "font-bold transition duration-200 hover:text-primary/80",
                  active && "underline decoration-2 underline-offset-[6px]",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Hidden until the sign-in check finishes, so members don't see "Sign in" flash first. */}
        <div className={cn("flex shrink-0 items-center gap-2 transition-opacity", !authReady && "opacity-0")}>
          {isLoggedIn ? (
            <Link href="/dashboard" className={DARK_PILL}>
              My dashboard
              <ArrowUpRight className="hidden h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:block" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground sm:inline"
              >
                Sign in
              </Link>
              <Link href="/apply" className={DARK_PILL}>
                Sign up
                <ArrowUpRight className="hidden h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:block" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
