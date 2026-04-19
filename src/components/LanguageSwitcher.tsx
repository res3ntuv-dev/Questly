"use client";

import { useState, useEffect } from "react";
import { Globe } from "lucide-react";

const LANGUAGES = [
  { id: "pl", name: "Polski", flag: "🇵🇱" },
  { id: "en", name: "English", flag: "🇬🇧" },
];

export function LanguageSwitcher() {
  const [currentLang, setCurrentLang] = useState("pl");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("lang") || "pl";
    setCurrentLang(saved);
    document.documentElement.lang = saved;
  }, []);

  function handleChange(lang: string) {
    localStorage.setItem("lang", lang);
    setCurrentLang(lang);
    document.documentElement.lang = lang;
    window.location.reload();
  }

  if (!mounted) return null;

  const current = LANGUAGES.find((l) => l.id === currentLang) || LANGUAGES[0];

  return (
    <div className="nb-card p-6 mb-6" style={{ backgroundColor: "#fff" }}>
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: "#00D4FF", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
        >
          <Globe size={16} strokeWidth={2.5} />
        </div>
        <h3 className="text-lg font-black">Język / Language</h3>
      </div>

      <div className="flex gap-2">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.id}
            onClick={() => handleChange(lang.id)}
            className="flex-1 nb-btn"
            style={{
              padding: "12px 8px",
              backgroundColor: currentLang === lang.id ? "#FFE500" : "#f0f0f0",
              border: currentLang === lang.id ? "3px solid #000" : "2px solid #ccc",
              boxShadow: currentLang === lang.id ? "3px 3px 0px #000" : "none",
              transform: currentLang === lang.id ? "translate(-1px,-1px)" : "none",
            }}
          >
            <span className="text-xl">{lang.flag}</span>
            <span className="font-black block mt-1" style={{ fontSize: "0.85rem" }}>{lang.name}</span>
          </button>
        ))}
      </div>

      <p className="text-xs font-medium mt-3" style={{ color: "#666" }}>
        Zmiana języka przeładuje stronę. Some content may remain in original language.
      </p>
    </div>
  );
}
