/**
 * lib/supabase/public.ts
 *
 * Purpose: builds a Supabase client for READ-ONLY, public data (the fruit
 * list). It uses the public "anon" key and does not read cookies, so it is
 * safe to call inside cached functions (`"use cache"`). The database's Row
 * Level Security rules decide what this client may see: only reading fruits.
 *
 * The signed-in (admin) client, which needs cookies, will be added in Phase 2.
 */

// Official Supabase client library.
import { createClient } from "@supabase/supabase-js";

// Returns a new Supabase client that acts as an anonymous visitor.
export function createPublicClient() {
  // Project URL and public key come from .env.local (see that file).
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Supabase's newer dashboard calls the public key the "publishable" key;
  // the older name is "anon". Accept either so both setups work.
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Fail early with a clear message if the settings are missing, instead of
  // a confusing network error later.
  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Fill them in .env.local and restart the dev server.",
    );
  }

  // Create the client; no session is kept because visitors are anonymous.
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
