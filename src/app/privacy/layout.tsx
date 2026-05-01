import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Polityka Prywatności",
  description: "Dowiedz się jak Questly przetwarza Twoje dane osobowe i chroni Twoją prywatność zgodnie z RODO.",
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
