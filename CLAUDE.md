# CLAUDE.md – Exotic Fruit Store

## Project overview
An exotic-fruit selling website built with Next.js (App Router) and TypeScript.

## DEFAULT WORKING RULE (read first)
- **Plan first, always.** Start every task in plan mode. Present a plan and wait for the user's approval before editing any file or running anything that changes the project.
- **Do not make decisions on your own.** If anything is unclear or there is more than one reasonable option, STOP and ask the user questions (use AskUserQuestion). Never assume.
- This project's `.claude/settings.json` sets `"defaultMode": "plan"` so sessions start in plan mode.

## Code rules
- Comment all code in detail: a header comment at the top of every file saying its purpose, plus comments on every type, field, function, import, and non-obvious line explaining what it does and why.
- Styling lives in one plain global stylesheet, `app/globals.css` (imported in `app/layout.tsx`). It currently has comments only, no rules. Add rules only when the user describes the look. No Tailwind, CSS Modules, or inline styles unless the user says so.
- Use mock data only. Do not add a database, API calls, or persistence until the user chooses a database.
- Build only what has been approved. Currently that is: the front page listing fruits (each card links to its product page), the product detail page `/fruits/[id]` (image, details, quantity + Add to cart), a header with a CART link, the checkout page `/checkout`, and the admin panel (`/admin`: login, list, add, edit, delete, image upload, stock quantity, archive/restore). Do not add other pages unless asked.
- The cart lives in memory only (React context in `context/CartContext.tsx`); no localStorage or database until the user chooses one.
- The shopper's spending budget (header "Budget $" box, shows money left or "Over by"; warning only; on product pages it also counts the quantity picked but not yet added, marked "incl. N selected") also lives in `CartContext` in memory only.
- Checkout is DEMO ONLY: card details must never be saved, logged, put in a URL, or sent anywhere until a payment provider is chosen. Keep the visible "demo, do not enter real card numbers" notice.
- Fruits are displayed as plain blocks (headings and paragraphs), NOT as bullet lists (`<ul>`/`<li>`).

## Structure
- `app/` – pages and layout (Server Components by default); `app/globals.css` – global stylesheet
- `components/` – shared UI pieces (SiteHeader, AddToCart, QuantityStepper, CheckoutView); `components/admin/` – admin forms and buttons
- `app/admin/` – admin panel (Supabase Auth email+password, admins listed in the `admins` table); `(panel)/` group is guarded, `login/` is public; `app/admin/actions.ts` – server actions
- `proxy.ts` – redirects signed-out /admin requests to login; `lib/admin.ts` – `requireAdmin()` guard + admin reads
- `context/CartContext.tsx` – in-memory shopping cart shared across pages
- `public/fruits/` – one SVG illustration per fruit
- Stock rules: a fruit is for sale only if its In stock box is ticked AND `quantity` > 0; the store always shows the count: "N in stock", or "Only N left" at 5 or fewer, or "Out of stock" (`lib/stock.ts`) and the cart is capped at the quantity. Archived fruits (`archived` column) are hidden from the store but kept; admins restore them from the Archived tab. Quantity does not drop on checkout (demo checkout saves no orders); admins set it by hand.
- `data/fruits.ts` – the `Fruit` type and cached Supabase reads (`getFruits`, `getFruitById`)
- `lib/` – small helpers, e.g. `formatPrice.ts` ($4.50 formatting); `lib/supabase/` – Supabase client helpers
- `supabase/schema.sql` – table, security policies, storage bucket; `supabase/seed.sql` – starting fruits (both run manually in Supabase, schema first)

## Commands
- `npm run dev` – start dev server at http://localhost:3000
- `npm run lint` – lint
- `npx tsc --noEmit` – type check
- `npm run build` – production build (the same step Vercel runs)

**Before every commit that will be pushed, run `npm run build` and make sure it succeeds** (plus lint and type check). The dev server only warns about problems that the production build treats as errors (for example, `usePathname()` outside `<Suspense>` with Cache Components), and a failed build means a failed Vercel deploy. Never push if the build fails.

## Open items (to be decided with the user)
- Admin styles live in the `.admin`-scoped section at the end of `app/globals.css` (modern light look); the public store stays brutalist
- Additional pages (TBD)
- **Shopper profiles and local features (future, NOT approved yet; plan and ask before any work):**
  - Customer accounts/profiles where shoppers list foods they like and dislike.
  - Find items on sale near them, with a map and directions (geolocation).
  - Show current market prices in the surrounding area.
  - Connect to local community farmers.
  - To settle first: shopper login and per-user security rules; location privacy (use location only with permission, avoid storing exact addresses); maps/directions provider and its cost; where sale and market-price data comes from (the biggest unknown); a farmer sign-up/listing flow verified by an admin; how likes/dislikes affect what is shown. Suggested phases: (a) accounts and preferences, (b) map with farmers and stores, (c) prices and sales, (d) farmer portal.
