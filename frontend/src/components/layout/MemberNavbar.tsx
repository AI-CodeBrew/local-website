import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, ShoppingCart, Heart, Bell, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { MemberSidebarNav } from "@/components/layout/MemberSidebarNav";

export function MemberNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { member, logout } = useAuth();
  const { openCart, itemCount } = useCart();
  const { favoriteIds } = useFavorites();
  const { unreadCount } = useNotifications();
  const initials = member?.name?.split(" ").map(w => w[0]).join("").slice(0, 2) || "MB";

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background border-b border-border">
        {/* Full width, with the sidebar's 24px inset: the logo lines up with the menu below it. */}
        <div className="flex items-center justify-between gap-2 h-16 px-4 md:px-6">
          <div className="flex items-center gap-1 min-w-0">
            <button onClick={() => setMenuOpen(true)} className="md:hidden text-foreground p-2 -ml-2" aria-label="Open menu">
              <Menu size={22} />
            </button>
            <Link
              href="/dashboard"
              className="flex min-w-0 items-center gap-1.5 sm:gap-2 font-heading font-bold text-base sm:text-lg md:text-xl text-foreground whitespace-nowrap"
            >
              <Image src="/logo-mark.png" alt="" width={32} height={32} loading="eager" className="h-6 w-6 shrink-0 sm:h-7 sm:w-7 md:h-8 md:w-8" />
              <span className="min-w-0 truncate">
                The Local Baba<span className="text-primary">.</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1 md:gap-3 shrink-0">
            <Link href="/notifications" className="relative text-foreground p-2" aria-label="Notifications">
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>
            <Link href="/favourites" className="relative text-foreground p-2" aria-label="Favourites">
              <Heart
                size={20}
                className={favoriteIds.length > 0 ? "fill-red-500 text-red-500" : "text-foreground"}
              />
              {favoriteIds.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {favoriteIds.length > 99 ? "99+" : favoriteIds.length}
                </span>
              )}
            </Link>
            <button onClick={openCart} className="relative text-foreground p-2" aria-label="Cart">
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </button>
            <div className="hidden md:block relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="ph-no-capture flex items-center gap-2.5 pl-3 pr-1 py-1 rounded-full hover:bg-foreground/5 transition-colors"
                aria-label="Account menu"
              >
                <span className="text-sm text-foreground font-medium max-w-[140px] truncate text-right">
                  {member?.name || "Member"}
                </span>
                <span className="w-9 h-9 rounded-full bg-olive text-foreground text-xs font-bold flex items-center justify-center shrink-0">
                  {initials}
                </span>
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-card rounded-card shadow-card border border-border py-1 animate-fade-in-up">
                  <div className="ph-no-capture px-4 py-2 border-b border-border">
                    <p className="text-sm font-medium truncate">{member?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{member?.city}</p>
                  </div>
                  <Link href="/profile" className="block px-4 py-2 text-sm hover:bg-muted" onClick={() => setDropdownOpen(false)}>Profile</Link>
                  <button onClick={() => { void logout(); setDropdownOpen(false); }} className="block w-full text-left px-4 py-2 text-sm hover:bg-muted text-danger">Logout</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile slide-out menu: the same sidebar the website shows on desktop */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          aria-describedby={undefined}
          className="w-[280px] max-w-[85vw] p-0 flex flex-col gap-0 bg-card"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Link
            href="/profile"
            onClick={() => setMenuOpen(false)}
            className="ph-no-capture flex items-center gap-3 px-6 pt-6 pb-4 pr-12 border-b border-border"
          >
            <span className="w-10 h-10 rounded-full bg-olive text-foreground text-sm font-bold flex items-center justify-center shrink-0">
              {initials}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-foreground truncate">{member?.name || "Member"}</span>
              {member?.city && <span className="block text-xs text-muted-foreground truncate">{member.city}</span>}
            </span>
          </Link>
          <div className="flex-1 overflow-y-auto flex flex-col">
            <MemberSidebarNav onNavigate={() => setMenuOpen(false)} />
          </div>
          <button
            onClick={() => { void logout(); setMenuOpen(false); }}
            className="flex items-center gap-3 px-6 py-4 border-t border-border text-sm text-danger"
          >
            <LogOut size={18} />
            Logout
          </button>
        </SheetContent>
      </Sheet>
    </>
  );
}
