import Link from "next/link";
import { QuestlyLogo } from "@/components/QuestlyLogo";

export const metadata = {
  title: "Polityka prywatności | Questly",
  description: "Jak Questly przechowuje i chroni Twoje dane.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#fff" }} className="sticky top-0 z-10 py-4">
        <div className="max-w-3xl mx-auto px-6 flex items-center gap-4">
          <Link href="/" style={{ textDecoration: "none", color: "inherit" }}>
            <QuestlyLogo size="sm" />
          </Link>
          <span className="font-black text-lg">Polityka prywatności</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          <p className="text-sm font-medium mb-8" style={{ color: "#888" }}>Ostatnia aktualizacja: maj 2026</p>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">1. Jakie dane zbieramy</h2>
            <p className="font-medium" style={{ color: "#444" }}>
              Questly zbiera tylko dane niezbędne do działania aplikacji:
            </p>
            <ul className="space-y-2 font-medium" style={{ color: "#444" }}>
              <li>• <strong>Dane konta:</strong> imię/nick, adres email, zaszyfrowane hasło (lub dane od Google OAuth)</li>
              <li>• <strong>Dane zadań:</strong> tytuły zadań, kroki, statusy, daty — wyłącznie Twoje</li>
              <li>• <strong>Dane statystyk:</strong> XP, streak, historia aktywności — do funkcji gamifikacji</li>
              <li>• <strong>Dane techniczne:</strong> logi błędów przez Sentry (anonimizowane)</li>
            </ul>
          </section>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">2. Jak używamy danych</h2>
            <ul className="space-y-2 font-medium" style={{ color: "#444" }}>
              <li>• Do świadczenia usługi (synchronizacja zadań, statystyki, AI dekompozycja)</li>
              <li>• Do generowania planów przez AI — Twoje zadania są przekazywane do Groq API (przetwarzanie AI, bez uczenia się na Twoich danych)</li>
              <li>• Nie sprzedajemy danych. Nie wyświetlamy reklam.</li>
            </ul>
          </section>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">3. Przechowywanie danych</h2>
            <p className="font-medium" style={{ color: "#444" }}>
              Dane są przechowywane na serwerach Railway (UE/US). Hasła są hashowane (bcrypt). Sesje są szyfrowane.
            </p>
          </section>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">4. Twoje prawa</h2>
            <ul className="space-y-2 font-medium" style={{ color: "#444" }}>
              <li>• <strong>Dostęp:</strong> możesz wyeksportować swoje dane z profilu (JSON)</li>
              <li>• <strong>Usunięcie:</strong> możesz usunąć konto w ustawieniach profilu — wszystkie dane są trwale usuwane</li>
              <li>• <strong>Pytania:</strong> napisz na adres podany poniżej</li>
            </ul>
          </section>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">5. Pliki cookie</h2>
            <p className="font-medium" style={{ color: "#444" }}>
              Używamy tylko niezbędnych ciasteczek sesyjnych (NextAuth). Brak ciasteczek śledzących ani reklamowych.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-black">6. Kontakt</h2>
            <p className="font-medium" style={{ color: "#444" }}>
              W sprawach prywatności napisz przez{" "}
              <Link href="/support" style={{ color: "#000", fontWeight: 900 }}>formularz wsparcia</Link>{" "}
              lub bezpośrednio na adres email dostępny w aplikacji.
            </p>
          </section>
        </div>

        <div className="flex gap-4 justify-center">
          <Link href="/" className="nb-btn nb-btn-ghost" style={{ padding: "10px 20px" }}>← Strona główna</Link>
          <Link href="/terms" className="nb-btn nb-btn-ghost" style={{ padding: "10px 20px" }}>Regulamin →</Link>
        </div>
      </main>
    </div>
  );
}
