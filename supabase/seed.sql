-- supabase/seed.sql
--
-- Purpose: the starting fruit data (the six fruits from the old mock list).
--
-- How to use: run supabase/schema.sql FIRST (it creates the `fruits1` table),
-- then paste this file into Supabase -> SQL Editor and click Run.
-- Running it again adds the six fruits a second time, so to reset first run:
--   truncate public.fruits1 restart identity;
--
-- $$...$$ quoting lets the text contain apostrophes without escaping.

insert into public.fruits1
  (name, origin, description, details, image_url, price, in_stock, quantity)
values
  ($$Dragon Fruit$$, $$Vietnam$$,
   $$Bright pink skin with white, speckled flesh. Mildly sweet and refreshing, like a cross between kiwi and pear.$$,
   $$Dragon fruit, also called pitaya, grows on a climbing cactus and flowers only at night. Slice it in half and scoop out the cool, crunchy flesh with a spoon; the tiny black seeds are edible. Serve it chilled for the best flavor. Store uncut fruit in the refrigerator for up to a week.$$,
   '/fruits/dragon-fruit.svg', 5.50, true, 20),
  ($$Mango$$, $$India$$,
   $$Juicy golden flesh with a rich, tropical sweetness. One of the most popular fruits in the world.$$,
   $$Ripe mangoes give slightly when pressed and smell sweet near the stem. Cut the flesh away from the large flat stone in cheeks, then score and scoop, or slice it into strips. Eat it fresh, blend it into smoothies, or add it to salsa. Keep unripe mangoes at room temperature and move ripe ones to the refrigerator.$$,
   '/fruits/mango.svg', 3.25, true, 20),
  ($$Passion Fruit$$, $$Brazil$$,
   $$Wrinkled purple shell filled with tangy, fragrant pulp and crunchy seeds.$$,
   $$The best passion fruit is heavy for its size with a deeply wrinkled skin; wrinkles mean the pulp inside is ripe and sweet. Cut it open and spoon out the juicy, seed-filled pulp. It is excellent over yogurt, in drinks, or stirred into desserts. Store at room temperature until wrinkled, then refrigerate.$$,
   '/fruits/passion-fruit.svg', 2.75, true, 20),
  ($$Lychee$$, $$China$$,
   $$Rough red shell hiding translucent white flesh that is sweet and floral.$$,
   $$Lychees are best eaten fresh: peel away the bumpy shell, enjoy the pearly flesh, and discard the large glossy seed. The flavor is sweet and floral, a little like grape and rose. They keep for about a week in the refrigerator, and are lovely chilled or in fruit salads and cocktails.$$,
   '/fruits/lychee.svg', 6.00, false, 0),
  ($$Rambutan$$, $$Malaysia$$,
   $$Hairy red outside, soft and grape-like inside, with a gently sweet and creamy taste.$$,
   $$The name rambutan comes from the Malay word for hair, after its soft spiky shell. Break the skin with your thumbnail, pop out the translucent fruit, and avoid the seed in the middle. Its taste is mildly sweet and creamy. Eat soon after buying, or refrigerate for a few days.$$,
   '/fruits/rambutan.svg', 6.50, true, 20),
  ($$Durian$$, $$Thailand$$,
   $$The famously pungent 'king of fruits' with spiky husk and custard-like, intensely rich flesh.$$,
   $$Durian is famous for its powerful smell, which many people find unforgettable. Inside the thorny husk is rich, custard-like flesh with notes of sweet cream, almond and caramel. Open it carefully with gloves, eat it fresh, and keep it sealed in the refrigerator, because the aroma travels. Not allowed in many hotels and trains!$$,
   '/fruits/durian.svg', 18.00, false, 0);
