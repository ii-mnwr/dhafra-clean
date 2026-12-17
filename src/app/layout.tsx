import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans_Arabic, Kufam } from "next/font/google";
import { Providers } from "@/lib/i18n";
import { OfflineReady } from "@/components/OfflineReady";
import "./globals.css";

// v4 type families: Archivo (width axis, condensed for plot codes), IBM Plex Mono (the pass), IBM Plex Sans Arabic.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600"] });
const arabic = IBM_Plex_Sans_Arabic({ variable: "--font-plex-ar", subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"] });
// Kufam (Wael Morcos, drawn for signs and wayfinding): only the two large Arabic headings on the front page.
const kufam = Kufam({ variable: "--font-kufam", subsets: ["arabic"], weight: ["700", "800"], preload: false });

export const metadata: Metadata = {
  title: "Moreeb Clean · مريب نظيف",
  description: "A plot pass for Liwa festival camps at Tal Moreeb: check in on arrival, get it stamped clean when you leave, and crews go where no stamp came.",
};

export const viewport: Viewport = {
  themeColor: "#E2A65B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${archivo.variable} ${mono.variable} ${arabic.variable} ${kufam.variable}`} suppressHydrationWarning>
      <head>
        {/* set theme and language before first paint, so night campers are not flashed with daylight */}
        <script dangerouslySetInnerHTML={{ __html: `try{var n=localStorage.getItem("mc-night"),h=+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dubai",hour:"numeric",hour12:false}).format(Date.now());document.documentElement.dataset.theme=(n?n==="1":(h>=18||h<6||matchMedia("(prefers-color-scheme: dark)").matches))?"night":"day";var l=localStorage.getItem("mc-lang");if(l==="ar"){document.documentElement.lang="ar";document.documentElement.dir="rtl"}}catch(e){}` }} />
      </head>
      <body>
        <Providers>{children}</Providers>
        <OfflineReady />
      </body>
    </html>
  );
}
