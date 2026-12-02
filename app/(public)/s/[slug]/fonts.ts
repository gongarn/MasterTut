import { Manrope, Inter, Rubik, Golos_Text, Onest, PT_Sans } from "next/font/google";
import type { FontPair } from "@/lib/schema/site";

const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-heading" });
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-body" });
const rubik = Rubik({ subsets: ["latin", "cyrillic"], variable: "--font-heading" });
const golos = Golos_Text({ subsets: ["latin", "cyrillic"], variable: "--font-body" });
const onest = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-heading" });
const ptSans = PT_Sans({ subsets: ["latin", "cyrillic"], weight: ["400", "700"], variable: "--font-body" });

export function siteFontClass(fontPair: FontPair): string {
  if (fontPair === "rubik-golos") return `${rubik.variable} ${golos.variable}`;
  if (fontPair === "onest-pt") return `${onest.variable} ${ptSans.variable}`;
  return `${manrope.variable} ${inter.variable}`;
}
