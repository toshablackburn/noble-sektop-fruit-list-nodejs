/**
 * data/fruits.ts
 *
 * Purpose: the single place the app gets fruit data from. It defines the
 * `Fruit` type used everywhere and two functions that read fruits from the
 * Supabase Postgres database (`fruits` table, see supabase/schema.sql).
 *
 * Why it lives here: pages import `getFruits` and `getFruitById` from this
 * file only, so database details (column names, caching) stay in one place.
 */

// Tells Next.js how long to keep results and lets us name them for refreshing.
import { cacheLife, cacheTag } from "next/cache";
// Builds a read-only Supabase client for anonymous visitors.
import { createPublicClient } from "@/lib/supabase/public";

// Describes the shape of one fruit in the store (as the pages use it).
export type Fruit = {
  // Unique identifier; used as the React `key` and in the product page URL
  // (for example /fruits/3).
  id: number;
  // Display name of the fruit, e.g. "Dragon Fruit".
  name: string;
  // Country or region the fruit is grown in / imported from.
  origin: string;
  // Short sentence or two describing the taste and look of the fruit
  // (shown on the front page card).
  description: string;
  // Longer, descriptive product detail (taste, how to eat it, how to store
  // it); shown on the product page.
  details: string;
  // Image location: a site path such as "/fruits/mango.svg".
  image: string;
  // Price in US dollars as a plain number (4.5 means $4.50). Formatted for
  // display by `formatPrice` in lib/formatPrice.ts.
  price: number;
  // Whether the fruit can be bought RIGHT NOW: the admin's "In stock" box is
  // ticked AND at least one is left (quantity above zero). Shown to customers.
  inStock: boolean;
  // How many are left in stock (set by the admin).
  quantity: number;
  // The admin's own "In stock" checkbox, before the quantity is considered.
  // Only the admin edit form needs this.
  listedInStock: boolean;
  // True when the admin has archived the fruit (hidden from the store, kept
  // in the database so it can be restored). Archived fruits never reach the
  // public pages, only the admin panel.
  archived: boolean;
};

// Describes one row exactly as the database returns it (snake_case columns).
export type FruitRow = {
  id: number;
  name: string;
  origin: string;
  description: string;
  details: string;
  image_url: string;
  price: number;
  in_stock: boolean;
  quantity: number;
  archived: boolean;
};

// The database columns we ask for (everything the pages need).
export const COLUMNS = "id, name, origin, description, details, image_url, price, in_stock, quantity, archived";

// Converts a database row into the `Fruit` shape the pages use.
export function toFruit(row: FruitRow): Fruit {
  return {
    id: row.id,
    name: row.name,
    origin: row.origin,
    description: row.description,
    details: row.details,
    // Database column `image_url` becomes the `image` field.
    image: row.image_url,
    // `numeric` can arrive as a string in some setups, so force a number.
    price: Number(row.price),
    // For sale only if the admin box is ticked and something is left.
    inStock: row.in_stock && row.quantity > 0,
    quantity: row.quantity,
    // The raw checkbox value, used by the admin edit form.
    listedInStock: row.in_stock,
    archived: row.archived,
  };
}

// Returns every fruit, oldest first (the same order as the old mock list).
export async function getFruits(): Promise<Fruit[]> {
  // Cache the result so the database is not hit on every visit.
  "use cache";
  // Tag it "fruits" so the admin panel can refresh it after an edit (Phase 2).
  cacheTag("fruits");
  // Re-check the database at least every few minutes.
  cacheLife("minutes");

  const { data, error } = await createPublicClient()
    .from("fruits1")
    .select(COLUMNS)
    // Archived fruits are hidden from the store.
    .eq("archived", false)
    .order("id", { ascending: true });

  // Surface database problems instead of silently showing an empty store.
  if (error) throw new Error(`Could not load fruits: ${error.message}`);
  return (data as FruitRow[]).map(toFruit);
}

// Finds one fruit by its id, or returns undefined when there is no such fruit.
// Used by the product page.
export async function getFruitById(id: number): Promise<Fruit | undefined> {
  // Same caching setup as getFruits; the id is part of the cache key.
  "use cache";
  cacheTag("fruits");
  cacheLife("minutes");

  // A non-numeric URL like /fruits/abc gives NaN: treat it as "not found".
  if (!Number.isInteger(id)) return undefined;

  const { data, error } = await createPublicClient()
    .from("fruits1")
    .select(COLUMNS)
    .eq("id", id)
    // An archived fruit counts as "not found" on the public product page.
    .eq("archived", false)
    // maybeSingle returns null (not an error) when no row matches.
    .maybeSingle();

  if (error) throw new Error(`Could not load fruit ${id}: ${error.message}`);
  return data ? toFruit(data as FruitRow) : undefined;
}
