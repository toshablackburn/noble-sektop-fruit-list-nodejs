"use client";

/**
 * components/admin/LoginForm.tsx
 *
 * Purpose: the email + password form on /admin/login. It runs in the browser
 * (client component) so it can show the error message returned by the
 * `signIn` server action without a full page reload.
 */

// useActionState connects a form to a server action and its result.
import { useActionState } from "react";
// The server action that checks the credentials.
import { signIn, type FormState } from "@/app/admin/actions";

// Starting state: no error yet.
const initial: FormState = {};

export default function LoginForm() {
  // `state.error` holds the latest message; `pending` is true while signing in.
  const [state, formAction, pending] = useActionState(signIn, initial);

  return (
    <form action={formAction} className="admin-card admin-login">
      <h1>Admin sign in</h1>
      <label className="admin-field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="admin-field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {/* role="alert" makes screen readers announce the error. */}
      {state.error && <p className="admin-error" role="alert">{state.error}</p>}
      <button className="admin-btn admin-btn-primary" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
