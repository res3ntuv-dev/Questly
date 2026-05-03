"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { CheckSquare, User, Inbox, Flame, LayoutList } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

const NAV_LINKS = [
  { labelKey: "nav.tasks", href: "/app", icon: <CheckSquare size={20} aria-hidden="true" /> },
  { labelKey: "nav.allTasks", href: "/all-tasks", icon: <LayoutList size={20} aria-hidden="true" /> },
  { labelKey: "nav.inbox", href: "/inbox", icon: <Inbox size={20} aria-hidden="true" /> },
  { labelKey: "nav.habits", href: "/habits", icon: <Flame size={20} aria-hidden="true" /> },
  { labelKey: "nav.profile", href: "/profile", icon: <User size={20} aria-hidden="true" /> },
];

const APP_PATHS = ["/app", "/all-tasks", "/inbox", "/notes", "/projects", "/goals", "/accountability", "/profile", "/history", "/leaderboard", "/achievements", "/stats", "/habits", "/calendar", "/weekly-report", "/onboarding", "/trash"];

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  const isAppRoute = APP_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));

  useEffect(() => {
    if (!isAppRoute) return;
    function onScroll() {
      const current = window.scrollY;
      if (current < 10) {
        setVisible(true);
      } else if (current > lastScrollY.current + 8) {
        setVisible(false);
      } else if (current < lastScrollY.current - 8) {
        setVisible(true);
      }
      lastScrollY.current = current;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isAppRoute]);

  if (!isAppRoute) return null;

  return (
    <>
    <div className="md:hidden h-20" aria-hidden="true" suppressHydrationWarning />
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50"
      aria-label="Nawigacja mobilna"
      suppressHydrationWarning
      style={{
        borderTop: "3px solid #000",
        backgroundColor: "var(--background, #FFFEF0)",
        transform: visible ? "translateY(0)" : "translateY(100%)",
        transition: "transform 200ms ease",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="flex items-stretch">
        {NAV_LINKS.map(({ labelKey, href, icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          const label = t(labelKey) as string;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="flex-1 flex flex-col items-center justify-center gap-1 py-3"
              style={{
                color: active ? "#000" : "#888",
                fontWeight: active ? 900 : 600,
                fontSize: "10px",
                textDecoration: "none",
                borderTop: active ? "3px solid #FFE500" : "3px solid transparent",
                backgroundColor: active ? "#FFFACC" : "transparent",
                transition: "background-color 150ms",
              }}
            >
              {icon}
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
    </>
  );
}
