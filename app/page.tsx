/**
 * app/page.tsx
 *
 * Purpose: the front page ("/") of the Exotic Fruit Store. It lists every
 * fruit from the mock data as a plain block (a heading plus paragraphs).
 * This is a Server Component (the App Router default), so it needs no
 * "use client" and runs only on the server.
 */

// Mock fruit data (swap this import's source for a database later).
import { fruits } from "@/data/fruits";
// Helper that formats a number like 4.5 as "$4.50".
import { formatPrice } from "@/lib/formatPrice";

// The component Next.js renders for the "/" route.
export default function Home() {
  return (
    <main>
      {/* Page title */}
      <h1>Exotic Fruit Store</h1>

      {/* One plain block per fruit (deliberately NOT a bullet list). */}
      {fruits.map((fruit) => (
        // `key` helps React track each item; the fruit id is unique.
        <section key={fruit.id}>
          {/* Fruit name */}
          <h2>{fruit.name}</h2>
          {/* Where the fruit comes from */}
          <p>Origin: {fruit.origin}</p>
          {/* Taste and appearance */}
          <p>{fruit.description}</p>
          {/* Price shown as $0.00 */}
          <p>Price: {formatPrice(fruit.price)}</p>
          {/* Availability, based on the inStock flag */}
          <p>{fruit.inStock ? "In stock" : "Out of stock"}</p>
        </section>
      ))}
    </main>
  );
}
