/**
 * data/fruits.ts
 *
 * Purpose: the single source of mock fruit data for the Exotic Fruit Store,
 * plus the `Fruit` type that describes one fruit and a lookup helper.
 *
 * Why it lives here: this is the ONE place to swap for a real database later.
 * Pages import `fruits` and `getFruitById` from this file, so replacing its
 * contents with a database query will not require changes anywhere else.
 */

// Describes the shape of one fruit in the store.
export type Fruit = {
  // Unique identifier; used as the React `key` and in the product page URL
  // (for example /fruits/3).
  id: number;
  // Display name of the fruit, e.g. "Dragon Fruit".
  name: string;
  // Country or region the fruit is grown in / imported from.
  origin: string;
  // Short sentence or two describing the taste and look of the fruit
  // (shown on the front page card).
  description: string;
  // Longer, descriptive product detail (taste, how to eat it, how to store
  // it); shown on the product page.
  details: string;
  // Path of the fruit's illustration inside the public/ folder.
  image: string;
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
    details:
      "Dragon fruit, also called pitaya, grows on a climbing cactus and flowers only at night. Slice it in half and scoop out the cool, crunchy flesh with a spoon; the tiny black seeds are edible. Serve it chilled for the best flavor. Store uncut fruit in the refrigerator for up to a week.",
    image: "/fruits/dragon-fruit.svg",
    price: 5.5,
    inStock: true,
  },
  {
    id: 2,
    name: "Mango",
    origin: "India",
    description:
      "Juicy golden flesh with a rich, tropical sweetness. One of the most popular fruits in the world.",
    details:
      "Ripe mangoes give slightly when pressed and smell sweet near the stem. Cut the flesh away from the large flat stone in cheeks, then score and scoop, or slice it into strips. Eat it fresh, blend it into smoothies, or add it to salsa. Keep unripe mangoes at room temperature and move ripe ones to the refrigerator.",
    image: "/fruits/mango.svg",
    price: 3.25,
    inStock: true,
  },
  {
    id: 3,
    name: "Passion Fruit",
    origin: "Brazil",
    description:
      "Wrinkled purple shell filled with tangy, fragrant pulp and crunchy seeds.",
    details:
      "The best passion fruit is heavy for its size with a deeply wrinkled skin; wrinkles mean the pulp inside is ripe and sweet. Cut it open and spoon out the juicy, seed-filled pulp. It is excellent over yogurt, in drinks, or stirred into desserts. Store at room temperature until wrinkled, then refrigerate.",
    image: "/fruits/passion-fruit.svg",
    price: 2.75,
    inStock: true,
  },
  {
    id: 4,
    name: "Lychee",
    origin: "China",
    description:
      "Rough red shell hiding translucent white flesh that is sweet and floral.",
    details:
      "Lychees are best eaten fresh: peel away the bumpy shell, enjoy the pearly flesh, and discard the large glossy seed. The flavor is sweet and floral, a little like grape and rose. They keep for about a week in the refrigerator, and are lovely chilled or in fruit salads and cocktails.",
    image: "/fruits/lychee.svg",
    price: 6.0,
    inStock: false,
  },
  {
    id: 5,
    name: "Rambutan",
    origin: "Malaysia",
    description:
      "Hairy red outside, soft and grape-like inside, with a gently sweet and creamy taste.",
    details:
      "The name rambutan comes from the Malay word for hair, after its soft spiky shell. Break the skin with your thumbnail, pop out the translucent fruit, and avoid the seed in the middle. Its taste is mildly sweet and creamy. Eat soon after buying, or refrigerate for a few days.",
    image: "/fruits/rambutan.svg",
    price: 6.5,
    inStock: true,
  },
  {
    id: 6,
    name: "Durian",
    origin: "Thailand",
    description:
      "The famously pungent 'king of fruits' with spiky husk and custard-like, intensely rich flesh.",
    details:
      "Durian is famous for its powerful smell, which many people find unforgettable. Inside the thorny husk is rich, custard-like flesh with notes of sweet cream, almond and caramel. Open it carefully with gloves, eat it fresh, and keep it sealed in the refrigerator, because the aroma travels. Not allowed in many hotels and trains!",
    image: "/fruits/durian.svg",
    price: 18.0,
    inStock: false,
  },
];

// Finds one fruit by its id, or returns undefined when there is no such fruit.
// Used by the product page and the checkout page.
export function getFruitById(id: number): Fruit | undefined {
  // `find` returns the first fruit whose id matches the one asked for.
  return fruits.find((fruit) => fruit.id === id);
}
