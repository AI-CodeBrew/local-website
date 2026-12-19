import posthog from "posthog-js";

/** Where the site forwards PostHog traffic (see `rewrites` in next.config.ts, which repeats this path). */
export const POSTHOG_PATH = "/lbx";

/** The actions we count in PostHog, and what is sent with each. Never add names, phone numbers, emails or addresses. */
type AnalyticsEvents = {
  product_searched: { query: string; results: number };
  product_viewed: { product_id: string; product_name: string; category: string; price: number; in_stock: boolean };
  product_added_to_cart: { product_id: string; product_name: string; price: number; quantity: number; value: number };
  checkout_started: { value: number; products: number; pieces: number };
  order_placed: {
    order_id: string;
    value: number;
    discount: number;
    products: number;
    pieces: number;
    payment_method: string;
    currency: "PKR";
  };
  product_requested: { product: string; quantity: number };
  signed_up: { needs_email_confirmation: boolean };
  whatsapp_clicked: { opens: "group" | "chat" };
};

/** Counts an action in PostHog. Does nothing when PostHog isn't set up. */
export function track<E extends keyof AnalyticsEvents>(event: E, properties: AnalyticsEvents[E]): void {
  if (posthog.__loaded) posthog.capture(event, properties);
}

export function isAdminPath(path: string): boolean {
  return path === "/admin" || path.startsWith("/admin/");
}

// Pages with nothing personal in their text. Anywhere else (checkout, orders, profile, a page added
// later) recordings show the layout with the words hidden, because names, phone numbers and addresses
// are part of the page there. Personal details on the pages listed here carry the "ph-no-capture" class.
const OPEN_PAGES = [
  "/products",
  "/catalogue",
  "/product",
  "/favourites",
  "/sourcing",
  "/how-it-works",
  "/blogs",
  "/faqs",
  "/login",
  "/apply",
  "/privacy",
  "/terms",
  "/refund-policy",
  "/return-policy",
  "/shipping-policy",
];

/** Whether the text on this page must stay out of PostHog. */
export function hidesText(path: string): boolean {
  return path !== "/" && !OPEN_PAGES.some(page => path === page || path.startsWith(`${page}/`));
}
