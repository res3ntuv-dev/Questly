"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { QuickAdd } from "@/components/QuickAdd";
import { LanguageProvider } from "@/lib/language-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={false} refetchWhenOffline={false}>
      <LanguageProvider>
        <ThemeProvider />
        {children}
        <QuickAdd />
      </LanguageProvider>
    </SessionProvider>
  );
}
