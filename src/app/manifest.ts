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
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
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
