/**
 * app/page.tsx
 *
 * Purpose: the front page ("/") of the Exotic Fruit Store. It lists every
 * fruit from the database as a plain block (an image, a heading and
 * paragraphs). Each block is a link: clicking it opens that fruit's product
 * page (/fruits/<id>).
 * This is a Server Component (the App Router default), so it needs no
 * "use client" and runs only on the server.
 *
 * Each element has a class name so app/globals.css can style it:
 *   page, site-title, fruit-link, fruit, fruit-image, fruit-name,
 *   fruit-origin, fruit-description, fruit-price, fruit-stock
 *   (plus in-stock or out-of-stock on the stock line).
 */

// Next.js image component (optimized, with required alt text).
import Image from "next/image";
// Next.js link component: navigates to another page without a full reload.
import Link from "next/link";
// Reads the fruit list from the Supabase database.
import { getFruits } from "@/data/fruits";
// Helper that formats a number like 4.5 as "$4.50".
import { formatPrice } from "@/lib/formatPrice";
// Shared wording: "In stock", "Only N left" or "Out of stock".
import { stockText } from "@/lib/stock";

// The component Next.js renders for the "/" route.
// `async` because it waits for the database to return the fruits.
export default async function Home() {
  // Load every fruit from the database (cached, see data/fruits.ts).
  const fruits = await getFruits();

  return (
    // `page` class: wrapper around all the content.
    <main className="page">
      {/* Page title; `site-title` class styles it */}
      <h1 className="site-title">Exotic Fruit Store</h1>

      {/* One plain block per fruit (deliberately NOT a bullet list). */}
      {fruits.map((fruit) => (
        // The whole block is a link to the fruit's product page.
        // `key` helps React track each item; the fruit id is unique.
        <Link
          key={fruit.id}
          href={`/fruits/${fruit.id}`}
          className="fruit-link"
        >
          {/* `fruit` class styles each fruit block. */}
          <section className="fruit">
            {/* Illustration of the fruit */}
            <Image
              src={fruit.image}
              alt={fruit.name}
              width={400}
              height={400}
              className="fruit-image"
            />
            {/* Fruit name */}
            <h2 className="fruit-name">{fruit.name}</h2>
            {/* Where the fruit comes from */}
            <p className="fruit-origin">Origin: {fruit.origin}</p>
            {/* Taste and appearance */}
            <p className="fruit-description">{fruit.description}</p>
            {/* Price shown as $0.00 */}
            <p className="fruit-price">Price: {formatPrice(fruit.price)}</p>
            {/* Availability, based on the inStock flag. The extra class
                (in-stock or out-of-stock) lets the two states look different. */}
            <p
              className={`fruit-stock ${fruit.inStock ? "in-stock" : "out-of-stock"}`}
            >
              {stockText(fruit)}
            </p>
          </section>
        </Link>
      ))}
    </main>
  );
}
