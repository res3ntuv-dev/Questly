"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/language-context";

export default function PrivacyPage() {
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;
  const section1Items = t("privacy.section1Items") as unknown as { bold: string; text: string }[];
  const section2Items = t("privacy.section2Items") as unknown as string[];
  const section4Items = t("privacy.section4Items") as unknown as { bold: string; text: string }[];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-black mb-2">{getText("privacy.title")}</h1>
        <p className="font-medium mb-8" style={{ color: "#555" }}>
          {getText("privacy.lastUpdated")}
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-black mb-3">{getText("privacy.section1Title")}</h2>
            <p className="font-medium mb-2" style={{ color: "#555" }}>
              {getText("privacy.section1Intro")}
            </p>
            <ul className="space-y-2">
              {Array.isArray(section1Items) && section1Items.map((item: { bold: string; text: string }, i: number) => (
                <li key={i} className="font-medium text-sm" style={{ color: "#555" }}>
                  <strong style={{ color: "#000" }}>{item.bold}</strong> {item.text}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("privacy.section2Title")}</h2>
            <ul className="space-y-2">
              {Array.isArray(section2Items) && section2Items.map((item: string, i: number) => (
                <li key={i} className="font-medium text-sm" style={{ color: "#555" }}>• {item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("privacy.section3Title")}</h2>
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {getText("privacy.section3Text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("privacy.section4Title")}</h2>
            <ul className="space-y-2">
              {Array.isArray(section4Items) && section4Items.map((item: { bold: string; text: string }, i: number) => (
                <li key={i} className="font-medium text-sm" style={{ color: "#555" }}>
                  <strong style={{ color: "#000" }}>{item.bold}</strong> {item.text}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("privacy.section5Title")}</h2>
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {getText("privacy.section5Text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black mb-3">{getText("privacy.section6Title")}</h2>
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {getText("privacy.section6Text")}{" "}
              <Link href="/support" className="font-bold underline" style={{ color: "#000" }}>{getText("privacy.section6Link")}</Link>{" "}
              {getText("privacy.section6Suffix")}
            </p>
          </section>
        </div>

        <div className="flex justify-between mt-12">
          <Link href="/" className="nb-btn nb-btn-ghost" style={{ padding: "8px 16px" }}>{getText("privacy.backHome")}</Link>
          <Link href="/terms" className="nb-btn nb-btn-ghost" style={{ padding: "8px 16px" }}>{getText("privacy.toTerms")}</Link>
        </div>
      </div>
    </div>
  );
}
