import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/co-nowego", "/login", "/register"],
        disallow: ["/app", "/profile", "/history", "/stats", "/leaderboard", "/habits", "/calendar", "/weekly-report", "/api/"],
      },
    ],
    sitemap: `${process.env.NEXT_PUBLIC_APP_URL ?? "https://questly.app"}/sitemap.xml`,
  };
}
