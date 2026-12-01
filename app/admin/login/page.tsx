/**
 * app/admin/login/page.tsx
 *
 * Purpose: the sign-in page for admins (/admin/login). The form itself lives
 * in components/admin/LoginForm.tsx.
 */

import LoginForm from "@/components/admin/LoginForm";

export default function LoginPage() {
  return (
    <main className="admin-center">
      <LoginForm />
    </main>
  );
}
