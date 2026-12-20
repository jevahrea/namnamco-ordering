"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Category } from "@/lib/products";

type Props = { menu: Category[]; minDate: string; maxDate: string; times: string[]; maxQty: number };
type Errors = Record<string, string>;

const DRAFT_KEY = "namnamco-order-draft";

function peso(n: number) {
  return "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function OrderForm({ menu, minDate, maxDate, times, maxQty }: Props) {
  const router = useRouter();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [form, setForm] = useState({ name: "", phone: "", address: "", landmark: "", date: "", time: "", notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  const products = useMemo(() => menu.flatMap((c) => c.products), [menu]);

  // Keep a draft in this browser so a refresh doesn't lose the order.
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (d?.qty) setQty(d.qty);
      if (d?.form) setForm((f) => ({ ...f, ...d.form, date: "", time: "" }));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(DRAFT_KEY, JSON.stringify({ qty, form }));
  }, [qty, form, loaded]);

  const lines = products.filter((p) => (qty[p.id] || 0) > 0).map((p) => ({ ...p, qty: qty[p.id], subtotal: p.price * qty[p.id] }));
  const total = lines.reduce((s, l) => s + l.subtotal, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  function setItem(id: string, n: number) {
    const v = Math.max(0, Math.min(maxQty, Math.floor(n) || 0));
    setQty((q) => ({ ...q, [id]: v }));
    setErrors((e) => ({ ...e, items: "" }));
  }
  function field(name: keyof typeof form) {
    return {
      name,
      value: form[name],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm((f) => ({ ...f, [name]: e.target.value }));
        setErrors((er) => ({ ...er, [name]: "" }));
      },
      "aria-invalid": Boolean(errors[name]),
    };
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items: qty, website: honeypot.current?.value || "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.code) {
        localStorage.removeItem(DRAFT_KEY);
        router.push(`/order/${data.code}?new=1`);
        return;
      }
      if (data.errors) {
        setErrors(data.errors);
        const first = document.querySelector(`[data-field="${Object.keys(data.errors)[0]}"]`);
        first?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setFormError(data.error || "Please check the highlighted fields.");
    } catch {
      setFormError("No connection. Please check your internet and try again.");
    }
    setSending(false);
  }

  return (
    <form onSubmit={submit} noValidate>
      <section className="menu" data-field="items">
        {menu.map((cat) => (
          <div key={cat.id} className="category">
            <h2 className="band">
              {cat.name}
              {cat.blurb && <small>{cat.blurb}</small>}
            </h2>
            <div className="grid">
              {cat.products.map((p) => {
                const n = qty[p.id] || 0;
                return (
                  <article key={p.id} className={"card" + (n ? " picked" : "")}>
                    <div className="photo">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt={`${p.name}, ${p.size}`} loading="lazy" />
                      ) : (
                        <div className="nophoto">
                          <span>{p.name}</span>
                          <small>photo coming soon</small>
                        </div>
                      )}
                    </div>
                    <div className="info">
                      <h3>{p.name}</h3>
                      <p className="size">{p.size}</p>
                      {p.note && <p className="note">{p.note}</p>}
                      <p className="price">{peso(p.price)}</p>
                      <div className="stepper">
                        <button type="button" onClick={() => setItem(p.id, n - 1)} disabled={!n} aria-label={`Remove one ${p.name} ${p.size}`}>−</button>
                        <input
                          inputMode="numeric"
                          value={n}
                          onChange={(e) => setItem(p.id, Number(e.target.value.replace(/\D/g, "")))}
                          aria-label={`Quantity of ${p.name} ${p.size}`}
                        />
                        <button type="button" onClick={() => setItem(p.id, n + 1)} aria-label={`Add one ${p.name} ${p.size}`}>+</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
        {errors.items && <p className="err center">{errors.items}</p>}
      </section>

      <section className="details" ref={detailsRef}>
        <h2 className="band">Your order</h2>
        <div className="panel">
          {lines.length ? (
            <table className="summary">
              <tbody>
                {lines.map((l) => (
                  <tr key={l.id}>
                    <td>{l.qty} ×</td>
                    <td>{l.name} <span className="muted">· {l.size}</span></td>
                    <td className="num">{peso(l.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td colSpan={2}>Total</td><td className="num">{peso(total)}</td></tr>
              </tfoot>
            </table>
          ) : (
            <p className="muted center">No items yet. Tap + on the treats you want.</p>
          )}
        </div>

        <h2 className="band">Delivery details</h2>
        <div className="panel fields">
          <label data-field="name">Full name
            <input {...field("name")} autoComplete="name" required />
            {errors.name && <span className="err">{errors.name}</span>}
          </label>
          <label data-field="phone">Cellphone number
            <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="09XX XXX XXXX" required />
            {errors.phone && <span className="err">{errors.phone}</span>}
          </label>
          <label data-field="address" className="wide">Complete address
            <textarea {...field("address")} rows={3} autoComplete="street-address" placeholder="House no., street, barangay, city" required />
            {errors.address && <span className="err">{errors.address}</span>}
          </label>
          <label className="wide"><span>Landmark <span className="muted">(optional)</span></span>
            <input {...field("landmark")} placeholder="e.g. beside the chapel, green gate" />
          </label>
          <label data-field="date">Delivery date
            <input {...field("date")} type="date" min={minDate} max={maxDate} required />
            {errors.date ? <span className="err">{errors.date}</span> : <span className="hint">Baked to order, so the earliest is tomorrow.</span>}
          </label>
          <label data-field="time">Delivery time
            <select {...field("time")} required>
              <option value="">Choose a time</option>
              {times.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            {errors.time && <span className="err">{errors.time}</span>}
          </label>
          <label className="wide"><span>Notes for the baker <span className="muted">(optional)</span></span>
            <textarea {...field("notes")} rows={2} placeholder="Dedication, allergies, delivery instructions…" />
          </label>
          <input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        </div>

        {formError && <p className="err center" role="alert">{formError}</p>}
        <button type="submit" className="cta" disabled={sending || !lines.length}>
          {sending ? "Reserving…" : lines.length ? `Reserve my order · ${peso(total)}` : "Add items to order"}
        </button>
        <p className="muted center small">We&apos;ll message you to confirm your order and payment.</p>
      </section>

      {count > 0 && (
        <div className="cartbar">
          <span><b>{count}</b> item{count > 1 ? "s" : ""} · <b>{peso(total)}</b></span>
          <button type="button" onClick={() => detailsRef.current?.scrollIntoView({ behavior: "smooth" })}>Checkout</button>
        </div>
      )}
    </form>
  );
}
