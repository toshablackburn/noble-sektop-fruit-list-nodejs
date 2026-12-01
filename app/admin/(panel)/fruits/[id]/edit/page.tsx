/**
 * app/admin/(panel)/fruits/[id]/edit/page.tsx
 *
 * Purpose: the "Edit fruit" page (/admin/fruits/<id>/edit). Loads the fruit
 * and shows the shared form filled in; shows the 404 page for unknown ids.
 */

import { notFound } from "next/navigation";
import { getFruitForAdmin } from "@/lib/admin";
import FruitForm from "@/components/admin/FruitForm";

export default async function EditFruitPage({ params }: PageProps<"/admin/fruits/[id]/edit">) {
  // `params` is a Promise in this Next.js version.
  const { id } = await params;
  const fruit = await getFruitForAdmin(Number(id));
  if (!fruit) notFound();

  return (
    <>
      <div className="admin-head"><h1>Edit {fruit.name}</h1></div>
      {/* `key` resets the form's state if the fruit changes. */}
      <FruitForm key={fruit.id} fruit={fruit} />
    </>
  );
}
