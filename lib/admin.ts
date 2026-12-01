/**
 * lib/admin.ts
 *
 * Purpose: server-side helpers for the admin panel:
 *   - requireAdmin(): the guard every admin page and action calls. It makes
 *     sure the visitor is signed in AND listed in the `admins` table.
 *   - listFruitsForAdmin() / getFruitForAdmin(): fresh (uncached) reads of the
 *     fruit table so the admin always sees the latest data.
 */

// Redirects the browser to another page.
import { redirect } from "next/navigation";
// Waits for a real request first (opts out of prerendering; see below).
import { connection } from "next/server";
// Signed-in Supabase client (reads the session cookies).
import { createServerSupabase } from "@/lib/supabase/server";
// Shared fruit type and row-to-fruit converter used by the public store too.
import { COLUMNS, toFruit, type Fruit, type FruitRow } from "@/data/fruits";

// Confirms the current visitor is an admin; otherwise sends them to login.
// Returns the Supabase client (already signed in) for the caller to reuse.
export async function requireAdmin() {
  const supabase = await createServerSupabase();

  // Who is signed in? (getUser verifies the session with Supabase.)
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  // Ask the database's own is_admin() function (see supabase/schema.sql).
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) redirect("/admin/login");

  return supabase;
}

// All fruits, newest first, for the admin table.
export async function listFruitsForAdmin(): Promise<Fruit[]> {
  // The sign-in check uses the current time, which Next.js will not prerender.
  await connection();
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("fruits1")
    .select(COLUMNS)
    .order("id", { ascending: false });
  if (error) throw new Error(`Could not load fruits: ${error.message}`);
  return (data as FruitRow[]).map(toFruit);
}

// One fruit by id for the edit form, or undefined when it does not exist.
export async function getFruitForAdmin(id: number): Promise<Fruit | undefined> {
  // Non-numeric ids (like /admin/fruits/abc/edit) count as "not found".
  if (!Number.isInteger(id)) return undefined;
  // Same reason as in listFruitsForAdmin: request-time only.
  await connection();
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("fruits1")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load fruit ${id}: ${error.message}`);
  return data ? toFruit(data as FruitRow) : undefined;
}
