import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const font = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "namnamCo. | Order now",
  description: "Order banana loaf, chocomoist, cloud cake, crinkles and ensaymada from namnamCo. Baked fresh to order.",
};

export const viewport: Viewport = { themeColor: "#5a1414", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}
