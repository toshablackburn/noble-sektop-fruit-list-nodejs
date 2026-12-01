"use client";

/**
 * context/CartContext.tsx
 *
 * Purpose: holds the shopping cart for the whole site and shares it with any
 * component that needs it (the header's cart count, the "Add to cart" button,
 * and the checkout page).
 *
 * Important: the cart lives in memory only (React state). Nothing is saved to
 * localStorage, cookies or a database, so refreshing the browser empties the
 * cart. This follows the project rule of no persistence until a database is
 * chosen.
 *
 * "use client" (first line) is required because this file uses React state,
 * which only works in Client Components.
 */

// React tools: createContext/useContext share data, useState stores it,
// ReactNode is the type for "anything React can render".
import { createContext, useContext, useState, type ReactNode } from "react";

// Smallest and largest quantity allowed for one fruit in the cart.
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

// One line in the cart: which fruit and how many of it.
export type CartItem = {
  // The id of the fruit (matches `Fruit.id` in data/fruits.ts).
  fruitId: number;
  // How many of that fruit are in the cart.
  quantity: number;
};

// Everything a component gets when it calls `useCart()`.
type CartContextValue = {
  // The current lines in the cart.
  items: CartItem[];
  // Total number of fruits in the cart (sum of all quantities).
  totalCount: number;
  // Adds `quantity` of a fruit; adds to the existing line if there is one.
  // `max` (optional) is how many are in stock; the line never goes above it.
  addItem: (fruitId: number, quantity: number, max?: number) => void;
  // Sets the exact quantity of a fruit that is already in the cart
  // (never above `max`, the number in stock, when given).
  setQuantity: (fruitId: number, quantity: number, max?: number) => void;
  // Removes a fruit from the cart completely.
  removeItem: (fruitId: number) => void;
  // Empties the cart (used after an order is placed).
  clearCart: () => void;
};

// Keeps a quantity between MIN_QUANTITY and the upper limit, and a whole
// number. The upper limit is MAX_QUANTITY, or `max` (how many are in stock)
// when that is lower.
export function clampQuantity(quantity: number, max: number = MAX_QUANTITY): number {
  // Not a number (for example an empty input): fall back to the minimum.
  if (Number.isNaN(quantity)) return MIN_QUANTITY;
  // The real upper limit (never below the minimum, so the result is valid).
  const upper = Math.max(MIN_QUANTITY, Math.min(MAX_QUANTITY, max));
  // Round down to a whole number, then force it into the allowed range.
  return Math.min(upper, Math.max(MIN_QUANTITY, Math.floor(quantity)));
}

// The context object itself. `null` means "no provider found", which
// `useCart` turns into a helpful error.
const CartContext = createContext<CartContextValue | null>(null);

// Wrap the app with this component (done in app/layout.tsx) so every page can
// read and change the cart.
export function CartProvider({ children }: { children: ReactNode }) {
  // The cart contents; starts empty on every page load.
  const [items, setItems] = useState<CartItem[]>([]);

  // Adds a fruit, or increases its quantity if it is already in the cart.
  function addItem(fruitId: number, quantity: number, max?: number) {
    // Use the "previous items" form so quick clicks never overwrite each other.
    setItems((previous) => {
      // Look for an existing line for this fruit.
      const existing = previous.find((item) => item.fruitId === fruitId);
      if (existing) {
        // Replace just that line, with the combined (and capped) quantity.
        return previous.map((item) =>
          item.fruitId === fruitId
            ? { ...item, quantity: clampQuantity(item.quantity + quantity, max) }
            : item,
        );
      }
      // No line yet: add a new one at the end.
      return [...previous, { fruitId, quantity: clampQuantity(quantity, max) }];
    });
  }

  // Changes the quantity of a fruit already in the cart.
  function setQuantity(fruitId: number, quantity: number, max?: number) {
    setItems((previous) =>
      previous.map((item) =>
        item.fruitId === fruitId
          ? { ...item, quantity: clampQuantity(quantity, max) }
          : item,
      ),
    );
  }

  // Takes a fruit out of the cart.
  function removeItem(fruitId: number) {
    // Keep every line except the one being removed.
    setItems((previous) => previous.filter((item) => item.fruitId !== fruitId));
  }

  // Empties the cart.
  function clearCart() {
    setItems([]);
  }

  // Add up all quantities for the number shown in the header.
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    // Everything inside the provider can read this value with `useCart()`.
    <CartContext.Provider
      value={{ items, totalCount, addItem, setQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Hook used by components to read and change the cart.
export function useCart(): CartContextValue {
  // Read the nearest CartProvider's value.
  const context = useContext(CartContext);
  // Using the hook outside a provider is a coding mistake; fail loudly.
  if (context === null) {
    throw new Error("useCart must be used inside a CartProvider.");
  }
  return context;
}
