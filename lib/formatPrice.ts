/**
 * lib/formatPrice.ts
 *
 * Purpose: small helper that turns a numeric price into a display string
 * such as "$4.50", so every page shows prices in the same format.
 */

// Converts a price in US dollars (e.g. 4.5) into a string (e.g. "$4.50").
export function formatPrice(price: number): string {
  // `toFixed(2)` always keeps exactly two decimal places (4.5 -> "4.50"),
  // then we put the dollar sign in front.
  return `$${price.toFixed(2)}`;
}
