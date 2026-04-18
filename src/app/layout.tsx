import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import { Providers } from "@/components/providers";
import { MobileNav } from "@/components/MobileNav";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Questly — Ogarnij ADHD, jeden krok na raz",
  description: "Aplikacja do zarządzania zadaniami zaprojektowana dla mózgu z ADHD. AI rozbija zadania na małe kroki, gamifikacja daje motywację.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Questly",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className={spaceGrotesk.variable}>
      <body className="min-h-screen flex flex-col pb-20 md:pb-0">
        <Providers>{children}</Providers>
        <MobileNav />
      </body>
    </html>
  );
}
