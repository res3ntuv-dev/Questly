import { useState, useEffect, useCallback, useMemo } from "react";

export type Language = "pl" | "en";

export interface Translations {
  // Navigation & common
  appName: string;
  login: string;
  register: string;
  logout: string;
  profile: string;
  settings: string;
  back: string;
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  add: string;
  close: string;
  loading: string;
  error: string;
  success: string;
  next: string;

  // Tasks
  newTask: string;
  addTask: string;
  taskTitle: string;
  decompose: string;
  decomposeAI: string;
  steps: string;
  step: string;
  done: string;
  skip: string;
  pending: string;
  inProgress: string;
  completed: string;
  noTasks: string;
  allDone: string;
  crisisMode: string;
  focusMode: string;

  // Priority
  priority: string;
  low: string;
  medium: string;
  high: string;
  urgent: string;

  // Energy & distractions
  energyLevel: string;
  distractionLog: string;
  whatDistractedYou: string;

  // Gamification
  level: string;
  xp: string;
  streak: string;
  days: string;
  achievements: string;

  // Daily
  dailyCheckin: string;
  morning: string;
  evening: string;
  mood: string;
  plan: string;
  summary: string;

  // Shutdown ritual
  shutdownRitual: string;
  closeDay: string;
  review: string;
  carryOver: string;
  wins: string;
  goodNight: string;

  // Profile
  myProfile: string;
  theme: string;
  fontSize: string;
  language: string;
  notifications: string;
  dangerZone: string;

  // Errors
  notFound: string;
  unauthorized: string;
  somethingWrong: string;

  // Error messages
  emailRequired: string;
  passwordRequired: string;
  emailInvalid: string;
  passwordTooShort: string;
  emailExists: string;
  invalidCredentials: string;
  titleRequired: string;
  titleTooLong: string;
  networkError: string;
  databaseError: string;
  rateLimitError: string;

  // Accessibility
  voiceInputStart: string;
  voiceInputStop: string;
  modalClose: string;
  errorRetry: string;
  errorHome: string;

  // App nav menu
  navAllTasks: string;
  navInbox: string;
  navNotes: string;
  navProjects: string;
  navHistory: string;
  navStats: string;
  navLeaderboard: string;
  navAchievements: string;
  navGoals: string;
  navAccountability: string;
  navCalendar: string;
  navHabits: string;
  navWeeklyReport: string;
  navTrash: string;

  // Header menu actions
  menuDailyPlan: string;
  menuWorkTogether: string;
  menuAIChat: string;
  menuShutdown: string;
  menuReview: string;
  menuFeedback: string;
  menuShortcuts: string;
  menuMore: string;

  // CrisisMode
  crisisStepOf: string;
  crisisBlocking: string;
  crisisBlockingHint: string;
  crisisTimeAvailable: string;
  crisisMustDo: string;
  crisisMustDoHint: string;
  crisisPlanTitle: string;
  crisisGenerating: string;
  crisisGenerate: string;
  crisisStart: string;

  // OnboardingWizard
  onboardingWelcomeTitle: string;
  onboardingWelcomeSubtitle: string;
  onboardingHowTitle: string;
  onboardingHowSubtitle: string;
  onboardingHowStep1: string;
  onboardingHowStep2: string;
  onboardingHowStep3: string;
  onboardingFirstTitle: string;
  onboardingFirstSubtitle: string;
  onboardingFirstPlaceholder: string;
  onboardingFinish: string;

  // ActiveTaskCard
  doNow: string;
  timeExceeded: string;
  splitStep: string;
  allStepsComplete: string;
  addFirstTaskHint: string;
}

const translations: Record<Language, Translations> = {
  pl: {
    appName: "Questly",
    login: "Zaloguj się",
    register: "Zarejestruj się",
    logout: "Wyloguj",
    profile: "Profil",
    settings: "Ustawienia",
    back: "Wróć",
    save: "Zapisz",
    cancel: "Anuluj",
    delete: "Usuń",
    edit: "Edytuj",
    add: "Dodaj",
    close: "Zamknij",
    loading: "Ładowanie...",
    error: "Błąd",
    success: "Sukces!",
    next: "Dalej",

    newTask: "Nowe zadanie",
    addTask: "Dodaj zadanie",
    taskTitle: "Tytuł zadania",
    decompose: "Rozbij",
    decomposeAI: "Rozbij z AI",
    steps: "kroki",
    step: "Krok",
    done: "Zrobione!",
    skip: "Pomiń",
    pending: "Oczekujące",
    inProgress: "W toku",
    completed: "Ukończone",
    noTasks: "Brak zadań",
    allDone: "Wszystko zrobione!",
    crisisMode: "Tryb Kryzysowy",
    focusMode: "Tryb Fokus",

    priority: "Priorytet",
    low: "Niski",
    medium: "Średni",
    high: "Wysoki",
    urgent: "Pilne",

    energyLevel: "Poziom energii",
    distractionLog: "Rozproszenia",
    whatDistractedYou: "Co Cię rozproszyło?",

    level: "Poziom",
    xp: "XP",
    streak: "Passa",
    days: "dni",
    achievements: "Odznaki",

    dailyCheckin: "Daily Check-in",
    morning: "Poranek",
    evening: "Wieczór",
    mood: "Nastrój",
    plan: "Plan",
    summary: "Podsumowanie",

    shutdownRitual: "Shutdown Ritual",
    closeDay: "Zamknij dzień",
    review: "Przegląd",
    carryOver: "Przenieś",
    wins: "Wygrane",
    goodNight: "Dobranoc!",

    myProfile: "Profil",
    theme: "Motyw",
    fontSize: "Rozmiar czcionki",
    language: "Język",
    notifications: "Powiadomienia",
    dangerZone: "Strefa niebezpieczeństwa",

    notFound: "Nie znaleziono",
    unauthorized: "Brak dostępu",
    somethingWrong: "Coś poszło nie tak",
    
    // Error messages
    emailRequired: "Email jest wymagany",
    passwordRequired: "Hasło jest wymagane", 
    emailInvalid: "Nieprawidłowy format email",
    passwordTooShort: "Hasło musi mieć co najmniej 8 znaków",
    emailExists: "Ten email jest już zajęty",
    invalidCredentials: "Nieprawidłowe dane logowania",
    titleRequired: "Tytuł jest wymagany",
    titleTooLong: "Tytuł zbyt długi",
    networkError: "Błąd sieci",
    databaseError: "Błąd bazy danych",
    rateLimitError: "Zbyt wiele żądań",
    
    // Accessibility
    voiceInputStart: "Rozpocznij nagrywanie głosowe",
    voiceInputStop: "Zatrzymaj nagrywanie głosowe",
    modalClose: "Zamknij okno dialogowe",
    errorRetry: "Spróbuj załadować stronę ponownie",
    errorHome: "Przejdź do strony głównej",

    // App nav menu
    navAllTasks: "Wszystkie zadania",
    navInbox: "Skrzynka",
    navNotes: "Notatki",
    navProjects: "Projekty",
    navHistory: "Historia",
    navStats: "Statystyki",
    navLeaderboard: "Ranking",
    navAchievements: "Osiągnięcia",
    navGoals: "Cele",
    navAccountability: "Partner",
    navCalendar: "Kalendarz",
    navHabits: "Nawyki",
    navWeeklyReport: "Raport AI",
    navTrash: "Kosz zadań",

    // Header menu actions
    menuDailyPlan: "Plan dnia",
    menuWorkTogether: "Pracuj razem",
    menuAIChat: "AI Chat",
    menuShutdown: "Rytuał zamknięcia",
    menuReview: "Opinia o Questly",
    menuFeedback: "Feedback",
    menuShortcuts: "Skróty (?)",
    menuMore: "Więcej",

    // CrisisMode
    crisisStepOf: "Krok {step} z 3",
    crisisBlocking: "Co teraz blokuje? 🧠",
    crisisBlockingHint: "Nie musisz wiedzieć dokładnie. Napisz cokolwiek.",
    crisisTimeAvailable: "Ile masz czasu? ⏰",
    crisisMustDo: "Co MUSI być zrobione? 🎯",
    crisisMustDoHint: "Jedno, najważniejsze zadanie. Reszta może poczekać.",
    crisisPlanTitle: "Twój plan awaryjny",
    crisisGenerating: "Generuję plan...",
    crisisGenerate: "Generuj plan",
    crisisStart: "Zaczynamy!",

    // OnboardingWizard
    onboardingWelcomeTitle: "Hej, {name}!",
    onboardingWelcomeSubtitle: "Questly to nie kolejna todo-lista. To narzędzie które rozumie jak działa ADHD.",
    onboardingHowTitle: "Jak to działa?",
    onboardingHowSubtitle: "Masz jedno zadanie. AI rozbija je na małe kroki. Robisz jeden krok na raz.",
    onboardingHowStep1: "Wpisujesz zadanie — AI dzieli je na 3–6 kroków",
    onboardingHowStep2: "Widzisz JEDEN krok. Nie przytłaczasz się listą",
    onboardingHowStep3: "Za każdy krok dostajesz XP i budujesz passę",
    onboardingFirstTitle: "Pierwsze zadanie",
    onboardingFirstSubtitle: "Wpisz coś co masz do zrobienia. Może być cokolwiek.",
    onboardingFirstPlaceholder: "np. odpisz na maile z pracy",
    onboardingFinish: "Zacznij!",

    // ActiveTaskCard
    doNow: "TERAZ ZRÓB:",
    timeExceeded: "Przekroczyłeś czas!",
    splitStep: "Rozbij krok",
    allStepsComplete: "Wszystkie kroki zrobione!",
    addFirstTaskHint: "Dodaj nowe zadanie, aby zacząć.",
  },

  en: {
    appName: "Questly",
    login: "Sign In",
    register: "Sign Up",
    logout: "Log Out",
    profile: "Profile",
    settings: "Settings",
    back: "Back",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    add: "Add",
    close: "Close",
    loading: "Loading...",
    error: "Error",
    success: "Success!",
    next: "Next",

    newTask: "New Task",
    addTask: "Add Task",
    taskTitle: "Task title",
    decompose: "Decompose",
    decomposeAI: "Decompose with AI",
    steps: "steps",
    step: "Step",
    done: "Done!",
    skip: "Skip",
    pending: "Pending",
    inProgress: "In Progress",
    completed: "Completed",
    noTasks: "No tasks",
    allDone: "All done!",
    crisisMode: "Crisis Mode",
    focusMode: "Focus Mode",

    priority: "Priority",
    low: "Low",
    medium: "Medium",
    high: "High",
    urgent: "Urgent",

    energyLevel: "Energy Level",
    distractionLog: "Distractions",
    whatDistractedYou: "What distracted you?",

    level: "Level",
    xp: "XP",
    streak: "Streak",
    days: "days",
    achievements: "Achievements",

    dailyCheckin: "Daily Check-in",
    morning: "Morning",
    evening: "Evening",
    mood: "Mood",
    plan: "Plan",
    summary: "Summary",

    shutdownRitual: "Shutdown Ritual",
    closeDay: "Close the day",
    review: "Review",
    carryOver: "Carry Over",
    wins: "Wins",
    goodNight: "Good night!",

    myProfile: "Profile",
    theme: "Theme",
    fontSize: "Font Size",
    language: "Language",
    notifications: "Notifications",
    dangerZone: "Danger Zone",

    notFound: "Not Found",
    unauthorized: "Unauthorized",
    somethingWrong: "Something went wrong",
    
    // Error messages
    emailRequired: "Email is required",
    passwordRequired: "Password is required", 
    emailInvalid: "Invalid email format",
    passwordTooShort: "Password must be at least 8 characters",
    emailExists: "This email is already taken",
    invalidCredentials: "Invalid credentials",
    titleRequired: "Title is required",
    titleTooLong: "Title too long",
    networkError: "Network error",
    databaseError: "Database error",
    rateLimitError: "Too many requests",
    
    // Accessibility
    voiceInputStart: "Start voice recording",
    voiceInputStop: "Stop voice recording",
    modalClose: "Close dialog",
    errorRetry: "Try to reload the page",
    errorHome: "Go to home page",

    // App nav menu
    navAllTasks: "All Tasks",
    navInbox: "Inbox",
    navNotes: "Notes",
    navProjects: "Projects",
    navHistory: "History",
    navStats: "Statistics",
    navLeaderboard: "Leaderboard",
    navAchievements: "Achievements",
    navGoals: "Goals",
    navAccountability: "Accountability",
    navCalendar: "Calendar",
    navHabits: "Habits",
    navWeeklyReport: "AI Report",
    navTrash: "Task Trash",

    // Header menu actions
    menuDailyPlan: "Day plan",
    menuWorkTogether: "Work together",
    menuAIChat: "AI Chat",
    menuShutdown: "Closing ritual",
    menuReview: "Review Questly",
    menuFeedback: "Feedback",
    menuShortcuts: "Shortcuts (?)",
    menuMore: "More",

    // CrisisMode
    crisisStepOf: "Step {step} of 3",
    crisisBlocking: "What's blocking you? 🧠",
    crisisBlockingHint: "You don't need to know exactly. Just write something.",
    crisisTimeAvailable: "How much time do you have? ⏰",
    crisisMustDo: "What MUST get done? 🎯",
    crisisMustDoHint: "One, most important task. The rest can wait.",
    crisisPlanTitle: "Your emergency plan",
    crisisGenerating: "Generating plan...",
    crisisGenerate: "Generate plan",
    crisisStart: "Let's go!",

    // OnboardingWizard
    onboardingWelcomeTitle: "Hey, {name}!",
    onboardingWelcomeSubtitle: "Questly is not another todo list. It's a tool that understands how ADHD works.",
    onboardingHowTitle: "How does it work?",
    onboardingHowSubtitle: "You have one task. AI breaks it into small steps. You do one step at a time.",
    onboardingHowStep1: "You enter a task — AI splits it into 3–6 steps",
    onboardingHowStep2: "You see ONE step. No overwhelming lists",
    onboardingHowStep3: "For each step you earn XP and build a streak",
    onboardingFirstTitle: "First task",
    onboardingFirstSubtitle: "Write something you need to do. It can be anything.",
    onboardingFirstPlaceholder: "e.g. reply to work emails",
    onboardingFinish: "Start!",

    // ActiveTaskCard
    doNow: "DO NOW:",
    timeExceeded: "Time exceeded!",
    splitStep: "Split step",
    allStepsComplete: "All steps done!",
    addFirstTaskHint: "Add a new task to get started.",
  },
};

export function getTranslations(lang: Language): Translations {
  return translations[lang] || translations.pl;
}

export function useLanguage(): { lang: Language; setLang: (l: Language) => void; t: Translations } {
  // Read initial language from document.documentElement.lang set by server in layout.tsx
  // This ensures hydration consistency with server render
  const getServerLang = (): Language => {
    if (typeof document !== "undefined") {
      const htmlLang = document.documentElement.lang as Language;
      if (htmlLang === "en" || htmlLang === "pl") return htmlLang;
    }
    return "pl";
  };

  const [lang, setLangState] = useState<Language>(getServerLang);

  useEffect(() => {
    // After hydration, check localStorage for user preference
    const saved = localStorage.getItem("questly-lang") as Language;
    const currentLang = document.documentElement.lang as Language;
    if (saved && saved !== currentLang) {
      setLangState(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const setLang = useCallback((l: Language) => {
    localStorage.setItem("questly-lang", l);
    document.cookie = `questly-lang=${l};path=/;max-age=31536000;SameSite=Lax`;
    document.documentElement.lang = l;
    setLangState(l);
    window.location.reload();
  }, []);

  const t = useMemo(() => getTranslations(lang), [lang]);

  return { lang, setLang, t };
}

// Re-export from language-context for components that need the context-based hook
export { useLanguage as useLanguageContext, LanguageProvider } from "./language-context";
