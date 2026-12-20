import { neon } from "@neondatabase/serverless";
import { promises as fs } from "fs";
import path from "path";
import { randomInt } from "crypto";

export type OrderItem = { id: string; name: string; size: string; price: number; qty: number; subtotal: number };

export type Order = {
  code: string;
  customer_name: string;
  phone: string;
  address: string;
  landmark: string | null;
  delivery_date: string; // YYYY-MM-DD
  delivery_time: string;
  notes: string | null;
  items: OrderItem[];
  total: number;
  status: string;
  created_at: string;
};

export type NewOrder = Omit<Order, "code" | "status" | "created_at">;

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

// No ambiguous letters (0/O, 1/I) so the code is easy to read out over the phone.
function makeCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += chars[randomInt(chars.length)];
  return "NNC-" + s;
}

// ---------- Postgres (production) ----------
let schemaReady: Promise<unknown> | null = null;
function sql() {
  return neon(DB_URL);
}
function ensureSchema() {
  if (!schemaReady) {
    const q = sql();
    schemaReady = (async () => {
      await q`CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        address TEXT NOT NULL,
        landmark TEXT,
        delivery_date DATE NOT NULL,
        delivery_time TEXT NOT NULL,
        notes TEXT,
        items JSONB NOT NULL,
        total INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'reserved',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await q`CREATE INDEX IF NOT EXISTS orders_delivery_date_idx ON orders (delivery_date)`;
    })().catch((e) => {
      schemaReady = null;
      throw e;
    });
  }
  return schemaReady;
}

function rowToOrder(r: Record<string, unknown>): Order {
  const d = r.delivery_date;
  return {
    code: String(r.code),
    customer_name: String(r.customer_name),
    phone: String(r.phone),
    address: String(r.address),
    landmark: (r.landmark as string) ?? null,
    delivery_date: d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10),
    delivery_time: String(r.delivery_time),
    notes: (r.notes as string) ?? null,
    items: r.items as OrderItem[],
    total: Number(r.total),
    status: String(r.status),
    created_at: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  };
}

// ---------- JSON file (local testing only) ----------
const FILE = path.join(process.cwd(), ".data", "orders.json");
async function readFile(): Promise<Order[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return [];
  }
}
async function writeFile(orders: Order[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(orders, null, 2));
}

export function storageReady(): boolean {
  return Boolean(DB_URL) || process.env.NODE_ENV !== "production";
}

export async function createOrder(o: NewOrder): Promise<Order> {
  if (DB_URL) {
    await ensureSchema();
    const q = sql();
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = makeCode();
      const rows = await q`
        INSERT INTO orders (code, customer_name, phone, address, landmark, delivery_date, delivery_time, notes, items, total)
        VALUES (${code}, ${o.customer_name}, ${o.phone}, ${o.address}, ${o.landmark}, ${o.delivery_date},
                ${o.delivery_time}, ${o.notes}, ${JSON.stringify(o.items)}::jsonb, ${o.total})
        ON CONFLICT (code) DO NOTHING
        RETURNING *`;
      if (rows.length) return rowToOrder(rows[0]);
    }
    throw new Error("Could not generate a unique order code");
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is not set");
  }
  const all = await readFile();
  let code = makeCode();
  while (all.some((x) => x.code === code)) code = makeCode();
  const order: Order = { ...o, code, status: "reserved", created_at: new Date().toISOString() };
  all.push(order);
  await writeFile(all);
  return order;
}

export async function getOrder(code: string): Promise<Order | null> {
  const c = code.toUpperCase();
  if (DB_URL) {
    await ensureSchema();
    const rows = await sql()`SELECT * FROM orders WHERE code = ${c}`;
    return rows.length ? rowToOrder(rows[0]) : null;
  }
  return (await readFile()).find((x) => x.code === c) ?? null;
}
