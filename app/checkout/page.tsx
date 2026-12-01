/**
 * app/checkout/page.tsx
 *
 * Purpose: the checkout page ("/checkout"), reached by clicking the CART link
 * in the header. The page itself is a small Server Component; all the
 * interactive parts (cart items, quantities, card form) live in the
 * CheckoutView client component.
 *
 * DEMO ONLY: no real payment is processed (see CheckoutView).
 */

// Type for the page's <head> information.
import type { Metadata } from "next";
// The interactive checkout (cart items + card form).
import CheckoutView from "@/components/CheckoutView";

// Browser-tab title for this page.
export const metadata: Metadata = {
  title: "Checkout | Exotic Fruit Store",
};

// The checkout page component.
export default function CheckoutPage() {
  return (
    // `checkout` class centers and spaces the content.
    <main className="checkout">
      {/* Page title; reuses the site-title look */}
      <h1 className="site-title">Checkout</h1>
      {/* Cart items and card form */}
      <CheckoutView />
    </main>
  );
}
