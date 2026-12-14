import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Hourglass,
  PiggyBank,
  Receipt,
  ShoppingCart,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/contexts/OrdersContext";
import { useCart } from "@/contexts/CartContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { useMergedCatalog } from "@/hooks/useMergedCatalog";
import { fetchManualInvoices } from "@/lib/api/manualInvoicesApi";
import { greetingFor, invoiceStats, orderStats, plural, rupees, savingsVsMarket } from "@/lib/dashboardStats";
import { cn } from "@/lib/utils";

import { ProductMedia } from "@/components/ProductMedia";

const subscribeNoop = () => () => {};
/** False while the server HTML is being hydrated, true in the browser after that. */
function useHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 2,
});

/** Big amounts are shortened (Rs 1.25M) so they fit the tile; the full amount is in the tooltip. */
function Amount({ value }: { value: number }) {
  if (Math.abs(value) < 1_000_000) return <>{rupees(value)}</>;
  return <span title={rupees(value)}>Rs {compact.format(value)}</span>;
}

function Skeleton({ className }: { className?: string }) {
  return <span className={cn("block animate-pulse rounded bg-muted", className)} aria-hidden />;
}

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  note: ReactNode;
  href?: string;
  loading?: boolean;
  /** Draws the eye when the seller needs to act. */
  attention?: boolean;
}

function StatTile({ icon: Icon, label, value, note, href, loading, attention }: StatTileProps) {
  const body = (
    <>
      <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
            attention ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary",
          )}
        >
          <Icon size={16} aria-hidden />
        </span>
        <span className="min-w-0 leading-tight">{label}</span>
        {href && (
          <ChevronRight
            size={16}
            className="ml-auto hidden shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-primary sm:block"
            aria-hidden
          />
        )}
      </p>
      {loading ? (
        <>
          <Skeleton className="mt-3.5 h-7 w-24" />
          <Skeleton className="mt-2 h-3 w-32" />
          <span className="sr-only">Loading</span>
        </>
      ) : (
        <>
          <p className="mt-3 font-heading text-xl font-bold tabular-nums leading-tight text-foreground lg:text-2xl">
            {value}
          </p>
          <p
            className={cn(
              "mt-1 flex items-start gap-1 text-xs leading-snug",
              attention ? "font-medium text-accent-hover" : "text-muted-foreground",
            )}
          >
            {note}
          </p>
        </>
      )}
    </>
  );
  const cls = cn(
    "group block rounded-card border bg-card p-3.5 transition-all sm:p-4",
    attention ? "border-primary/50 bg-primary/[0.04]" : "border-border",
  );
  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          cls,
          "hover:border-primary/40 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        )}
      >
        {body}
      </Link>
    );
  }
  return <div className={cls}>{body}</div>;
}

interface QuickLinkProps {
  icon: LucideIcon;
  title: string;
  note: string;
  href?: string;
  onClick?: () => void;
  highlight?: boolean;
}

function QuickLink({ icon: Icon, title, note, href, onClick, highlight }: QuickLinkProps) {
  const body = (
    <>
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon size={18} aria-hidden />
        {highlight && (
          <span
            className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-card"
            aria-hidden
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-foreground">{title}</span>
        <span className="block truncate text-xs text-muted-foreground">{note}</span>
      </span>
      <ChevronRight
        size={16}
        className="shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
        aria-hidden
      />
    </>
  );
  const cls =
    "group flex w-full items-center gap-3 rounded-card border border-border bg-card p-3.5 text-left transition-all hover:border-primary/40 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {body}
      </button>
    );
  }
  return (
    <Link href={href ?? "#"} className={cls}>
      {body}
    </Link>
  );
}

const ecommerceBlogs = [
  {
    id: "4",
    title: "How to Source Products from China: 2026 Beginner's Guide",
    category: "Sourcing Guide",
    readTime: "12 min read",
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&h=450&fit=crop",
    excerpt: "Step-by-step guide for Pakistani resellers on finding factory suppliers, price negotiation, and shipping safely.",
    tag: "SOURCING",
    tagClass: "bg-primary text-primary-foreground",
  },
  {
    id: "2",
    title: "Dropshipping in UAE: Handling Customer Reviews & Returns",
    category: "Dropshipping Tips",
    readTime: "8 min read",
    image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&h=450&fit=crop",
    excerpt: "How to protect your store reputation and manage cross-border returns effectively without losing profits.",
    tag: "DROPSHIPPING",
    tagClass: "bg-blue-600 text-white",
  },
  {
    id: "3",
    title: "Best Suppliers in Saudi Arabia: Ecommerce Blueprint 2026",
    category: "Supplier Guide",
    readTime: "10 min read",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=450&fit=crop",
    excerpt: "Comparing top suppliers, ZATCA VAT rules, and high-margin product niches for Saudi market resellers.",
    tag: "MARKET GUIDE",
    tagClass: "bg-emerald-600 text-white",
  },
  {
    id: "1",
    title: "The Local Baba Reviews: What Resellers Are Saying in 2026",
    category: "Reseller Reviews",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=450&fit=crop",
    excerpt: "Genuine reseller stories, 15-35% importer savings, and member experiences across Lahore, Karachi, and Islamabad.",
    tag: "REVIEWS",
    tagClass: "bg-amber-600 text-white",
  },
];

export default function DashboardPage() {
  const { member } = useAuth();
  const { orders, isLoadingOrders } = useOrders();
  const { items: cartItems, itemCount, total: cartTotal, openCart } = useCart();
  const { unreadCount } = useNotifications();
  const { merged: products, isLoading: productsLoading, error: productsError } = useMergedCatalog();
  const invoicesQuery = useQuery({
    queryKey: ["member-manual-invoices", member?.id],
    queryFn: fetchManualInvoices,
    enabled: !!member,
    staleTime: 30_000,
  });

  // Fixed for the visit, so the month and greeting don't shift while the page is open.
  // Anything that depends on the clock waits for the browser: the server's time zone and
  // language can differ from the seller's, which would break hydration.
  const hydrated = useHydrated();
  const [now] = useState(() => new Date());
  const month = now.toLocaleDateString(undefined, { month: "long" });

  const stats = useMemo(() => orderStats(orders, now), [orders, now]);
  const savings = useMemo(() => savingsVsMarket(orders, products), [orders, products]);
  const invoices = useMemo(() => invoiceStats(invoicesQuery.data ?? [], now), [invoicesQuery.data, now]);

  const activeNote = [
    stats.dispatched > 0 && `${stats.dispatched} dispatched`,
    stats.processing > 0 && `${stats.processing} processing`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="p-4 md:p-8 space-y-8 animate-fade-in-up">
      <div className="space-y-3">
        {/* Welcome */}
        <div className="bg-dark rounded-card p-5 sm:p-6 border-l-4 border-primary">
          <h1 className="font-heading font-bold text-xl md:text-2xl text-primary-foreground">
            {hydrated ? greetingFor(now.getHours()) : "Welcome back"}, {member?.name || "Member"}
          </h1>
          <p className="text-white/60 text-sm mt-1">
            Member since {member?.joinedDate} · {member?.city}
          </p>
        </div>

        {/* Headline numbers */}
        <section aria-label="Your account at a glance" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatTile
            icon={Wallet}
            label="Spent this month"
            loading={!hydrated || isLoadingOrders}
            value={<Amount value={stats.spentThisMonth} />}
            note={
              stats.ordersThisMonth > 0
                ? `${plural(stats.ordersThisMonth, "order")} in ${month}`
                : `No orders yet in ${month}`
            }
          />
          <StatTile
            icon={PiggyBank}
            label="Saved vs market"
            loading={!hydrated || isLoadingOrders || productsLoading}
            value={productsError ? "—" : <Amount value={savings.saved} />}
            note={
              productsError
                ? "Couldn't load market rates"
                : savings.pieces > 0
                  ? `On ${plural(savings.pieces, "pc", "pcs")}, at today's market rates`
                  : "Shows after your first order"
            }
          />
          <StatTile
            icon={Truck}
            label="Active orders"
            href="/track-order"
            loading={!hydrated || isLoadingOrders}
            value={stats.activeOrders.toLocaleString()}
            note={activeNote || "Nothing in progress"}
          />
          <StatTile
            icon={Hourglass}
            label="Awaiting payment"
            href="/orders"
            loading={!hydrated || isLoadingOrders}
            attention={stats.awaitingPayment > 0}
            value={stats.awaitingPayment.toLocaleString()}
            note={
              stats.awaitingPayment > 0 ? (
                <>
                  <Amount value={stats.awaitingPaymentAmount} /> to be confirmed
                </>
              ) : (
                <>
                  <CheckCircle2 size={13} className="mt-px shrink-0 text-success" aria-hidden />
                  {orders.length > 0 ? "All payments confirmed" : "No payments due"}
                </>
              )
            }
          />
        </section>

        {/* Quick links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {cartItems.length > 0 ? (
            <QuickLink
              icon={ShoppingCart}
              title={`${plural(cartItems.length, "product")} in your cart`}
              note={`${plural(itemCount, "pc", "pcs")} · ${rupees(cartTotal)}`}
              onClick={openCart}
              highlight
            />
          ) : (
            <QuickLink icon={ShoppingCart} title="Your cart is empty" note="Browse the catalogue" href="/catalogue" />
          )}
          <QuickLink
            icon={Bell}
            title={unreadCount > 0 ? plural(unreadCount, "unread notification") : "No new notifications"}
            note={unreadCount > 0 ? "View your notifications" : "You're all caught up"}
            href="/notifications"
            highlight={unreadCount > 0}
          />
          {!hydrated || invoicesQuery.isLoading ? (
            <QuickLink icon={Receipt} title="Sales invoiced this month" note="Loading…" href="/invoice/history" />
          ) : invoices.invoicesThisMonth > 0 ? (
            <QuickLink
              icon={Receipt}
              title={`${rupees(invoices.invoicedThisMonth)} invoiced in ${month}`}
              note={`${plural(invoices.invoicesThisMonth, "invoice")}${
                invoices.unpaidThisMonth > 0 ? ` · ${invoices.unpaidThisMonth} unpaid` : " · all paid"
              }`}
              href="/invoice/history"
            />
          ) : (
            <QuickLink
              icon={Receipt}
              title={`No invoices in ${month}`}
              note="Create an invoice for a customer"
              href="/invoice"
            />
          )}
        </div>
      </div>

      {/* Learn more about e-commerce (Product Style Blog Grid) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-bold text-lg flex items-center gap-2">
            <BookOpen size={20} className="text-primary shrink-0" aria-hidden />
            Learn more about e-commerce
          </h3>
          <Link href="/blogs" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
            View all blogs <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {ecommerceBlogs.map(blog => (
            <div
              key={blog.id}
              className="bg-card rounded-card border border-border overflow-hidden group transition-all duration-300 hover:shadow-card hover:border-primary/40 flex flex-col h-full"
            >
              <Link href="/blogs" className="block relative aspect-[4/3] bg-muted overflow-hidden">
                <ProductMedia
                  src={blog.image}
                  alt={blog.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  className={`absolute top-2 left-2 px-2 py-0.5 rounded-pill text-[10px] uppercase font-bold tracking-wide ${blog.tagClass}`}
                >
                  {blog.tag}
                </span>
              </Link>
              <div className="p-4 flex flex-col flex-1 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                  <span>{blog.category}</span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} /> {blog.readTime}
                  </span>
                </div>
                <Link href="/blogs" className="block">
                  <h4 className="font-heading font-semibold text-sm leading-snug line-clamp-2 text-foreground hover:text-primary transition-colors">
                    {blog.title}
                  </h4>
                </Link>
                <p className="text-xs text-muted-foreground line-clamp-2 flex-1 leading-relaxed">{blog.excerpt}</p>
                <div className="pt-2">
                  <Link
                    href="/blogs"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-accent-hover transition-colors"
                  >
                    Read article <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
