import Link from "next/link";
import Image from "next/image";

const PLATFORM = [
  { label: "Catalog", href: "/catalog" },
  { label: "Sourcing", href: "/#sourcing" },
  { label: "How it works", href: "/#how" },
  { label: "Pricing", href: "/#savings" },
  { label: "Blogs", href: "/blogs" },
];

const COMPANY = [
  { label: "Register", href: "/apply" },
  { label: "Sign in", href: "/login" },
  { label: "Terms of services", href: "/terms" },
  { label: "Privacy policy", href: "/privacy" },
];

const COLUMNS = [
  { title: "Platform", links: PLATFORM },
  { title: "Company", links: COMPANY },
];

/** The public pages' footer, the same as the home page's. */
export function StorefrontFooter() {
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
            The B2B sourcing platform for Pakistani resellers. Direct-importer rates, tested SKUs, 48-hour dispatch.
          </p>
          <div className="mt-4 space-y-1">
            <p className="text-sm text-white/80">
              <span className="font-semibold text-white">Head Office:</span> Building No. 140, Second Floor, CCA-2 DHA
              Phase 6 Lahore
            </p>
            <p className="text-sm text-white/80">
              <span className="font-semibold text-white">Shop:</span> G-131 Central Plaza Karachi
            </p>
          </div>
        </div>
        {COLUMNS.map(({ title, links }) => (
          <div key={title}>
            <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-white">{title}</div>
            <ul className="mt-4 space-y-2 text-sm">
              {links.map(l => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white transition-colors hover:text-slate-800">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-6 py-6 font-mono text-[11px] uppercase tracking-widest text-white/70">
          <span>© 2026 The Local Baba · Karachi · Lahore · Islamabad</span>
          <span>Made with ◆ for resellers</span>
        </div>
      </div>
    </footer>
  );
}
