"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "pl" | "en";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string | string[] | Record<string, string>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

import { translations } from "./translations";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("pl");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("questly-lang") as Language;
    if (saved === "pl" || saved === "en") {
      setLangState(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const setLang = (newLang: Language) => {
    localStorage.setItem("questly-lang", newLang);
    setLangState(newLang);
    document.documentElement.lang = newLang;
  };

  const t = (key: string) => {
    const keys = key.split(".");
    let value: unknown = translations[lang];
    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = (value as Record<string, unknown>)[k];
      } else {
        return key;
      }
    }
    return value as string | string[] | Record<string, string>;
  };

  if (!mounted) {
    return (
      <LanguageContext.Provider value={{ lang: "pl", setLang: () => {}, t: () => "" }}>
        {children}
      </LanguageContext.Provider>
    );
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
