import type { Order, Product } from "@/data/mockData";
import type { ManualInvoiceRecord } from "@/lib/api/manualInvoicesApi";

/** Cancelled orders and failed payments never count as money spent. */
function counts(o: Order): boolean {
  return o.orderStatus !== "cancelled" && o.paymentStatus !== "failed";
}

function sameMonth(iso: string | undefined, now: Date): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);

export interface OrderStats {
  spentThisMonth: number;
  ordersThisMonth: number;
  activeOrders: number;
  processing: number;
  dispatched: number;
  awaitingPayment: number;
  awaitingPaymentAmount: number;
}

export function orderStats(orders: Order[], now: Date): OrderStats {
  const s: OrderStats = {
    spentThisMonth: 0,
    ordersThisMonth: 0,
    activeOrders: 0,
    processing: 0,
    dispatched: 0,
    awaitingPayment: 0,
    awaitingPaymentAmount: 0,
  };
  for (const o of orders) {
    if (counts(o) && sameMonth(o.createdAt, now)) {
      s.spentThisMonth += num(o.total);
      s.ordersThisMonth += 1;
    }
    if (o.orderStatus === "processing") s.processing += 1;
    if (o.orderStatus === "dispatched") s.dispatched += 1;
    if (o.orderStatus !== "cancelled" && o.paymentStatus === "pending") {
      s.awaitingPayment += 1;
      s.awaitingPaymentAmount += num(o.total);
    }
  }
  s.activeOrders = s.processing + s.dispatched;
  return s;
}

export interface Savings {
  saved: number;
  /** Pieces whose product is still in the catalogue, i.e. the pieces the saving is based on. */
  pieces: number;
}

/**
 * What the member saved against the market, across all their orders:
 * pieces × (product's market rate − price they paid).
 * Orders only store the price paid, so the market rate is today's rate from the
 * catalogue. Products no longer in the catalogue are left out.
 */
export function savingsVsMarket(orders: Order[], products: Product[]): Savings {
  const marketRate = new Map(products.map(p => [p.id, num(p.marketRate)]));
  let saved = 0;
  let pieces = 0;
  for (const o of orders) {
    if (!counts(o)) continue;
    for (const it of o.items ?? []) {
      const rate = marketRate.get(it.productId);
      if (rate == null) continue;
      const qty = num(it.qty);
      pieces += qty;
      saved += qty * Math.max(0, rate - num(it.pricePerPc));
    }
  }
  return { saved: Math.round(saved), pieces };
}

export interface InvoiceStats {
  invoicedThisMonth: number;
  invoicesThisMonth: number;
  unpaidThisMonth: number;
}

export function invoiceStats(invoices: ManualInvoiceRecord[], now: Date): InvoiceStats {
  const s: InvoiceStats = { invoicedThisMonth: 0, invoicesThisMonth: 0, unpaidThisMonth: 0 };
  for (const inv of invoices) {
    if (!sameMonth(inv.createdAt, now) || inv.paymentStatus === "failed") continue;
    s.invoicedThisMonth += num(inv.total);
    s.invoicesThisMonth += 1;
    if (inv.paymentStatus === "pending") s.unpaidThisMonth += 1;
  }
  return s;
}

export function greetingFor(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}

export const rupees = (n: number) => `Rs ${Math.round(n).toLocaleString()}`;

export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
