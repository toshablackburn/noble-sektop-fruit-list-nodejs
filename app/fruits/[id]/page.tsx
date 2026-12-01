/**
 * app/fruits/[id]/page.tsx
 *
 * Purpose: the product page for one fruit, reached by clicking a fruit on the
 * front page (for example /fruits/3). It shows the fruit's image, name,
 * origin, price, stock status, a descriptive product detail, and the
 * "Add to cart" controls (quantity + button).
 *
 * `[id]` in the folder name is a dynamic segment: it captures the id from the
 * URL. This is a Server Component; only the AddToCart part runs in the browser.
 */

// Next.js helpers: show the 404 page, and the image and link components.
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
// Type for the page's <head> information.
import type { Metadata } from "next";
// Database reads: the fruit list and the single-fruit lookup.
import { getFruits, getFruitById } from "@/data/fruits";
// Formats 4.5 as "$4.50".
import { formatPrice } from "@/lib/formatPrice";
// Shared wording: "In stock", "Only N left" or "Out of stock".
import { stockText } from "@/lib/stock";
// Quantity chooser and "Add to cart" button (runs in the browser).
import AddToCart from "@/components/AddToCart";

// Tells Next.js which ids exist so those pages can be built ahead of time
// (needed with Cache Components, see node_modules/next/dist/docs).
export async function generateStaticParams() {
  // Load the fruits from the database, then make one entry per fruit;
  // route params are always strings.
  const fruits = await getFruits();
  return fruits.map((fruit) => ({ id: String(fruit.id) }));
}

// Sets the browser-tab title to the fruit's name.
export async function generateMetadata({
  params,
}: PageProps<"/fruits/[id]">): Promise<Metadata> {
  // `params` is a Promise in this version of Next.js, so it must be awaited.
  const { id } = await params;
  // Look up the fruit; the id from the URL is text, so convert it to a number.
  const fruit = await getFruitById(Number(id));
  // Unknown id: use a generic title (the page itself shows the 404).
  if (!fruit) return { title: "Fruit not found | Exotic Fruit Store" };
  return { title: `${fruit.name} | Exotic Fruit Store` };
}

// The product page component.
export default async function FruitPage({ params }: PageProps<"/fruits/[id]">) {
  // Read the id from the URL (awaited because params is a Promise).
  const { id } = await params;
  // Find the matching fruit.
  const fruit = await getFruitById(Number(id));
  // No such fruit (for example /fruits/99): show Next.js's 404 page.
  if (!fruit) notFound();

  return (
    // `product` class lays the image and the info out side by side.
    <main className="product">
      {/* Link back to the list of fruits */}
      <Link href="/" className="product-back">
        ← All fruits
      </Link>

      {/* Large fruit illustration in a thick frame */}
      <Image
        src={fruit.image}
        alt={fruit.name}
        width={400}
        height={400}
        priority
        className="product-image"
      />

      {/* Text and buying controls */}
      <section className="product-info">
        {/* Fruit name */}
        <h1 className="product-name">{fruit.name}</h1>
        {/* Where it comes from */}
        <p className="product-origin">Origin: {fruit.origin}</p>
        {/* Longer descriptive detail */}
        <p className="product-details">{fruit.details}</p>
        {/* Price shown as $0.00 */}
        <p className="product-price">Price: {formatPrice(fruit.price)}</p>
        {/* Availability, styled like the front page stock line */}
        <p
          className={`fruit-stock ${fruit.inStock ? "in-stock" : "out-of-stock"}`}
        >
          {stockText(fruit)}
        </p>
        {/* Quantity chooser + Add to cart button */}
        <AddToCart
          fruitId={fruit.id}
          fruitName={fruit.name}
          inStock={fruit.inStock}
          maxQuantity={fruit.quantity}
          price={fruit.price}
        />
      </section>
    </main>
  );
}
