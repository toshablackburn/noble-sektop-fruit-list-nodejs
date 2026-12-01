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

// What the product page gives to this component.
type AddToCartProps = {
  // Id of the fruit to add (matches `Fruit.id`).
  fruitId: number;
  // Name of the fruit, used in labels and messages.
  fruitName: string;
  // Whether the fruit can currently be bought.
  inStock: boolean;
};

// The add-to-cart component.
export default function AddToCart({
  fruitId,
  fruitName,
  inStock,
}: AddToCartProps) {
  // Quantity currently chosen in the stepper (starts at 1).
  const [quantity, setQuantity] = useState(1);
  // How many were just added; null means "nothing added yet".
  const [justAdded, setJustAdded] = useState<number | null>(null);
  // Cart action used to put the fruit in the cart.
  const { addItem } = useCart();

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

  return (
    <div className="add-to-cart">
      {/* Choose how many to buy */}
      <QuantityStepper
        value={quantity}
        onChange={setQuantity}
        label={fruitName}
      />
      {/* Adds the chosen quantity to the cart and shows a confirmation */}
      <button
        type="button"
        className="button button-primary"
        onClick={() => {
          addItem(fruitId, quantity);
          setJustAdded(quantity);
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
