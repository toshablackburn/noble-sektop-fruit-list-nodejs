/**
 * app/admin/(panel)/fruits/new/page.tsx
 *
 * Purpose: the "Add fruit" page (/admin/fruits/new).
 */

import FruitForm from "@/components/admin/FruitForm";

export default function NewFruitPage() {
  return (
    <>
      <div className="admin-head"><h1>Add fruit</h1></div>
      <FruitForm />
    </>
  );
}
