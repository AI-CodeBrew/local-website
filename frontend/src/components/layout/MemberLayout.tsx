"use client";

import { useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { CartSidebar } from "@/components/CartSidebar";
import { MemberSidebarNav } from "@/components/layout/MemberSidebarNav";
import { AnnouncementTicker } from "@/components/AnnouncementTicker";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** Remembers, in this browser, whether the member collapsed the desktop sidebar. */
const COLLAPSED_KEY = "localbaba_member_sidebar_collapsed";

function storedCollapsed(): boolean {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function MemberLayout({ children }: { children: React.ReactNode }) {
  // Only rendered in the browser (MemberShell waits for the sign-in check), so the stored choice is read at once.
  const [collapsed, setCollapsed] = useState(storedCollapsed);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      window.localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
    } catch {
      // Storage can be blocked (private mode); the sidebar still toggles for this visit.
    }
  };

  const toggleButton = (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={!collapsed}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      className={cn(
        "flex w-full shrink-0 items-center gap-3 border-b border-[hsl(24_35%_89%)] py-3.5 text-sm text-muted-foreground transition-colors hover:bg-primary/5 hover:text-primary",
        collapsed ? "justify-center px-0" : "px-6",
      )}
    >
      {collapsed ? <PanelLeftOpen size={20} aria-hidden /> : <PanelLeftClose size={18} aria-hidden />}
      {!collapsed && "Collapse"}
    </button>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop sidebar (on mobile the same links open from the navbar's menu button) */}
      <aside
        className={cn(
          // A soft warm tint and an edge line, so the menu stands apart from the white page.
          "hidden md:flex flex-col fixed top-16 bottom-0 z-40 border-r border-[hsl(24_35%_89%)] bg-[hsl(24_50%_97%)]",
          collapsed ? "w-16" : "w-[220px]",
        )}
      >
        {/* At the top: the bottom-left corner is where Next's dev badge sits during development. */}
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>{toggleButton}</TooltipTrigger>
            <TooltipContent side="right" sideOffset={10}>
              Expand sidebar
            </TooltipContent>
          </Tooltip>
        ) : (
          toggleButton
        )}
        <nav aria-label="Member menu" className="flex-1 overflow-y-auto overflow-x-hidden">
          <MemberSidebarNav collapsed={collapsed} />
        </nav>
      </aside>

      {/* Main content */}
      <main className={cn("flex-1 min-w-0 pt-16", collapsed ? "md:ml-16" : "md:ml-[220px]")}>
        {/* Admin announcements, one moving line under the navbar (right of the sidebar on desktop) */}
        <AnnouncementTicker />
        {children}
      </main>

      <CartSidebar />
    </div>
  );
}
