"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/language-context";

export default function TermsPage() {
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;
  const section2Items = t("terms.section2Items") as unknown as string[];
  const section3Items = t("terms.section3Items") as unknown as string[];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-black mb-2">{getText("terms.title")}</h1>
        <p className="font-medium mb-8" style={{ color: "#555" }}>
          {getText("terms.lastUpdated")}
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-black mb-3">{getText("terms.section1Title")}</h2>
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {getText("terms.section1Text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("terms.section2Title")}</h2>
            <ul className="space-y-2">
              {Array.isArray(section2Items) && section2Items.map((item: string, i: number) => (
                <li key={i} className="font-medium text-sm" style={{ color: "#555" }}>• {item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("terms.section3Title")}</h2>
            <ul className="space-y-2">
              {Array.isArray(section3Items) && section3Items.map((item: string, i: number) => (
                <li key={i} className="font-medium text-sm" style={{ color: "#555" }}>• {item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("terms.section4Title")}</h2>
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {getText("terms.section4Text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("terms.section5Title")}</h2>
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {getText("terms.section5Text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("terms.section6Title")}</h2>
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {getText("terms.section6Text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("terms.section7Title")}</h2>
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {getText("terms.section7Text")}
            </p>
          </section>
        </div>

        <div className="flex justify-between mt-12">
          <Link href="/" className="nb-btn nb-btn-ghost" style={{ padding: "8px 16px" }}>{getText("terms.backHome")}</Link>
          <Link href="/privacy" className="nb-btn nb-btn-ghost" style={{ padding: "8px 16px" }}>{getText("terms.toPrivacy")}</Link>
        </div>
      </div>
    </div>
  );
}
