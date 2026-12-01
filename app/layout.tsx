/**
 * app/layout.tsx
 *
 * Purpose: the root layout that wraps every page in the app. It renders the
 * <html> and <body> tags once, sets the page title shown in the browser tab,
 * loads the global stylesheet (app/globals.css), provides the shopping cart to
 * every page, and shows the site header (home link and cart link).
 */

// Type for the metadata object (title, description) Next.js puts in <head>.
import type { Metadata } from "next";
// Global stylesheet applied to every page; importing it here loads it once.
import "./globals.css";
// Shares the in-memory shopping cart with every page below it.
import { CartProvider } from "@/context/CartContext";
// The bar at the top of every page.
import SiteHeader from "@/components/SiteHeader";

// Title and description used for the browser tab and search engines.
export const metadata: Metadata = {
  title: "Exotic Fruit Store",
  description: "Exotic fruits from around the world.",
};

// The root layout. `children` is whichever page is currently being shown;
// `LayoutProps<"/">` is a type Next.js generates for the root layout.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // `lang="en"` tells browsers and screen readers the page language.
    <html lang="en">
      <body>
        {/* The cart provider wraps everything so the header and every page
            can read and change the cart. */}
        <CartProvider>
          {/* Header shown at the top of every page */}
          <SiteHeader />
          {/* The current page is rendered here. */}
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
