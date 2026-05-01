"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/lib/language-context";
import { QuestlyLogo } from "@/components/QuestlyLogo";

export function LandingNav() {
  const { status } = useSession();
  const { t } = useLanguage();
  const getText = (key: string) => t(key) as string;
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!mobileOpen) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node) &&
          triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [mobileOpen]);

  // Close on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") { setMobileOpen(false); triggerRef.current?.focus(); }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [mobileOpen]);

  function close() { setMobileOpen(false); }

  return (
    <nav style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" aria-label="Strona główna Questly" style={{ textDecoration: "none", color: "inherit" }}>
          <QuestlyLogo size="lg" />
        </Link>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-3">
          <Link href="#jak-dziala" className="font-bold text-sm" style={{ color: "#555" }}>{getText("nav.howItWorks")}</Link>
          <Link href="#faq" className="font-bold text-sm" style={{ color: "#555" }}>{getText("nav.faq")}</Link>
          <Link href="#cennik" className="font-bold text-sm" style={{ color: "#555" }}>{getText("nav.pricing")}</Link>
          <LanguageSwitcher variant="nav" />
          {status === "authenticated" ? (
            <Link href="/app" className="nb-btn nb-btn-primary" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
              {getText("nav.toApp")}
            </Link>
          ) : (
            <>
              <Link href="/login" className="nb-btn nb-btn-ghost" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
                {getText("nav.login")}
              </Link>
              <Link href="/register" className="nb-btn nb-btn-primary" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
                {getText("nav.startFree")}
              </Link>
            </>
          )}
        </div>

        {/* Mobile: primary CTA + hamburger */}
        <div className="flex sm:hidden items-center gap-2">
          {status === "authenticated" ? (
            <Link href="/app" className="nb-btn nb-btn-primary" style={{ padding: "7px 14px", fontSize: "0.85rem" }}>
              {getText("nav.toApp")}
            </Link>
          ) : (
            <Link href="/register" className="nb-btn nb-btn-primary" style={{ padding: "7px 14px", fontSize: "0.85rem" }}>
              {getText("nav.startFree")}
            </Link>
          )}
          <button
            ref={triggerRef}
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Zamknij menu" : "Otwórz menu"}
            className="nb-btn nb-btn-ghost"
            style={{ padding: "7px" }}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          ref={menuRef}
          role="menu"
          aria-label="Menu nawigacyjne"
          style={{ borderTop: "2px solid #000", backgroundColor: "#FFFEF0" }}
          className="sm:hidden"
        >
          <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col gap-1">
            <Link
              href="#jak-dziala"
              role="menuitem"
              onClick={close}
              className="font-bold text-sm py-3 border-b"
              style={{ color: "#333", borderColor: "#e0e0e0" }}
            >
              {getText("nav.howItWorks")}
            </Link>
            <Link
              href="#faq"
              role="menuitem"
              onClick={close}
              className="font-bold text-sm py-3 border-b"
              style={{ color: "#333", borderColor: "#e0e0e0" }}
            >
              {getText("nav.faq")}
            </Link>
            <Link
              href="#cennik"
              role="menuitem"
              onClick={close}
              className="font-bold text-sm py-3 border-b"
              style={{ color: "#333", borderColor: "#e0e0e0" }}
            >
              {getText("nav.pricing")}
            </Link>
            <div className="py-3 border-b" style={{ borderColor: "#e0e0e0" }}>
              <LanguageSwitcher variant="nav" />
            </div>
            {status !== "authenticated" && (
              <Link
                href="/login"
                role="menuitem"
                onClick={close}
                className="font-bold text-sm py-3"
                style={{ color: "#333" }}
              >
                {getText("nav.login")}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
