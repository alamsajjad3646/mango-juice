import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mango Juice | Future of Freshness",
  description:
    "Cold-pressed, HPP-treated luxury fruit juices crafted in small batches with zero preservatives. Experience Cream Mango, Dutch Chocolate, and Ruby Pomegranate.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="font-sans antialiased min-h-screen">{children}</body>
    </html>
  );
}
