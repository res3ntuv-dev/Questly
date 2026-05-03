import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import { cookies, headers } from "next/headers";
import { Providers } from "@/components/providers";
import { MobileNav } from "@/components/MobileNav";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { CookieConsent } from "@/components/CookieConsent";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://questly.app";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: "Questly — Ogarnij ADHD, jeden krok na raz", template: "%s | Questly" },
  description: "Aplikacja do zarządzania zadaniami zaprojektowana dla mózgu z ADHD. AI rozbija zadania na małe kroki, gamifikacja daje motywację.",
  keywords: ["ADHD", "produktywność", "zadania", "AI", "gamifikacja", "focus", "pomodoro", "dekompozycja"],
  authors: [{ name: "Questly" }],
  creator: "Questly",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "pl_PL",
    url: APP_URL,
    siteName: "Questly",
    title: "Questly — Ogarnij ADHD, jeden krok na raz",
    description: "AI rozbija Twoje zadania na małe kroki. Gamifikacja daje motywację. Zaprojektowane dla mózgu z ADHD.",
    images: [{ url: "/icons/og-image.png", width: 1200, height: 630, alt: "Questly — Zadania dla ADHD" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Questly — Ogarnij ADHD, jeden krok na raz",
    description: "AI rozbija Twoje zadania na małe kroki. Gamifikacja daje motywację.",
    images: ["/icons/og-image.png"],
  },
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const lang = cookieStore.get("questly-lang")?.value === "en" ? "en" : "pl";
  const headerStore = await headers();
  const nonce = headerStore.get("x-nonce") ?? "";
  return (
    <html lang={lang} className={spaceGrotesk.variable}>
      <head>
        {/* Preconnect to font resources for faster loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen flex flex-col">
        <ErrorBoundary>
          <Providers initialLanguage={lang}>
            {children}
            <CookieConsent />
            <MobileNav />
          </Providers>
        </ErrorBoundary>
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Questly",
              url: APP_URL,
              description: "Task management app designed for the ADHD brain. AI breaks tasks into small steps, gamification provides motivation.",
              applicationCategory: "ProductivityApplication",
              operatingSystem: "Web",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
            }),
          }}
        />
      </body>
    </html>
  );
}
