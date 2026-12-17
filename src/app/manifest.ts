import type { MetadataRoute } from "next";

// Installed on a phone, the app opens on sabkha with the crest-stock icon (design/IDENTITY.md).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Moreeb Clean · تل مرعب نظيف",
    short_name: "Moreeb Clean",
    description: "A plot pass for Liwa festival camps at Tal Moreeb. Scan on arrival, stamp it left as found when you leave.",
    start_url: "/",
    display: "standalone",
    background_color: "#F1EEE7",
    theme_color: "#E2A65B",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/app-icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
