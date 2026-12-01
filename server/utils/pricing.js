// Single source of truth for shipping rules. The cart API returns
// these numbers and the checkout page displays them, so the price a
// shopper sees is always the price that gets saved on the order.
export const FREE_SHIPPING_THRESHOLD = 2000;
export const FLAT_SHIPPING_FEE = 99;

export function calculateShipping(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
}

export const MAX_QUANTITY_PER_LINE = 10;

export const PAYMENT_METHODS = ["Cash on Delivery", "Card (mock)", "UPI (mock)"];
