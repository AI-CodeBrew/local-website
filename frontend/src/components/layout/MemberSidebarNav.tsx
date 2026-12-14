"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Grid3X3, Package, MapPin, Users, Heart, Bell, Layers, Sparkles, Lock, Receipt, Calculator } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const sidebarLinks = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Catalogue", href: "/catalogue", icon: Grid3X3 },
  { label: "My Orders", href: "/orders", icon: Package },
  { label: "Track Order", href: "/track-order", icon: MapPin },
  { label: "Favourites", href: "/favourites", icon: Heart },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Invoice", href: "/invoice", icon: Receipt, free: true },
  { label: "Financial Calculator", href: "/financial-calculator", icon: Calculator, free: true },
  { label: "My AI Listing", href: "/my-ai-listings", icon: Sparkles, locked: true },
  { label: "Integrations", href: "/integrations", icon: Layers, locked: true },
  { label: "Community", href: "/community", icon: Users },
];

/**
 * The member portal's navigation links.
 * Rendered by the fixed desktop sidebar (MemberLayout) and by the mobile
 * slide-out menu (MemberNavbar), so both always show the same links.
 * `collapsed`: icons only (the desktop sidebar's narrow mode); each name shows in a tooltip.
 */
export function MemberSidebarNav({ onNavigate, collapsed = false }: { onNavigate?: () => void; collapsed?: boolean }) {
  const pathname = usePathname();
  const { isSubscribed } = useAuth();

  return (
    <div className={cn("flex-1", collapsed ? "py-4" : "py-6")}>
      {sidebarLinks.map(l => {
        const active =
          l.href === "/dashboard"
            ? pathname === l.href
            : (pathname?.startsWith(l.href) ?? false);

        const showLock = l.locked && !isSubscribed;
        const linkClass = cn(
          "flex items-center border-l-[3px] py-3 text-sm transition-colors",
          collapsed ? "justify-center px-0" : "justify-between px-6",
          active ? "text-primary border-primary bg-primary/10 font-semibold" : "text-foreground hover:text-primary hover:bg-primary/5 border-transparent",
        );

        if (collapsed) {
          const hint = showLock ? `${l.label} · subscription required` : l.free ? `${l.label} · free` : l.label;
          return (
            <Tooltip key={l.label}>
              <TooltipTrigger asChild>
                <Link href={l.href} onClick={onNavigate} aria-label={l.label} className={linkClass}>
                  <span className="relative">
                    <l.icon size={20} aria-hidden />
                    {showLock && (
                      <Lock size={11} aria-hidden className="absolute -bottom-1 -right-1.5 rounded-full bg-card text-amber-500" />
                    )}
                  </span>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                {hint}
              </TooltipContent>
            </Tooltip>
          );
        }

        return (
          <Link key={l.label} href={l.href} onClick={onNavigate} className={linkClass}>
            <div className="flex items-center gap-3">
              <l.icon size={18} />
              {l.label}
            </div>
            {showLock && (
              <span title="Subscription ($10) required">
                <Lock size={14} className="text-amber-500 shrink-0" />
              </span>
            )}
            {l.free && (
              <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shrink-0">
                Free
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
