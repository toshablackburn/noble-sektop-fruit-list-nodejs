/**
 * app/admin/(panel)/page.tsx
 *
 * Purpose: the admin home (/admin): a table of every fruit with Edit and
 * Delete buttons and an "Add fruit" button.
 */

import Image from "next/image";
import Link from "next/link";
import { listFruitsForAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/formatPrice";
import DeleteButton from "@/components/admin/DeleteButton";

export default async function AdminHome() {
  // Fresh (uncached) list for the admin.
  const fruits = await listFruitsForAdmin();

  return (
    <>
      <div className="admin-head">
        <h1>Fruits <span className="admin-count">{fruits.length}</span></h1>
        <Link href="/admin/fruits/new" className="admin-btn admin-btn-primary">+ Add fruit</Link>
      </div>

      {fruits.length === 0 ? (
        <p className="admin-card">No fruits yet. Add the first one.</p>
      ) : (
        <div className="admin-card admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th></th><th>Name</th><th>Origin</th><th>Price</th><th>Stock</th><th></th>
              </tr>
            </thead>
            <tbody>
              {fruits.map((fruit) => (
                <tr key={fruit.id}>
                  <td>
                    {fruit.image ? (
                      <Image src={fruit.image} alt="" width={44} height={44} className="admin-thumb" unoptimized />
                    ) : (
                      <span className="admin-thumb admin-thumb-empty" />
                    )}
                  </td>
                  <td className="admin-strong">{fruit.name}</td>
                  <td>{fruit.origin}</td>
                  <td>{formatPrice(fruit.price)}</td>
                  <td>
                    <span className={`admin-badge ${fruit.inStock ? "admin-badge-ok" : "admin-badge-off"}`}>
                      {fruit.inStock ? "In stock" : "Out of stock"}
                    </span>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <Link href={`/admin/fruits/${fruit.id}/edit`} className="admin-btn">Edit</Link>
                      <DeleteButton id={fruit.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
