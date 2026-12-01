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
- Build only what has been approved. Currently that is the front page listing fruits. Do not add other pages (cart, checkout, product detail) unless asked.
- Fruits are displayed as plain blocks (headings and paragraphs), NOT as bullet lists (`<ul>`/`<li>`).

## Structure
- `app/` – pages and layout (Server Components by default); `app/globals.css` – global stylesheet
- `data/fruits.ts` – mock fruit data and the `Fruit` type (the one place to swap for a database later)
- `lib/` – small helpers, e.g. `formatPrice.ts` ($4.50 formatting)

## Commands
- `npm run dev` – start dev server at http://localhost:3000
- `npm run lint` – lint
- `npx tsc --noEmit` – type check

## Open items (to be decided with the user)
- Database choice (TBD)
- Styling look: colors, fonts, layout (TBD; the stylesheet exists but is empty)
- Additional pages (TBD)
