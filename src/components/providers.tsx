"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { QuickAdd } from "@/components/QuickAdd";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={true} refetchInterval={5 * 60}>
      <ThemeProvider />
      {children}
      <QuickAdd />
    </SessionProvider>
  );
}
