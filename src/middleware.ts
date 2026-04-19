export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: [
    "/app/:path*",
    "/profile/:path*",
    "/habits/:path*",
    "/history/:path*",
    "/calendar/:path*",
    "/stats/:path*",
    "/leaderboard/:path*",
    "/weekly-report/:path*",
    "/onboarding/:path*",
  ],
};
