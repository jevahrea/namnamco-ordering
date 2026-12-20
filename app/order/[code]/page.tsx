import Link from "next/link";
import { notFound } from "next/navigation";
import Header, { Footer } from "../../Header";
import { getOrder } from "@/lib/orders";
import { peso } from "@/lib/products";
import { prettyDate } from "@/lib/dates";
import { SHOP } from "@/lib/config";

export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = {
  reserved: "Reserved, waiting for the baker to confirm",
  confirmed: "Confirmed by the baker",
  baking: "Being baked",
  ready: "Ready / out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { code } = await params;
  const { new: isNew } = await searchParams;
  if (!/^NNC-[A-Z0-9]{5}$/i.test(code)) notFound();
  const order = await getOrder(code);
  if (!order) notFound();

  return (
    <>
      <Header />
      <main className="wrap narrow">
        {isNew && (
          <div className="thanks">
            <h1>Salamat, {order.customer_name.split(" ")[0]}!</h1>
            <p>Your order is reserved with the baker.</p>
          </div>
        )}
        <div className="panel ticket">
          <p className="muted small">Order number</p>
          <p className="code">{order.code}</p>
          <p className={"status s-" + order.status}>{STATUS[order.status] ?? order.status}</p>
          <p className="muted small">Save this page or take a screenshot. Mention this number when you message us.</p>
        </div>

        <h2 className="band">Order</h2>
        <div className="panel">
          <table className="summary">
            <tbody>
              {order.items.map((l) => (
                <tr key={l.id}>
                  <td>{l.qty} ×</td>
                  <td>{l.name} <span className="muted">· {l.size}</span></td>
                  <td className="num">{peso(l.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan={2}>Total</td><td className="num">{peso(order.total)}</td></tr>
            </tfoot>
          </table>
        </div>

        <h2 className="band">Delivery</h2>
        <div className="panel">
          <dl className="dl">
            <dt>When</dt><dd>{prettyDate(order.delivery_date)}, {order.delivery_time}</dd>
            <dt>Name</dt><dd>{order.customer_name}</dd>
            <dt>Phone</dt><dd>{order.phone}</dd>
            <dt>Address</dt><dd>{order.address}{order.landmark ? ` (${order.landmark})` : ""}</dd>
            {order.notes && (<><dt>Notes</dt><dd>{order.notes}</dd></>)}
          </dl>
        </div>

        <div className="panel next">
          <h3>What happens next</h3>
          <ol>
            <li>The baker reviews your order and confirms it with you by text or Messenger.</li>
            <li>We&apos;ll send payment details when we confirm.</li>
            <li>Your treats are baked fresh and delivered on {prettyDate(order.delivery_date)}.</li>
          </ol>
          <p>Questions? Call or text <a href={`tel:${SHOP.phone}`}>{SHOP.phone}</a> or message <b>{SHOP.messenger}</b> on Facebook.</p>
        </div>
        <p className="center"><Link href="/" className="link">Place another order</Link></p>
      </main>
      <Footer />
    </>
  );
}
