/**
 * app/admin/(panel)/layout.tsx
 *
 * Purpose: layout for every signed-in admin page. `(panel)` is a route group:
 * it does not appear in the URL, it just keeps the login page (which must be
 * reachable while signed out) outside this guard.
 * It checks the visitor is an admin, then shows the top bar with a sign-out
 * button above the page. The check reads cookies, so it sits inside <Suspense>
 * (required by Cache Components).
 */

import { Suspense } from "react";
import Link from "next/link";
// Waits for a real request before continuing (opts out of prerendering).
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { signOut } from "@/app/admin/actions";

// Runs the admin check, then renders the bar and the page.
async function Gate({ children }: { children: React.ReactNode }) {
  // Marks this as request-time work: the sign-in check uses the current time,
  // which Next.js refuses to prerender (see the Date.now() message).
  await connection();
  // Redirects to /admin/login when the visitor is not an admin.
  await requireAdmin();
  return (
    <>
      <header className="admin-bar">
        <Link href="/admin" className="admin-brand">Fruit Admin</Link>
        <div className="admin-bar-links">
          <Link href="/" target="_blank">View store ↗</Link>
          <form action={signOut}>
            <button className="admin-btn">Sign out</button>
          </form>
        </div>
      </header>
      <main className="admin-main">{children}</main>
    </>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="admin-loading">Loading…</p>}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
