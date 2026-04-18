export type TaskTemplate = {
  id: string;
  emoji: string;
  label: string;
  title: string;
  tag: string;
  priority: string;
  steps: { title: string; estimatedMinutes: number }[];
};

export const TASK_TEMPLATES: TaskTemplate[] = [
  {
    id: "study",
    emoji: "📚",
    label: "Nauka",
    title: "Nauka materiału",
    tag: "nauka",
    priority: "HIGH",
    steps: [
      { title: "Przejrzyj notatki z ostatniej lekcji", estimatedMinutes: 10 },
      { title: "Przeczytaj nowy materiał", estimatedMinutes: 20 },
      { title: "Zrób podsumowanie własnymi słowami", estimatedMinutes: 10 },
      { title: "Rozwiąż ćwiczenia / zadania", estimatedMinutes: 15 },
    ],
  },
  {
    id: "work-report",
    emoji: "💼",
    label: "Raport",
    title: "Napisz raport",
    tag: "praca",
    priority: "HIGH",
    steps: [
      { title: "Zbierz dane i materiały", estimatedMinutes: 15 },
      { title: "Napisz wstęp i cel raportu", estimatedMinutes: 10 },
      { title: "Wypełnij główną treść", estimatedMinutes: 25 },
      { title: "Przejrzyj i popraw błędy", estimatedMinutes: 10 },
    ],
  },
  {
    id: "email",
    emoji: "📧",
    label: "Ważny email",
    title: "Napisz ważnego emaila",
    tag: "praca",
    priority: "NORMAL",
    steps: [
      { title: "Określ cel wiadomości", estimatedMinutes: 5 },
      { title: "Napisz szkic treści", estimatedMinutes: 10 },
      { title: "Przejrzyj i wyślij", estimatedMinutes: 5 },
    ],
  },
  {
    id: "clean",
    emoji: "🧹",
    label: "Sprzątanie",
    title: "Posprzątaj pokój",
    tag: "dom",
    priority: "LOW",
    steps: [
      { title: "Zbierz rzeczy z podłogi", estimatedMinutes: 5 },
      { title: "Wytrzep/odkurz", estimatedMinutes: 10 },
      { title: "Przetrzyj powierzchnie", estimatedMinutes: 10 },
      { title: "Wynieś śmieci", estimatedMinutes: 5 },
    ],
  },
  {
    id: "workout",
    emoji: "💪",
    label: "Trening",
    title: "Trening domowy",
    tag: "zdrowie",
    priority: "NORMAL",
    steps: [
      { title: "Rozgrzewka 5 min", estimatedMinutes: 5 },
      { title: "Ćwiczenia główne", estimatedMinutes: 20 },
      { title: "Stretching / rozciąganie", estimatedMinutes: 10 },
    ],
  },
  {
    id: "groceries",
    emoji: "🛒",
    label: "Zakupy",
    title: "Zrób zakupy",
    tag: "dom",
    priority: "NORMAL",
    steps: [
      { title: "Napisz listę zakupów", estimatedMinutes: 5 },
      { title: "Sprawdź co brakuje w lodówce", estimatedMinutes: 5 },
      { title: "Jedź do sklepu i kup wszystko", estimatedMinutes: 30 },
    ],
  },
  {
    id: "project",
    emoji: "🚀",
    label: "Projekt",
    title: "Zacznij nowy projekt",
    tag: "praca",
    priority: "HIGH",
    steps: [
      { title: "Zdefiniuj cel i zakres projektu", estimatedMinutes: 15 },
      { title: "Zbierz potrzebne zasoby", estimatedMinutes: 10 },
      { title: "Podziel na mniejsze zadania", estimatedMinutes: 15 },
      { title: "Zacznij od pierwszego kroku", estimatedMinutes: 20 },
    ],
  },
  {
    id: "health",
    emoji: "🏥",
    label: "Zdrowie",
    title: "Zadbaj o zdrowie",
    tag: "zdrowie",
    priority: "HIGH",
    steps: [
      { title: "Umów wizytę / zadzwoń do lekarza", estimatedMinutes: 10 },
      { title: "Przygotuj dokumenty / kartę zdrowia", estimatedMinutes: 5 },
      { title: "Zapisz objawy i pytania do lekarza", estimatedMinutes: 10 },
    ],
  },
];
