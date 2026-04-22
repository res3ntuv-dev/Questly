"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/language-context";

export function CtaFinalSection() {
  const { t, lang } = useLanguage();
  const getText = (key: string) => t(key) as string;
  const [userCount, setUserCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/stats/users")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { if (d?.count) setUserCount(d.count); })
      .catch(() => {});
  }, []);

  return (
    <section style={{ borderTop: "3px solid #000", backgroundColor: "#000" }} className="py-24">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h2 className="text-4xl lg:text-5xl font-black mb-4" style={{ color: "#FFE500" }}>
          {getText("ctaFinal.title")}
        </h2>
        <p className="text-lg font-medium mb-8" style={{ color: "#aaa" }}>
          {getText("ctaFinal.subtitle")}
        </p>
        <Link href="/register" className="nb-btn nb-btn-primary text-xl" style={{ padding: "18px 48px" }}>
          {getText("ctaFinal.button")} <ArrowRight size={22} />
        </Link>
        <p className="mt-4 text-sm font-medium" style={{ color: "#666" }}>
          {userCount && userCount > 5
            ? getText("ctaFinal.socialProof").replace("{count}", userCount.toLocaleString(lang === "pl" ? "pl-PL" : "en-US"))
            : getText("ctaFinal.socialProofShort")}
        </p>
      </div>
    </section>
  );
}
