import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Questly — ADHD Task Manager",
    short_name: "Questly",
    description: "Jeden krok na raz. AI rozbija zadania dla mózgu z ADHD.",
    start_url: "/app",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFEF0",
    theme_color: "#FFE500",
    categories: ["productivity", "education"],
    icons: [
      {
        src: "/icons/192/route",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/512/route",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/512/route",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Dodaj zadanie",
        url: "/app?action=new",
        description: "Szybko dodaj nowe zadanie",
      },
      {
        name: "Tryb Kryzysowy",
        url: "/app?action=crisis",
        description: "Uruchom tryb kryzysowy",
      },
    ],
  };
}
