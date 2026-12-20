import { NextResponse } from "next/server";
import { SHOP } from "@/lib/config";
import { findProduct } from "@/lib/products";
import { deliveryWindow, prettyDate } from "@/lib/dates";
import { createOrder, type OrderItem } from "@/lib/orders";

export const dynamic = "force-dynamic";

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Hidden field that people never fill in; bots often do.
  if (text(body.website, 200)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const errors: Record<string, string> = {};
  const customer_name = text(body.name, 120);
  const phoneRaw = text(body.phone, 40);
  const phone = phoneRaw.replace(/[^\d+]/g, "");
  const address = text(body.address, 500);
  const landmark = text(body.landmark, 200) || null;
  const delivery_date = text(body.date, 10);
  const delivery_time = text(body.time, 60);
  const notes = text(body.notes, 500) || null;

  if (customer_name.length < 2) errors.name = "Please enter your full name.";
  if (!/^(\+?63|0)9\d{9}$/.test(phone)) errors.phone = "Please enter a valid mobile number, e.g. 09171234567.";
  if (address.length < 8) errors.address = "Please enter your complete delivery address.";

  const { min, max } = deliveryWindow();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(delivery_date)) errors.date = "Please choose a delivery date.";
  else if (delivery_date < min) errors.date = "Orders are baked fresh, so the earliest delivery date is " + prettyDate(min) + ".";
  else if (delivery_date > max) errors.date = "Please choose a date within the next " + SHOP.maxDaysAhead + " days.";
  if (!SHOP.deliveryTimes.includes(delivery_time)) errors.time = "Please choose a delivery time.";

  // Prices always come from the server's menu, never from the browser.
  const items: OrderItem[] = [];
  const raw = (body.items && typeof body.items === "object" ? body.items : {}) as Record<string, unknown>;
  for (const [id, q] of Object.entries(raw)) {
    const p = findProduct(id);
    const qty = Math.floor(Number(q));
    if (!p || !Number.isFinite(qty) || qty <= 0) continue;
    if (qty > SHOP.maxQtyPerItem) {
      errors.items = `For more than ${SHOP.maxQtyPerItem} of one item, please message us.`;
      continue;
    }
    items.push({ id: p.id, name: p.name, size: p.size, price: p.price, qty, subtotal: p.price * qty });
  }
  if (!items.length && !errors.items) errors.items = "Please add at least one item.";

  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 });

  const total = items.reduce((s, i) => s + i.subtotal, 0);
  try {
    const order = await createOrder({
      customer_name, phone, address, landmark, delivery_date, delivery_time, notes, items, total,
    });
    return NextResponse.json({ code: order.code }, { status: 201 });
  } catch (e) {
    console.error("Order save failed", e);
    return NextResponse.json(
      { error: `Sorry, we couldn't save your order. Please try again or message us at ${SHOP.phone}.` },
      { status: 500 },
    );
  }
}
