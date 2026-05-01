import Link from "next/link";
import { QuestlyLogo } from "@/components/QuestlyLogo";

export const metadata = {
  title: "Regulamin | Questly",
  description: "Warunki korzystania z aplikacji Questly.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#fff" }} className="sticky top-0 z-10 py-4">
        <div className="max-w-3xl mx-auto px-6 flex items-center gap-4">
          <Link href="/" style={{ textDecoration: "none", color: "inherit" }}>
            <QuestlyLogo size="sm" />
          </Link>
          <span className="font-black text-lg">Regulamin</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          <p className="text-sm font-medium mb-8" style={{ color: "#888" }}>Ostatnia aktualizacja: maj 2026</p>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">1. Kto świadczy usługę</h2>
            <p className="font-medium" style={{ color: "#444" }}>
              Questly to aplikacja webowa do zarządzania zadaniami, dostępna pod adresem questly.app, prowadzona jako projekt indie.
            </p>
          </section>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">2. Warunki korzystania</h2>
            <ul className="space-y-2 font-medium" style={{ color: "#444" }}>
              <li>• Musisz mieć ukończone 13 lat, aby korzystać z Questly</li>
              <li>• Jeden użytkownik = jedno konto</li>
              <li>• Nie wolno używać aplikacji do przesyłania treści nielegalnych, szkodliwych lub spamu</li>
              <li>• Nie wolno próbować złamać zabezpieczeń ani przeciążać serwerów</li>
            </ul>
          </section>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">3. Plan Free i płatny</h2>
            <ul className="space-y-2 font-medium" style={{ color: "#444" }}>
              <li>• Plan Free jest dostępny bezterminowo z limitami (5 zadań, 3× AI dziennie)</li>
              <li>• Płatny Membership jest realizowany przez Ko-fi i podlega ich regulaminowi</li>
              <li>• Możemy zmienić limity planów z 30-dniowym wyprzedzeniem</li>
            </ul>
          </section>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">4. Dostępność usługi</h2>
            <p className="font-medium" style={{ color: "#444" }}>
              Staramy się zapewnić ciągłość działania, ale nie gwarantujemy 100% uptime. Możemy czasowo wyłączyć usługę w celu konserwacji.
              Projekt indie — brak SLA.
            </p>
          </section>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">5. Własność treści</h2>
            <p className="font-medium" style={{ color: "#444" }}>
              Twoje zadania i dane należą do Ciebie. Questly nie rości sobie żadnych praw do Twoich treści.
              Możesz je wyeksportować lub usunąć w dowolnym momencie.
            </p>
          </section>

          <section className="space-y-4 mb-8">
            <h2 className="text-xl font-black">6. Ograniczenie odpowiedzialności</h2>
            <p className="font-medium" style={{ color: "#444" }}>
              Questly jest dostarczany &quot;tak jak jest&quot;. Nie ponosimy odpowiedzialności za utratę danych
              spowodowaną błędem technicznym, jednak robimy regularne kopie zapasowe.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-black">7. Zmiany regulaminu</h2>
            <p className="font-medium" style={{ color: "#444" }}>
              O istotnych zmianach poinformujemy emailem lub przez komunikat w aplikacji z 14-dniowym wyprzedzeniem.
            </p>
          </section>
        </div>

        <div className="flex gap-4 justify-center">
          <Link href="/" className="nb-btn nb-btn-ghost" style={{ padding: "10px 20px" }}>← Strona główna</Link>
          <Link href="/privacy" className="nb-btn nb-btn-ghost" style={{ padding: "10px 20px" }}>Polityka prywatności →</Link>
        </div>
      </main>
    </div>
  );
}
