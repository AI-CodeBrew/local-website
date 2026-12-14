"""Order quantity rules, checked server-side so they hold for every client
(website, mobile app, direct API calls) — the website's quantity box
(frontend/src/components/QtyInput.tsx) applies the same numbers."""

import logging

from supabase import Client

log = logging.getLogger(__name__)

# Lowest quantity a member can order of any product.
MIN_ORDER_QTY = 30
# Upper limit per item, to catch typos.
MAX_ORDER_QTY = 99_999


def min_qty_for(moq) -> int:
    """A product's minimum: its own MOQ, but never below MIN_ORDER_QTY."""
    try:
        moq = int(moq or 0)
    except (TypeError, ValueError):
        moq = 0
    return max(MIN_ORDER_QTY, moq)


def _parse_qty(value) -> int | None:
    """Whole-number quantity from JSON (int, whole float or digit string), else None."""
    if isinstance(value, bool):  # bool is an int subclass
        return None
    if isinstance(value, int):
        return value
    if isinstance(value, float) and value.is_integer():
        return int(value)
    if isinstance(value, str) and value.strip().isdigit():
        return int(value.strip())
    return None


def _fetch_products(db: Client, product_ids: list[str]) -> dict[str, dict]:
    if not product_ids:
        return {}
    try:
        res = db.table("products").select("id, name, moq").in_("id", product_ids).execute()
    except Exception:  # e.g. a malformed id; the 30-pc floor below still applies
        log.exception("Could not look up product MOQs for order validation")
        return {}
    return {str(p.get("id")): p for p in (res.data or [])}


def validate_order_items(db: Client, items) -> str | None:
    """Return a member-facing error if any item's quantity breaks the rules, else None.

    Each item's quantity (``qty``, or ``quantity``) must be a whole number from
    the product's minimum (min_qty_for its MOQ) up to MAX_ORDER_QTY. Products
    that can't be found still get the MIN_ORDER_QTY floor.
    """
    if not isinstance(items, list):
        return "Order items must be a list."

    product_ids = sorted({str(i.get("productId")) for i in items if isinstance(i, dict) and i.get("productId")})
    products = _fetch_products(db, product_ids)

    for item in items:
        if not isinstance(item, dict):
            return "Invalid order item."
        product = products.get(str(item.get("productId")), {})
        name = item.get("name") or product.get("name") or "an item"
        qty = _parse_qty(item.get("qty", item.get("quantity")))
        if qty is None:
            return f"Invalid quantity for {name}."
        minimum = min_qty_for(product.get("moq"))
        if qty < minimum:
            return f"Minimum order is {minimum} pcs for {name} (you have {qty})."
        if qty > MAX_ORDER_QTY:
            return f"Maximum is {MAX_ORDER_QTY:,} pcs per item for {name}."
    return None
