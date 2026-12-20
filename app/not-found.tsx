import Link from "next/link";
import Header, { Footer } from "./Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap narrow center">
        <h1>We couldn&apos;t find that order</h1>
        <p className="muted">Check the order number, or message us and we&apos;ll look it up.</p>
        <p><Link href="/" className="link">Back to the menu</Link></p>
      </main>
      <Footer />
    </>
  );
}
