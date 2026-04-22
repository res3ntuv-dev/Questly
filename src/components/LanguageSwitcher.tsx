"use client";

import { useLanguage } from "@/lib/language-context";

export function LanguageSwitcher({ variant = "card" }: { variant?: "card" | "nav" | "compact" }) {
  const { lang, setLang, t } = useLanguage();

  const toggleLang = () => {
    const newLang = lang === "pl" ? "en" : "pl";
    setLang(newLang);
  };

  // Helper to safely get string translation
  const getText = (key: string): string => t(key) as string;

  // Compact toggle for nav bar
  if (variant === "nav" || variant === "compact") {
    return (
      <button
        onClick={toggleLang}
        className="font-black text-sm flex items-center gap-1 hover:opacity-70 transition-opacity"
        style={{ color: variant === "nav" ? "#555" : "inherit" }}
        title={getText("language.title")}
      >
        <span className="text-base">{lang === "pl" ? "🇵🇱" : "🇬🇧"}</span>
        <span className="uppercase">{lang}</span>
      </button>
    );
  }

  // Card variant for profile/settings page
  return (
    <div className="nb-card p-6 mb-6" style={{ backgroundColor: "#fff" }}>
      <h3 className="text-lg font-black mb-4">{getText("language.title")}</h3>

      <div className="flex gap-2">
        <button
          onClick={() => setLang("pl")}
          className="flex-1 nb-btn"
          style={{
            padding: "12px 8px",
            backgroundColor: lang === "pl" ? "#FFE500" : "#f0f0f0",
            border: lang === "pl" ? "3px solid #000" : "2px solid #ccc",
            boxShadow: lang === "pl" ? "3px 3px 0px #000" : "none",
            transform: lang === "pl" ? "translate(-1px,-1px)" : "none",
          }}
        >
          <span className="text-xl">{getText("language.flagPl")}</span>
          <span className="font-black block mt-1" style={{ fontSize: "0.85rem" }}>{getText("language.pl")}</span>
        </button>
        <button
          onClick={() => setLang("en")}
          className="flex-1 nb-btn"
          style={{
            padding: "12px 8px",
            backgroundColor: lang === "en" ? "#FFE500" : "#f0f0f0",
            border: lang === "en" ? "3px solid #000" : "2px solid #ccc",
            boxShadow: lang === "en" ? "3px 3px 0px #000" : "none",
            transform: lang === "en" ? "translate(-1px,-1px)" : "none",
          }}
        >
          <span className="text-xl">{getText("language.flagEn")}</span>
          <span className="font-black block mt-1" style={{ fontSize: "0.85rem" }}>{getText("language.en")}</span>
        </button>
      </div>

      <p className="text-xs font-medium mt-3" style={{ color: "#666" }}>
        {getText("language.note")}
      </p>
    </div>
  );
}
