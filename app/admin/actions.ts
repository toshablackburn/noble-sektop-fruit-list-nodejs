"use server";

/**
 * app/admin/actions.ts
 *
 * Purpose: the server actions behind the admin panel: sign in, sign out, and
 * create / update / delete a fruit. They run only on the server. Every
 * fruit action starts with requireAdmin(), so a non-admin can never change
 * data even by calling an action directly. The database's Row Level Security
 * rules are a second lock.
 */

// Refresh cached public pages after a change; redirect to another page.
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
// Admin guard and signed-in Supabase client factory.
import { requireAdmin } from "@/lib/admin";
import { createServerSupabase } from "@/lib/supabase/server";

// What a form action reports back to its form (an error message, if any).
// `values` echoes the typed text back, because React clears a form after an
// action runs and the admin should not have to retype everything on an error.
export type FormState = { error?: string; values?: Record<string, string> };

// Storage bucket created in supabase/schema.sql.
const BUCKET = "fruit-images";
// Allowed upload types (mapped to a file extension) and the size limit.
// SVG is deliberately excluded: uploaded SVGs can contain scripts.
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// ---- Sign in / sign out ---------------------------------------------------

// Signs an admin in with email and password.
export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  // One generic message so the form never reveals which part was wrong.
  if (error) return { error: "Invalid email or password." };

  // Signed in, but are they an admin? If not, sign them straight back out.
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { error: "Invalid email or password." };
  }

  redirect("/admin");
}

// Signs the current admin out and returns to the login page.
export async function signOut() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---- Helpers --------------------------------------------------------------

// The text and number fields read from the form, already validated.
type FruitFields = {
  name: string;
  origin: string;
  description: string;
  details: string;
  price: number;
  in_stock: boolean;
  quantity: number;
};

// Collects the text fields of a submitted form (files are skipped).
function textValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

// Reads and validates the form's fields; returns an error message on bad input.
function readFields(formData: FormData): FruitFields | string {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return "Name is required.";
  const price = Number(formData.get("price"));
  if (!Number.isFinite(price) || price < 0 || price >= 1_000_000) {
    return "Price must be a number of 0 or more.";
  }
  // Quantity must be a whole number of 0 or more (0 = out of stock).
  const quantity = Number(formData.get("quantity"));
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 1_000_000) {
    return "Quantity must be a whole number of 0 or more.";
  }
  return {
    name,
    origin: String(formData.get("origin") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    details: String(formData.get("details") ?? "").trim(),
    // Round to cents so the database never gets odd decimals.
    price: Math.round(price * 100) / 100,
    // A checked checkbox sends "on"; an unchecked one sends nothing.
    in_stock: formData.get("in_stock") === "on",
    quantity,
  };
}

// Uploads the chosen picture to Storage; returns its public URL, or an error
// string, or null when no file was chosen.
async function uploadImage(
  supabase: Awaited<ReturnType<typeof requireAdmin>>,
  file: FormDataEntryValue | null,
): Promise<{ url: string } | { error: string } | null> {
  // No file chosen: browsers send an empty File object.
  if (!(file instanceof File) || file.size === 0) return null;
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return { error: "Image must be a JPG, PNG, WebP or GIF." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "Image must be under 5 MB." };

  // Random file name avoids collisions and guessing.
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
  });
  if (error) return { error: `Image upload failed: ${error.message}` };
  return { url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl };
}

// Deletes a previously uploaded picture. Images that are not in our bucket
// (like the starting /fruits/*.svg files) are left alone.
async function removeImage(
  supabase: Awaited<ReturnType<typeof requireAdmin>>,
  imageUrl: string,
) {
  const marker = `/${BUCKET}/`;
  const at = imageUrl.indexOf(marker);
  if (at === -1) return;
  await supabase.storage.from(BUCKET).remove([imageUrl.slice(at + marker.length)]);
}

// ---- Fruit actions --------------------------------------------------------

// Adds a new fruit.
export async function createFruit(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await requireAdmin();
  // Builds an error result that also keeps what the admin typed.
  const fail = (error: string): FormState => ({ error, values: textValues(formData) });
  const fields = readFields(formData);
  if (typeof fields === "string") return fail(fields);

  const upload = await uploadImage(supabase, formData.get("image"));
  if (upload && "error" in upload) return fail(upload.error);

  const { error } = await supabase
    .from("fruits1")
    .insert({ ...fields, image_url: upload?.url ?? "" });
  if (error) return fail(`Could not save: ${error.message}`);

  updateTag("fruits");
  redirect("/admin");
}

// Changes an existing fruit (the id comes from a hidden form field).
export async function updateFruit(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await requireAdmin();
  // Builds an error result that also keeps what the admin typed.
  const fail = (error: string): FormState => ({ error, values: textValues(formData) });
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return fail("Unknown fruit.");
  const fields = readFields(formData);
  if (typeof fields === "string") return fail(fields);

  // Remember the current picture so a replaced upload can be cleaned up.
  const { data: current } = await supabase
    .from("fruits1")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();
  if (!current) return fail("That fruit no longer exists.");

  const upload = await uploadImage(supabase, formData.get("image"));
  if (upload && "error" in upload) return fail(upload.error);

  const { error } = await supabase
    .from("fruits1")
    .update({ ...fields, ...(upload ? { image_url: upload.url } : {}) })
    .eq("id", id);
  if (error) return fail(`Could not save: ${error.message}`);

  // New picture saved: the old uploaded one is no longer needed.
  if (upload) await removeImage(supabase, current.image_url);

  updateTag("fruits");
  redirect("/admin");
}

// Deletes a fruit (and its uploaded picture).
export async function deleteFruit(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  const { data: current } = await supabase
    .from("fruits1")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("fruits1").delete().eq("id", id);
  if (error) throw new Error(`Could not delete: ${error.message}`);

  if (current) await removeImage(supabase, current.image_url);
  updateTag("fruits");
  redirect("/admin");
}

// Archives a fruit: hides it from the store but keeps it so it can be restored.
export async function archiveFruit(formData: FormData) {
  await setArchived(formData, true);
}

// Restores an archived fruit so it shows in the store again.
export async function restoreFruit(formData: FormData) {
  await setArchived(formData, false);
}

// Shared by archiveFruit and restoreFruit: flips the `archived` flag.
async function setArchived(formData: FormData, archived: boolean) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  const { error } = await supabase.from("fruits1").update({ archived }).eq("id", id);
  if (error) throw new Error(`Could not update fruit: ${error.message}`);

  // Refresh the public store, then return to the list (staying on the same tab).
  updateTag("fruits");
  redirect(archived ? "/admin" : "/admin?view=archived");
}
