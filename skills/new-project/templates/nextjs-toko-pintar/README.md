# nextjs-toko-pintar

Starter pack: an admin shell with a complete UI kit, lifted from `toko-pintar`
and stripped to dummy data. The visuals, spacing, tokens and interaction
patterns are the real ones; none of the business logic is.

## Stack

| Piece | Version |
| ----- | ------- |
| Next.js (App Router, Turbopack) | 16.5.1 |
| React | 19.3.1 |
| TypeScript | 5 |
| Tailwind CSS (via `@tailwindcss/turbopack`, no config file) | 4.3.3 |
| Neon Postgres client (optional, unused by default) | `@neondatabase/serverless` |
| ESLint | `eslint-config-next` |

## What you get

- `src/app/globals.css` — design tokens: colors, radii, type scale, shadows,
  layout constants, focus ring. Light theme only. This file is the design system.
- `src/components/ui/` — 28 primitives: `Button`, `Card`, `Input`, `Select`,
  `Field`, `Modal`, `ConfirmDialog`, `Tabs`, `Toast`, `Badge`, `DataTable`,
  `StatCard`, `Sparkline`, `BarRow`, `Pagination`, `SearchInput`, `Toolbar`,
  `EmptyState`, `PageHeader`, `Skeleton`, `Spinner`, `Money`, `Icon` (26 icons).
- `src/app/(app)/` — responsive shell: sidebar with a collapse rail + mobile
  drawer, top bar, skip link, focus management. Pages: dashboard, produk
  (search + filter + pagination), laporan (bars), pengaturan (form + tabs + toast).
- `src/app/(auth)/masuk/` — two-panel login, desktop and mobile layouts.
- `src/lib/` — `roles.ts` (permission matrix), `money.ts` (rupiah format/parse),
  `date.ts` (Asia/Jakarta business dates), `db.ts` (lazy Neon client).
- `db/setup.mjs` — idempotent schema + seed script for the optional database.
- `marketing/flyer.html` — a 640×960 promo flyer built from the same tokens.

## What is dummy

- Every page renders hardcoded rows (`ROWS`, `KPI`, `TERAKHIR`, `RINGKASAN`).
  Replace them with a server read and delete the constants.
- Login validates shape only, then routes to `/`. There is no session, no cookie,
  no `proxy.ts` gate. Add real auth before shipping anything protected.
- `db/setup.mjs` creates a `items` table as a placeholder for your own schema.
- Brand strings: `Aplikasi Demo`, `Admin Demo`, the `A` monograms, the `v0.1.0`
  label in the sidebar, and `Aplikasi Demo` in `src/app/layout.tsx` metadata.

## First commands

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # must stay green
npm run db:setup     # only if you set DATABASE_URL
```

## Brand strings

Replace every one of these when scaffolding a real app (the `new-project` skill
greps for them):

| Where | Value |
| ----- | ----- |
| `package.json` → `name` | `nextjs-toko-pintar` |
| `src/app/layout.tsx` → `metadata` | `Aplikasi Demo` |
| `src/app/(app)/layout.tsx` → `DEMO` | `Aplikasi Demo`, `Admin Demo` |
| `src/app/(auth)/masuk/page.tsx` | `Aplikasi Demo`, monogram `A` |
| `src/app/(app)/_components/shell/sidebar.tsx` footer | `v0.1.0` |
| `marketing/flyer.html` | `Aplikasi Demo`, `contoh.app`, `Starter Template` |

`marketing/flyer.html` embeds screenshots it does not ship; see
`marketing/shots/README.md`.

## Conventions worth keeping

- One primitive per file under `src/components/ui/`; no component library.
- Pages never invent colors or spacing: use the tokens in `globals.css`.
- `'use client'` only on files that need state or events; everything else stays
  a server component.
- Permission checks live in `src/lib/roles.ts` and are read by both the sidebar
  (client) and server guards, so the two can't drift.
- Touch targets 44px (`size={44}` on buttons/inputs), visible focus ring, skip
  link first in the DOM. Keep these when adding pages.
