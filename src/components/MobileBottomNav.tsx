"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutList, Inbox, Flame, BarChart2 } from "lucide-react";

const NAV_ITEMS = [
  { href: "/app", icon: Home, label: "Główna" },
  { href: "/all-tasks", icon: LayoutList, label: "Zadania" },
  { href: "/inbox", icon: Inbox, label: "Inbox" },
  { href: "/habits", icon: Flame, label: "Nawyki" },
  { href: "/stats", icon: BarChart2, label: "Statystyki" },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden"
      style={{
        backgroundColor: "#fff",
        borderTop: "2px solid #000",
        boxShadow: "0 -3px 0 #000",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
        const active = pathname === href || (href !== "/app" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5"
            style={{
              backgroundColor: active ? "#FFE500" : "transparent",
              color: active ? "#000" : "#888",
              textDecoration: "none",
              minHeight: "56px",
            }}
          >
            <Icon size={22} strokeWidth={active ? 2.5 : 2} />
            <span
              className="font-black"
              style={{ fontSize: "0.6rem", letterSpacing: "0.02em" }}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
