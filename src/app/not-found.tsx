"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/language-context";

export default function NotFound() {
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="nb-card p-10 text-center max-w-md" style={{ backgroundColor: "#fff" }}>
        <div className="text-6xl mb-4">🗺️</div>
        <h1 className="text-3xl font-black mb-2">{getText("notFound.title")}</h1>
        <p className="font-medium mb-6" style={{ color: "#555" }}>
          {getText("notFound.subtitle")}
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link
            href="/"
            className="nb-btn nb-btn-primary"
            style={{ padding: "12px 24px" }}
          >
            {getText("notFound.home")}
          </Link>
          <Link
            href="/app"
            className="nb-btn nb-btn-dark"
            style={{ padding: "12px 24px" }}
          >
            {getText("notFound.openApp")}
          </Link>
        </div>
      </div>
    </div>
  );
}
