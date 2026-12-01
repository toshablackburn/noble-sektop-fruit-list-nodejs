"use client";

/**
 * components/SiteHeader.tsx
 *
 * Purpose: the bar at the top of every page. It has a link back to the front
 * page and a CART link (with the number of items) that goes to the checkout.
 *
 * "use client" is needed because the cart count comes from React state.
 */

// Next.js link component: navigates between pages without a full reload.
import Link from "next/link";
// Reads the cart so the header can show how many items are in it, plus the
// shopper's budget and how much of it is left.
import { useCart } from "@/context/CartContext";
// Formats a number like 13.5 as "$13.50".
import { formatPrice } from "@/lib/formatPrice";

// The header component, rendered once in app/layout.tsx.
export default function SiteHeader() {
  // Item count, cart cost, the budget (with its setter), and the preview of
  // what the product page's quantity picker has selected but not added yet.
  const { totalCount, totalCents, pendingCents, pendingCount, budget, setBudget } =
    useCart();
  // Money left in cents: budget minus cart cost minus the selected-but-not-
  // yet-added amount (negative = over budget).
  const leftCents =
    budget === null ? null : Math.round(budget * 100) - totalCents - pendingCents;
  // Note: on /admin pages this header is hidden by a CSS rule in
  // app/globals.css (the admin panel has its own top bar). It is done in CSS
  // because reading the URL here would break the production build.

  return (
    // `site-header` class styles the bar.
    <header className="site-header">
      {/* Link back to the front page */}
      <Link href="/" className="site-header-home">
        Exotic Fruit Store
      </Link>
      {/* Right side: budget box, how much is left, and the cart link. */}
      <div className="site-header-right">
        {/* Budget: how much the shopper wants to spend at most. Empty = none. */}
        <label className="budget">
          <span>Budget $</span>
          <input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            className="budget-input"
            aria-label="Maximum amount you want to spend, in dollars"
            // Show an empty box when no budget is set.
            value={budget ?? ""}
            onChange={(event) => {
              const text = event.target.value;
              // Empty box clears the budget; otherwise keep a number of 0 or more.
              setBudget(text === "" ? null : Math.max(0, Number(text)));
            }}
          />
        </label>
        {/* Only shown once a budget is set. Left = plain bold text, over = red slab. */}
        {leftCents !== null && (
          <span
            className={leftCents < 0 ? "budget-over" : "budget-left"}
            role="status"
          >
            {leftCents < 0
              ? `Over by ${formatPrice(-leftCents / 100)}`
              : `Left: ${formatPrice(leftCents / 100)}`}
            {/* Say so when part of the amount is only a selection, not in the cart yet. */}
            {pendingCount > 0 && ` (incl. ${pendingCount} selected)`}
          </span>
        )}
        {/* Cart link: goes straight to checkout; `button` class gives it the
            same look (and drop shadow) as the other buttons. */}
        <Link href="/checkout" className="button cart-link">
          Cart ({totalCount})
        </Link>
      </div>
    </header>
  );
}
