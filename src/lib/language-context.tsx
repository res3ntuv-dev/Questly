"use client";

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { pl } from "./translations.pl";

type Language = "pl" | "en";
type TranslationDict = typeof pl;

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string | string[] | Record<string, string>;
  tString: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function lookup(dict: TranslationDict, key: string): string | string[] | Record<string, string> {
  const keys = key.split(".");
  let value: unknown = dict;
  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = (value as Record<string, unknown>)[k];
    } else {
      return key;
    }
  }
  return value as string | string[] | Record<string, string>;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("pl");
  const [mounted, setMounted] = useState(false);
  const enRef = useRef<TranslationDict | null>(null);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("questly-lang") as Language;
    if (saved === "en") {
      import("./translations.en").then((m) => {
        enRef.current = m.en as unknown as TranslationDict;
        setLangState("en");
      });
      document.documentElement.lang = "en";
    } else {
      document.documentElement.lang = "pl";
    }
  }, []);

  const setLang = (newLang: Language) => {
    localStorage.setItem("questly-lang", newLang);
    document.cookie = `questly-lang=${newLang};path=/;max-age=31536000;SameSite=Lax`;
    document.documentElement.lang = newLang;
    if (newLang === "en" && !enRef.current) {
      import("./translations.en").then((m) => {
        enRef.current = m.en as unknown as TranslationDict;
        setLangState("en");
      });
    } else {
      setLangState(newLang);
    }
  };

  const t = (key: string) => {
    const dict = lang === "en" && enRef.current ? enRef.current : pl;
    return lookup(dict, key);
  };

  const tString = (key: string): string => {
    const result = t(key);
    if (typeof result === "string") return result;
    if (Array.isArray(result)) return result.join(", ");
    return key; // Fallback for objects
  };

  if (!mounted) {
    return (
      <LanguageContext.Provider value={{ lang: "pl", setLang: () => {}, t: () => "", tString: () => "" }}>
        {children}
      </LanguageContext.Provider>
    );
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, tString }}>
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
