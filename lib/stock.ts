/**
 * lib/stock.ts
 *
 * Purpose: one shared place for the "how much is left" wording, so the front
 * page and the product page always say the same thing.
 */

// Fruits with this many left (or fewer) show "Only N left".
export const LOW_STOCK_THRESHOLD = 5;

// What the store shows for a fruit's availability:
//   "Out of stock"  - not for sale (box unticked or none left)
//   "Only N left"   - running low (N is 5 or fewer)
//   "N in stock"    - plenty left; the exact number is always shown
export function stockText(fruit: { inStock: boolean; quantity: number }): string {
  // Not for sale (box unticked or none left).
  if (!fruit.inStock) return "Out of stock";
  // Running low: tell customers exactly how many are left.
  if (fruit.quantity <= LOW_STOCK_THRESHOLD) return `Only ${fruit.quantity} left`;
  // Plenty left: still tell the customer exactly how many are available.
  return `${fruit.quantity} in stock`;
}
