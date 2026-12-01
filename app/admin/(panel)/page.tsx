/**
 * app/admin/(panel)/page.tsx
 *
 * Purpose: the admin home (/admin): a table of fruits with their quantity and
 * stock status. Two tabs switch between Active fruits (shown in the store)
 * and Archived fruits (hidden from the store but kept so they can be
 * restored). Active rows have Edit / Archive / Delete; archived rows have
 * Restore / Delete.
 *
 * The tab is chosen with the address: /admin (active) or /admin?view=archived.
 */

import Image from "next/image";
import Link from "next/link";
import { listFruitsForAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/formatPrice";
// Shared "Out of stock / Only N left / In stock" wording, same as the store.
import { LOW_STOCK_THRESHOLD, stockText } from "@/lib/stock";
// Archive / restore server actions.
import { archiveFruit, restoreFruit } from "@/app/admin/actions";
import DeleteButton from "@/components/admin/DeleteButton";

// `searchParams` holds the ?view=... part of the address (a Promise here).
export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const { view } = await searchParams;
  // Anything other than "archived" means the Active tab.
  const showArchived = view === "archived";

  // Fresh (uncached) list of every fruit, archived ones included.
  const all = await listFruitsForAdmin();
  const active = all.filter((fruit) => !fruit.archived);
  const archived = all.filter((fruit) => fruit.archived);
  // The fruits for the chosen tab.
  const fruits = showArchived ? archived : active;

  return (
    <>
      <div className="admin-head">
        <h1>Fruits</h1>
        <Link href="/admin/fruits/new" className="admin-btn admin-btn-primary">+ Add fruit</Link>
      </div>

      {/* Tabs: Active / Archived, each with a count. */}
      <nav className="admin-tabs" aria-label="Fruit lists">
        <Link href="/admin" className={`admin-tab ${showArchived ? "" : "admin-tab-on"}`}>
          Active <span className="admin-count">{active.length}</span>
        </Link>
        <Link href="/admin?view=archived" className={`admin-tab ${showArchived ? "admin-tab-on" : ""}`}>
          Archived <span className="admin-count">{archived.length}</span>
        </Link>
      </nav>

      {fruits.length === 0 ? (
        <p className="admin-card">
          {showArchived ? "No archived fruits." : "No fruits yet. Add the first one."}
        </p>
      ) : (
        <div className="admin-card admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th></th><th>Name</th><th>Origin</th><th>Price</th><th>Qty</th><th>Stock</th><th></th>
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
                  <td>{fruit.quantity}</td>
                  <td>
                    {/* Green = in stock, amber = running low, gray = out. */}
                    <span
                      className={`admin-badge ${
                        !fruit.inStock
                          ? "admin-badge-off"
                          : fruit.quantity <= LOW_STOCK_THRESHOLD
                            ? "admin-badge-low"
                            : "admin-badge-ok"
                      }`}
                    >
                      {stockText(fruit)}
                    </span>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      {showArchived ? (
                        // Archived row: bring the fruit back to the store.
                        <form action={restoreFruit}>
                          <input type="hidden" name="id" value={fruit.id} />
                          <button className="admin-btn admin-btn-primary">Restore</button>
                        </form>
                      ) : (
                        <>
                          <Link href={`/admin/fruits/${fruit.id}/edit`} className="admin-btn">Edit</Link>
                          {/* Archive is reversible, so it needs no confirmation. */}
                          <form action={archiveFruit}>
                            <input type="hidden" name="id" value={fruit.id} />
                            <button className="admin-btn">Archive</button>
                          </form>
                        </>
                      )}
                      {/* Permanent delete always asks "Are you sure?" first. */}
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
