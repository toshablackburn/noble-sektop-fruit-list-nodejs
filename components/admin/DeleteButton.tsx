"use client";

/**
 * components/admin/DeleteButton.tsx
 *
 * Purpose: a "Delete" button for one fruit. Clicking it opens a confirmation
 * popup that asks "Are you sure?". Nothing is deleted until the admin clicks
 * the red Delete button inside the popup. Cancel, the X in the corner, the
 * Esc key, or a click on the dark background all close the popup and leave
 * the fruit (and the page) exactly as they were.
 *
 * It is a client component because it opens and closes the popup in the
 * browser. The actual deleting is done by the `deleteFruit` server action.
 */

// useRef gives us a handle on the <dialog> element to open and close it.
import { useRef } from "react";
// Tells the submit button whether the form is currently being sent.
import { useFormStatus } from "react-dom";
// The server action that deletes the fruit (admin-only, see actions.ts).
import { deleteFruit } from "@/app/admin/actions";

// The red Delete button inside the popup. It must be its own component
// because useFormStatus only works inside a <form>'s children.
function ConfirmDeleteButton() {
  // `pending` is true while the delete request is running.
  const { pending } = useFormStatus();
  return (
    <button className="admin-btn admin-btn-danger-solid" disabled={pending}>
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}

// `id` is the fruit to delete (sent to the server action in a hidden field).
export default function DeleteButton({ id }: { id: number }) {
  // Handle on the popup so the buttons below can open and close it.
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      {/* The small Delete button in the table row: only opens the popup. */}
      <button
        type="button"
        className="admin-btn admin-btn-danger"
        onClick={() => dialogRef.current?.showModal()}
      >
        Delete
      </button>

      {/* The popup. showModal() dims the page and traps keyboard focus; the
          Esc key closes it automatically. Clicking the dark area outside the
          box (the click lands on the <dialog> itself) also closes it. */}
      <dialog
        ref={dialogRef}
        className="admin-dialog"
        aria-labelledby={`delete-title-${id}`}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        {/* X in the upper right: cancels without deleting anything. */}
        <button
          type="button"
          className="admin-dialog-x"
          aria-label="Cancel"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>

        <h2 id={`delete-title-${id}`}>Are you sure?</h2>

        {/* Submitting this form runs the deleteFruit server action. */}
        <form action={deleteFruit} className="admin-dialog-actions">
          {/* The action reads the id from this hidden field. */}
          <input type="hidden" name="id" value={id} />
          {/* Cancel: closes the popup, nothing is sent to the server. */}
          <button
            type="button"
            className="admin-btn"
            autoFocus
            onClick={() => dialogRef.current?.close()}
          >
            Cancel
          </button>
          <ConfirmDeleteButton />
        </form>
      </dialog>
    </>
  );
}
