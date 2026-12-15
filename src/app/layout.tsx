import type { Metadata, Viewport } from "next";
import { Readex_Pro, Reem_Kufi } from "next/font/google";
import { Providers } from "@/lib/i18n";
import "./globals.css";

const ui = Readex_Pro({ variable: "--font-ui", subsets: ["latin", "arabic"], weight: ["300", "400", "500", "600", "700"] });
const display = Reem_Kufi({ variable: "--font-display", subsets: ["latin", "arabic"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "Moreeb Clean",
  description: "Check your Liwa festival camp out clean, pin litter you could not carry, and give crews a live map.",
};

export const viewport: Viewport = {
  themeColor: "#EFE6D6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${ui.variable} ${display.variable}`} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
