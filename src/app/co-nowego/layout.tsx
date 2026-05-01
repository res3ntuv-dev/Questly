import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Co nowego",
  description: "Sprawdź najnowsze aktualizacje, poprawki i nowe funkcje w Questly — historia zmian aplikacji.",
};

export default function ChangelogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
