"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { QuickAdd } from "@/components/QuickAdd";
import { LanguageProvider } from "@/lib/language-context";

export function Providers({ children, initialLanguage }: { children: React.ReactNode; initialLanguage?: "pl" | "en" }) {
  return (
    <SessionProvider refetchOnWindowFocus={false} refetchWhenOffline={false}>
      <LanguageProvider initialLanguage={initialLanguage}>
        <ThemeProvider />
        {children}
        <QuickAdd />
      </LanguageProvider>
    </SessionProvider>
  );
}
