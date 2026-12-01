/**
 * app/layout.tsx
 *
 * Purpose: the root layout that wraps every page in the app. It renders the
 * <html> and <body> tags once and sets the page title shown in the browser tab.
 * It also loads the global stylesheet (app/globals.css), which is currently
 * empty of rules until the look of the site is decided.
 */

// Type for the metadata object (title, description) Next.js puts in <head>.
import type { Metadata } from "next";
// Global stylesheet applied to every page; importing it here loads it once.
import "./globals.css";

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
      {/* The current page is rendered inside the body. */}
      <body>{children}</body>
    </html>
  );
}
