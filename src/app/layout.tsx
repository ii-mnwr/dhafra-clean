import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans_Arabic, Kufam } from "next/font/google";
import { Providers } from "@/lib/i18n";
import { OfflineReady } from "@/components/OfflineReady";
import "./globals.css";

// v4 type families: Archivo (width axis, condensed for plot codes), IBM Plex Mono (the pass), IBM Plex Sans Arabic.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600"] });
const arabic = IBM_Plex_Sans_Arabic({ variable: "--font-plex-ar", subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"] });
// Kufam (Wael Morcos, drawn for signs and wayfinding): the large Arabic headings, the lockup and the plot sign.
const kufam = Kufam({ variable: "--font-kufam", subsets: ["arabic"], weight: ["700", "800"], preload: false });

// Social image, favicon and app icon come from the identity (design/IDENTITY.md): opengraph-image.png,
// twitter-image.png, icon.svg and apple-icon.png sit beside this file; manifest.ts lists the install icons.
const DESC_EN = "A plot pass for Liwa festival camps at Tal Moreeb: scan the sign when you arrive, stamp it left as found when you leave, and crews go only where no stamp came.";
const DESC_AR = "بطاقة موقع لمخيمات مهرجان ليوا في تل مرعب: امسح اللوحة عند وصولك، واختمها «تُرك كما وُجد» عند مغادرتك، فلا تذهب الفرق إلا حيث لم يصل ختم.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://moreeb-clean.vercel.app"),
  title: "Moreeb Clean · تل مرعب نظيف",
  description: `${DESC_EN} ${DESC_AR}`,
  applicationName: "Moreeb Clean",
  openGraph: {
    title: "Moreeb Clean · تل مرعب نظيف",
    description: DESC_EN,
    siteName: "Moreeb Clean · تل مرعب نظيف",
    locale: "en_AE",
    alternateLocale: ["ar_AE"],
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Moreeb Clean · تل مرعب نظيف", description: DESC_EN },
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
