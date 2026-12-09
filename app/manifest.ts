import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "QuakeReady",
    short_name: "QuakeReady",
    description: "Earthquake go-bag checklist, expiry reminders and an offline family plan.",
    start_url: "/app",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#c2410c",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
