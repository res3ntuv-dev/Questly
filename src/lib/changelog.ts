export interface ChangelogRelease {
  version: string;
  date: string;
  badge: string;
  badgeColor: string;
  items: string[];
}

export const CHANGELOG: ChangelogRelease[] = [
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
