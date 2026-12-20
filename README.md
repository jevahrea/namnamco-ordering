# namnamCo. ordering site

Customers pick treats, enter their delivery details and reserve the order.
Each order is saved with an order number (e.g. `NNC-7K2QX`) and status `reserved`,
ready for the admin side (next step) where the baker confirms and prepares orders.

## What's in it

- `/` menu with photos, quantity buttons, running total, delivery form
- `/order/NNC-XXXXX` confirmation page the customer can bookmark or screenshot
- `POST /api/orders` validates the order and recalculates prices on the server
- Earliest delivery date is tomorrow (Philippine time); delivery time is chosen from fixed slots

## Editing the menu and settings

- Products and prices: `lib/products.ts`
- Photos: put a square image in `public/products/` and set `image` in `lib/products.ts`
  (Chocomoist has no photo yet and shows a "photo coming soon" tile)
- Phone, Messenger, delivery time slots, lead time: `lib/config.ts`

## Run it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without a database, orders are saved to `.data/orders.json`.

## Deploy on Vercel

1. Put this folder in a GitHub repository and import it at vercel.com/new (framework: Next.js, no settings needed).
2. In the Vercel project, open **Storage**, add a **Neon** Postgres database and connect it to the project.
   This sets `DATABASE_URL` for you.
3. Redeploy. The `orders` table is created automatically on the first order (see `db/schema.sql`).

On Vercel the site refuses orders until a database is connected, so no order is ever lost.
