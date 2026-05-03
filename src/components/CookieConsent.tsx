"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/language-context";

export function CookieConsent() {
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem("questly-cookie-ok");
    if (!dismissed) setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50"
      style={{ animation: "fadeSlideIn 0.3s ease" }}
      suppressHydrationWarning
    >
      <div
        className="nb-card p-4 flex items-center gap-3"
        style={{ backgroundColor: "#fff" }}
      >
        <p className="text-xs font-medium flex-1" style={{ color: "#555" }}>
          {getText("cookieConsent.message")}
        </p>
        <button
          onClick={() => {
            localStorage.setItem("questly-cookie-ok", "1");
            setVisible(false);
          }}
          className="nb-btn nb-btn-primary flex-shrink-0"
          style={{ padding: "6px 14px", fontSize: "0.75rem" }}
        >
          {getText("cookieConsent.accept")}
        </button>
      </div>
    </div>
  );
}
