/**
 * proxy.ts
 *
 * Purpose: runs before every /admin request (Next.js 16 calls this file
 * "proxy"; it used to be "middleware"). It does two things:
 *   1. Refreshes the admin's sign-in session cookies so they do not expire
 *      while the admin is working.
 *   2. Sends visitors who are not signed in to /admin/login.
 * This is only the first lock: lib/admin.ts re-checks that the user is really
 * an admin on every page and action, and the database enforces it again.
 */

// Builds a Supabase client that can read and update cookies inside a proxy.
import { createServerClient } from "@supabase/ssr";
// Next.js request/response helpers.
import { NextResponse, type NextRequest } from "next/server";

// The proxy function Next.js calls for every request matched below.
export async function proxy(request: NextRequest) {
  // Start with "let the request continue"; cookies may be added to it.
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    {
      cookies: {
        // Read the cookies sent by the browser.
        getAll() {
          return request.cookies.getAll();
        },
        // Write refreshed cookies onto both the request and the response.
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Ask Supabase who is signed in (this also refreshes an old session).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Not signed in and not already on the login page: go to the login page.
  const isLoginPage = request.nextUrl.pathname === "/admin/login";
  if (!user && !isLoginPage) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return response;
}

// Only run for the admin area; the public store is untouched.
export const config = {
  matcher: ["/admin/:path*"],
};
