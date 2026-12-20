import Header, { Footer } from "./Header";
import OrderForm from "./OrderForm";
import { MENU } from "@/lib/products";
import { SHOP } from "@/lib/config";
import { deliveryWindow } from "@/lib/dates";

export const dynamic = "force-dynamic"; // recompute the earliest delivery date on every visit

export default function Home() {
  const { min, max } = deliveryWindow();
  return (
    <>
      <Header />
      <main className="wrap">
        <p className="intro">
          Everything is <b>baked fresh to order</b>. Pick your treats, tell us where and when to deliver, and we&apos;ll
          reserve your order in the baker&apos;s schedule.
        </p>
        <OrderForm menu={MENU} minDate={min} maxDate={max} times={SHOP.deliveryTimes} maxQty={SHOP.maxQtyPerItem} />
      </main>
      <Footer />
    </>
  );
}
