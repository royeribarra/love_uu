import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Love uu",
    short_name: "Love uu",
    description: "Un espacio privado para dos: una pregunta al día, zumbidos y sus recuerdos.",
    lang: "es-PE",
    start_url: "/continuar",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F5EEEA",
    theme_color: "#F5EEEA",
    categories: ["lifestyle", "social"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
