import type { Metadata } from "next";
import "./globals.css";
import "./site.css";

export const metadata: Metadata = { title: "МастерТут — сайты для местных мастеров" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
