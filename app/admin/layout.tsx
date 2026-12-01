/**
 * app/admin/layout.tsx
 *
 * Purpose: wraps every /admin page in a container with the class `admin`.
 * All admin styles in app/globals.css are scoped under `.admin`, so the
 * modern admin look never leaks into the public (brutalist) store.
 */

import type { Metadata } from "next";

// Admin pages should not be indexed by search engines.
export const metadata: Metadata = {
  title: "Admin · Exotic Fruit Store",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="admin">{children}</div>;
}
