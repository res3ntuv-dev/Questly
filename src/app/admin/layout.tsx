"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { TrendingUp, MessageSquare, Send, Crown, Shield } from "lucide-react";

type BadgeCounts = {
  pendingReviews: number;
  newFeedbacks: number;
  waitlistCount: number;
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [badges, setBadges] = useState<BadgeCounts>({
    pendingReviews: 0,
    newFeedbacks: 0,
    waitlistCount: 0,
  });

  useEffect(() => {
    async function loadBadges() {
      try {
        const [reviewsRes, feedbackRes, waitlistRes] = await Promise.allSettled([
          fetch("/api/admin/reviews").then(r => r.ok ? r.json() : []),
          fetch("/api/admin/feedback?limit=1").then(r => r.ok ? r.json() : { total: 0 }),
          fetch("/api/pro-waitlist").then(r => r.ok ? r.json() : { count: 0 }),
        ]);

        const reviews = reviewsRes.status === "fulfilled" ? reviewsRes.value : [];
        const feedbackData = feedbackRes.status === "fulfilled" ? feedbackRes.value : { total: 0 };
        const waitlistData = waitlistRes.status === "fulfilled" ? waitlistRes.value : { count: 0 };

        setBadges({
          pendingReviews: Array.isArray(reviews) ? reviews.filter((r: { approved: boolean }) => !r.approved).length : 0,
          newFeedbacks: feedbackData?.total ?? 0,
          waitlistCount: waitlistData?.count ?? 0,
        });
      } catch {
        // silently fail
      }
    }
    loadBadges();
    const interval = setInterval(loadBadges, 60_000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { label: "Statystyki", href: "/admin", icon: TrendingUp, badge: 0 },
    { label: "Opinie", href: "/admin/reviews", icon: MessageSquare, badge: badges.pendingReviews },
    { label: "Feedback", href: "/admin/feedback", icon: Send, badge: badges.newFeedbacks },
    { label: "Pro Waitlist", href: "/admin/pro-waitlist", icon: Crown, badge: badges.waitlistCount },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#000" }} className="py-4">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-black"
              style={{ backgroundColor: "#FFE500", border: "2px solid #FFE500" }}
            >
              Q
            </div>
            <span className="font-black text-lg" style={{ color: "#fff" }}>
              Admin Panel
            </span>
            <span
              className="ml-2 px-2 py-0.5 rounded text-xs font-black"
              style={{ backgroundColor: "#FF6B6B", color: "#fff" }}
            >
              <Shield size={10} className="inline mr-1" />
              ADMIN
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-sm transition-all"
                  style={{
                    backgroundColor: isActive ? "#FFE500" : "transparent",
                    color: isActive ? "#000" : "#fff",
                    border: isActive ? "2px solid #FFE500" : "2px solid transparent",
                  }}
                >
                  <item.icon size={14} />
                  {item.label}
                  {item.badge > 0 && (
                    <span
                      className="ml-1 px-1.5 py-0.5 rounded-full text-xs font-black"
                      style={{ backgroundColor: "#FF6B6B", color: "#fff" }}
                    >
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}
            <div style={{ width: "1px", height: "20px", backgroundColor: "#444", margin: "0 8px" }} />
            <a
              href="/app"
              className="nb-btn"
              style={{ backgroundColor: "#FFE500", padding: "6px 14px", fontSize: "0.85rem" }}
            >
              ← App
            </a>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
