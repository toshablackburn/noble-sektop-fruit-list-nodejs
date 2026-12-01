/**
 * lib/supabase/server.ts
 *
 * Purpose: builds a Supabase client for SERVER code that acts as the person
 * who is signed in (it reads the sign-in session from the request cookies).
 * The admin panel uses it so the database's Row Level Security rules see the
 * real admin user and allow (or refuse) each change.
 *
 * Do not use it inside `"use cache"` functions: it reads cookies. Public,
 * cached reads use lib/supabase/public.ts instead.
 */

// Creates a Supabase client that knows how to read and write auth cookies.
import { createServerClient } from "@supabase/ssr";
// Next.js helper that gives access to the current request's cookies.
import { cookies } from "next/headers";

// Returns a Supabase client tied to the current request's session.
export async function createServerSupabase() {
  // The cookie store of the request being handled (async in this Next.js).
  const cookieStore = await cookies();

  // Same project URL and public key as the public client.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Fail early with a clear message when the settings are missing.
  if (!url || !key) {
    throw new Error("Missing Supabase settings in .env.local.");
  }

  return createServerClient(url, key, {
    cookies: {
      // Hand Supabase every cookie so it can find the session.
      getAll() {
        return cookieStore.getAll();
      },
      // Let Supabase refresh the session cookies.
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot set cookies; that is fine because
          // proxy.ts already refreshes the session on every request.
        }
      },
    },
  });
}
