import Link from "next/link";
import { SHOP } from "@/lib/config";

export default function Header() {
  return (
    <header className="hero">
      <Link href="/" className="logo">namnamCo.</Link>
      <div className="tagline"><span />{SHOP.tagline}<span /></div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <strong>ORDER NOW!!!</strong>
      <span>
        Call or message us at <a href={`tel:${SHOP.phone}`}>{SHOP.phone}</a> · Messenger: {SHOP.messenger}
      </span>
    </footer>
  );
}
