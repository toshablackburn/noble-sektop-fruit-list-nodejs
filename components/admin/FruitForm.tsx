"use client";

/**
 * components/admin/FruitForm.tsx
 *
 * Purpose: the form used to add a fruit and to edit one. When a `fruit` is
 * passed it edits that fruit (and sends its id); otherwise it creates a new
 * one. It previews the chosen picture before saving and shows any error the
 * server action returns, keeping what the admin typed.
 */

import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
// Server actions and their result type.
import { createFruit, updateFruit, type FormState } from "@/app/admin/actions";
// The shared fruit type.
import type { Fruit } from "@/data/fruits";

// Starting state: no error yet.
const initial: FormState = {};

export default function FruitForm({ fruit }: { fruit?: Fruit }) {
  // Editing when a fruit was given, creating otherwise.
  const [state, formAction, pending] = useActionState(
    fruit ? updateFruit : createFruit,
    initial,
  );
  // Picture shown in the preview: a freshly chosen file, else the saved one.
  const [preview, setPreview] = useState<string | null>(null);
  const shownImage = preview ?? (fruit?.image || null);

  // After a failed save, show what was typed; otherwise the saved values.
  const v = state.values;
  const value = (key: string, fallback: string) => v?.[key] ?? fallback;

  return (
    <form action={formAction} className="admin-card admin-form">
      {fruit && <input type="hidden" name="id" value={fruit.id} />}

      <label className="admin-field">
        <span>Name</span>
        <input name="name" required defaultValue={value("name", fruit?.name ?? "")} />
      </label>
      <label className="admin-field">
        <span>Origin</span>
        <input name="origin" defaultValue={value("origin", fruit?.origin ?? "")} />
      </label>
      <label className="admin-field">
        <span>Short description (front page card)</span>
        <textarea name="description" rows={2} defaultValue={value("description", fruit?.description ?? "")} />
      </label>
      <label className="admin-field">
        <span>Details (product page)</span>
        <textarea name="details" rows={5} defaultValue={value("details", fruit?.details ?? "")} />
      </label>
      <label className="admin-field">
        <span>Price (USD)</span>
        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          required
          defaultValue={value("price", fruit ? String(fruit.price) : "")}
        />
      </label>
      <label className="admin-field">
        <span>Quantity in stock (0 = out of stock)</span>
        <input
          name="quantity"
          type="number"
          min="0"
          step="1"
          required
          defaultValue={value("quantity", fruit ? String(fruit.quantity) : "0")}
        />
      </label>
      <label className="admin-check">
        <input
          name="in_stock"
          type="checkbox"
          defaultChecked={v ? v.in_stock === "on" : (fruit?.listedInStock ?? true)}
        />
        <span>In stock (also needs a quantity above 0)</span>
      </label>

      <div className="admin-field">
        <span>Picture (JPG, PNG, WebP or GIF, up to 5 MB)</span>
        {shownImage && (
          <Image src={shownImage} alt="" width={120} height={120} className="admin-preview" unoptimized />
        )}
        <input
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          // Show the chosen file straight away (local preview only).
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview(file ? URL.createObjectURL(file) : null);
          }}
        />
        {fruit && <small>Leave empty to keep the current picture.</small>}
      </div>

      {state.error && <p className="admin-error" role="alert">{state.error}</p>}

      <div className="admin-actions">
        <button className="admin-btn admin-btn-primary" disabled={pending}>
          {pending ? "Saving…" : fruit ? "Save changes" : "Add fruit"}
        </button>
        <Link href="/admin" className="admin-btn">Cancel</Link>
      </div>
    </form>
  );
}
