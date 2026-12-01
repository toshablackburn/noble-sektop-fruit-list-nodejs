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
// Tells us which page is showing, so the header can hide itself on /admin.
import { usePathname } from "next/navigation";
// Reads the cart so the header can show how many items are in it.
import { useCart } from "@/context/CartContext";

// The header component, rendered once in app/layout.tsx.
export default function SiteHeader() {
  // Only the total number of items is needed here.
  const { totalCount } = useCart();
  // The admin panel has its own top bar, so the store header is hidden there.
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    // `site-header` class styles the bar.
    <header className="site-header">
      {/* Link back to the front page */}
      <Link href="/" className="site-header-home">
        Exotic Fruit Store
      </Link>
      {/* Cart link: goes straight to checkout; `button` class gives it the
          same look (and drop shadow) as the other buttons. */}
      <Link href="/checkout" className="button cart-link">
        Cart ({totalCount})
      </Link>
    </header>
  );
}
