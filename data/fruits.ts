/**
 * data/fruits.ts
 *
 * Purpose: the single source of mock fruit data for the Exotic Fruit Store,
 * plus the `Fruit` type that describes one fruit.
 *
 * Why it lives here: this is the ONE place to swap for a real database later.
 * Pages import `fruits` from this file, so replacing its contents with a
 * database query will not require changes anywhere else.
 */

// Describes the shape of one fruit in the store.
export type Fruit = {
  // Unique identifier; used as the React `key` when listing fruits.
  id: number;
  // Display name of the fruit, e.g. "Dragon Fruit".
  name: string;
  // Country or region the fruit is grown in / imported from.
  origin: string;
  // Short sentence or two describing the taste and look of the fruit.
  description: string;
  // Price in US dollars as a plain number (4.5 means $4.50). Formatted for
  // display by `formatPrice` in lib/formatPrice.ts.
  price: number;
  // Whether the fruit is currently available to buy.
  inStock: boolean;
};

// Mock list of exotic fruits. Replace with a database query once one is chosen.
export const fruits: Fruit[] = [
  {
    id: 1,
    name: "Dragon Fruit",
    origin: "Vietnam",
    description:
      "Bright pink skin with white, speckled flesh. Mildly sweet and refreshing, like a cross between kiwi and pear.",
    price: 5.5,
    inStock: true,
  },
  {
    id: 2,
    name: "Mango",
    origin: "India",
    description:
      "Juicy golden flesh with a rich, tropical sweetness. One of the most popular fruits in the world.",
    price: 3.25,
    inStock: true,
  },
  {
    id: 3,
    name: "Passion Fruit",
    origin: "Brazil",
    description:
      "Wrinkled purple shell filled with tangy, fragrant pulp and crunchy seeds.",
    price: 2.75,
    inStock: true,
  },
  {
    id: 4,
    name: "Lychee",
    origin: "China",
    description:
      "Rough red shell hiding translucent white flesh that is sweet and floral.",
    price: 6.0,
    inStock: false,
  },
  {
    id: 5,
    name: "Rambutan",
    origin: "Malaysia",
    description:
      "Hairy red outside, soft and grape-like inside, with a gently sweet and creamy taste.",
    price: 6.5,
    inStock: true,
  },
  {
    id: 6,
    name: "Durian",
    origin: "Thailand",
    description:
      "The famously pungent 'king of fruits' with spiky husk and custard-like, intensely rich flesh.",
    price: 18.0,
    inStock: false,
  },
];
