import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const CHANGELOG = [
  {
    version: "1.7",
    date: "Kwiecień 2026",
    badge: "🚀 Nowe",
    badgeColor: "#B8FF57",
    items: [
      "Demo AI bez rejestracji — przetestuj dekompozycję na landing page",
      "Google OAuth — logowanie jednym kliknięciem",
      "Daily Challenges — codzienne wyzwania z bonusem XP",
      "Ambient sounds w Focus Mode — brown noise, deszcz, kawiarnia",
      "Smart reschedule — AI proponuje nowy deadline przekroczonych zadań",
      "Limity Free tier — 5 zadań i 3× AI dekompozycje dziennie",
      "Dark mode auto — wykrywanie preferencji systemu",
      "Dynamiczny licznik użytkowników na stronie głównej",
    ],
  },
  {
    version: "1.6",
    date: "Marzec 2026",
    badge: "✨ Ulepszenia",
    badgeColor: "#00D4FF",
    items: [
      "Font size switcher — 4 rozmiary dla lepszej dostępności",
      "i18n — tłumaczenia PL/EN z przełącznikiem w profilu",
      "Task queue — kolejka zadań na jutro/później",
      "Shutdown Ritual — wieczorny rytuał końca dnia",
      "Distraction Log — szybkie logowanie rozproszeń",
      "Energy Tracker — poziom energii 1-5 z historią",
      "Voice input — dyktowanie zadań (Web Speech API, pl-PL)",
    ],
  },
  {
    version: "1.5",
    date: "Luty 2026",
    badge: "🎮 Gamifikacja",
    badgeColor: "#FFE500",
    items: [
      "16 osiągnięć z rzadkościami (common/rare/epic/legendary)",
      "LevelUpModal — animowana celebracja awansu",
      "Streak freeze — ochrona passy przy chorobie/urlopie",
      "5 motywów UI (domyślny, dark, coral, ocean, warm)",
      "Share streak — karta postępów do social media (Canvas API)",
      "Leaderboard opt-in — ranking globalny",
    ],
  },
  {
    version: "1.4",
    date: "Styczeń 2026",
    badge: "🤖 AI",
    badgeColor: "#FF6B6B",
    items: [
      "AI Daily Planning — AI proponuje kolejność zadań na dziś",
      "AI Chat — rozmowa z asystentem ADHD",
      "Weekly AI Report — tygodniowy digest emailem",
      "Daily Check-in z analizą nastroju",
      "Tryb Kryzysowy v2 — plan awaryjny na 2h",
      "Pamięć AI (kontekst per user)",
    ],
  },
  {
    version: "1.3",
    date: "Grudzień 2025",
    badge: "📱 Mobile",
    badgeColor: "#B8FF57",
    items: [
      "PWA — instalacja na telefonie",
      "Push notifications",
      "Mobile bottom nav — auto-hide on scroll",
      "Focus Mode — pełnoekranowy tryb skupienia z timerem SVG",
      "Body Doubling — wirtualna sesja z innymi",
    ],
  },
  {
    version: "1.0",
    date: "Listopad 2025",
    badge: "🎉 Launch",
    badgeColor: "#00D4FF",
    items: [
      "AI dekompozycja zadań (Groq Llama)",
      "XP + streaki + poziomy",
      "Pomodoro timer z animacją",
      "Drag & drop kroków",
      "Due dates + recurring tasks",
      "Historia zadań i statystyki",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="max-w-2xl mx-auto px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 font-bold mb-8" style={{ color: "#555" }}>
          <ArrowLeft size={18} /> Strona główna
        </Link>

        <div className="mb-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-black text-sm mb-4"
            style={{ backgroundColor: "#B8FF57", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
          >
            📋 Co nowego
          </div>
          <h1 className="text-4xl font-black mb-2">Changelog</h1>
          <p className="font-medium" style={{ color: "#555" }}>
            Historia aktualizacji Questly — aplikacja stale się rozwija.
          </p>
        </div>

        <div className="space-y-8">
          {CHANGELOG.map((release) => (
            <div key={release.version} className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <div
                  className="font-black text-lg"
                  style={{ minWidth: "48px" }}
                >
                  v{release.version}
                </div>
                <div
                  className="px-3 py-1 rounded-lg font-black text-sm"
                  style={{ backgroundColor: release.badgeColor, border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
                >
                  {release.badge}
                </div>
                <div className="font-medium text-sm" style={{ color: "#888" }}>{release.date}</div>
              </div>
              <ul className="space-y-2">
                {release.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-medium">
                    <span style={{ color: "#B8FF57", flexShrink: 0, marginTop: "2px" }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="font-medium mb-4" style={{ color: "#555" }}>Masz pomysł na nową funkcję?</p>
          <Link
            href="/app"
            className="nb-btn nb-btn-primary"
            style={{ padding: "12px 32px" }}
          >
            Otwórz aplikację →
          </Link>
        </div>
      </div>
    </div>
  );
}
