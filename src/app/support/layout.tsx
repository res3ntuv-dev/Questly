import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pomoc i Kontakt",
  description: "Potrzebujesz pomocy z Questly? Skontaktuj się z nami, sprawdź FAQ lub zgłoś problem.",
};

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
