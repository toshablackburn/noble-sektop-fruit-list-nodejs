"use client";

/**
 * components/AddToCart.tsx
 *
 * Purpose: the "choose a quantity and add to cart" area of the product page.
 * Fruits that are out of stock get a disabled button instead.
 *
 * "use client" is needed because it keeps the chosen quantity in state and
 * talks to the cart.
 */

// Remembers the chosen quantity and the "added" message while the page is open.
import { useState } from "react";
// Link to the checkout page, shown after something is added.
import Link from "next/link";
// The cart: used to add the fruit.
import { useCart } from "@/context/CartContext";
// The shared quantity control.
import QuantityStepper from "@/components/QuantityStepper";
// Formats a number like 13 as "$13.00".
import { formatPrice } from "@/lib/formatPrice";

// What the product page gives to this component.
type AddToCartProps = {
  // Id of the fruit to add (matches `Fruit.id`).
  fruitId: number;
  // Name of the fruit, used in labels and messages.
  fruitName: string;
  // Whether the fruit can currently be bought.
  inStock: boolean;
  // How many are in stock; the cart can never hold more than this.
  maxQuantity: number;
  // Price of one fruit in US dollars, used for the live total.
  price: number;
};

// The add-to-cart component.
export default function AddToCart({
  fruitId,
  fruitName,
  inStock,
  maxQuantity,
  price,
}: AddToCartProps) {
  // Quantity currently chosen in the stepper (starts at 1).
  const [quantity, setQuantity] = useState(1);
  // How many were just added; null means "nothing added yet".
  const [justAdded, setJustAdded] = useState<number | null>(null);
  // Cart action used to put the fruit in the cart.
  const { addItem, items } = useCart();
  // How many of this fruit are already in the cart, and how many more fit
  // before reaching the number in stock.
  const inCart = items.find((item) => item.fruitId === fruitId)?.quantity ?? 0;
  const room = maxQuantity - inCart;
  // The amount to add: what was chosen, but never more than there is room for.
  const chosen = Math.min(quantity, Math.max(room, 1));

  // Out of stock: show a disabled button and nothing else.
  if (!inStock) {
    return (
      <div className="add-to-cart">
        <button type="button" className="button" disabled>
          Out of stock
        </button>
      </div>
    );
  }

  // Everything in stock is already in the cart: nothing more can be added.
  if (room <= 0) {
    return (
      <div className="add-to-cart">
        <button type="button" className="button" disabled>
          All {maxQuantity} in your cart
        </button>
        <p className="add-to-cart-message" role="status">
          <Link href="/checkout">Go to checkout</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="add-to-cart">
      {/* Choose how many to buy (up to what is still available) */}
      <QuantityStepper
        value={chosen}
        onChange={setQuantity}
        label={fruitName}
        max={room}
      />
      {/* Live total: chosen quantity x price. Worked out in whole cents so
          decimals never drift (same method as the checkout page). */}
      <p className="add-to-cart-total" aria-live="polite">
        Total: {formatPrice((Math.round(price * 100) * chosen) / 100)}
      </p>
      {/* Adds the chosen quantity to the cart and shows a confirmation */}
      <button
        type="button"
        className="button button-primary"
        onClick={() => {
          addItem(fruitId, chosen, price, maxQuantity);
          setJustAdded(chosen);
        }}
      >
        Add to cart
      </button>
      {/* Confirmation message with a shortcut to the checkout */}
      {justAdded !== null && (
        <p className="add-to-cart-message" role="status">
          Added {justAdded} × {fruitName} to your cart.{" "}
          <Link href="/checkout">Go to checkout</Link>
        </p>
      )}
    </div>
  );
}
