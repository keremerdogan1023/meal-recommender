import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ne yesem?", short_name: "Ne yesem?", start_url: "/", display: "standalone",
    background_color: "#1f1612", theme_color: "#1f1612",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
