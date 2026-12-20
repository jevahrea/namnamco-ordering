import { SHOP } from "./config";

// Today's date in the shop's time zone, as YYYY-MM-DD.
export function shopToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: SHOP.timeZone }).format(new Date());
}

export function addDays(ymd: string, days: number): string {
  const d = new Date(ymd + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function deliveryWindow() {
  const today = shopToday();
  return { min: addDays(today, SHOP.leadDays), max: addDays(today, SHOP.maxDaysAhead) };
}

export function prettyDate(ymd: string): string {
  return new Date(ymd + "T00:00:00Z").toLocaleDateString("en-PH", {
    weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}
