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
  },
};

export function getTranslations(lang: Language): Translations {
  return translations[lang] || translations.pl;
}

export function useLanguage(): { lang: Language; setLang: (l: Language) => void; t: Translations } {
  const [lang, setLangState] = useState<Language>("pl");

  useEffect(() => {
    const saved = (localStorage.getItem("lang") as Language) || "pl";
    setLangState(saved);
    document.documentElement.lang = saved;
  }, []);

  const setLang = useCallback((l: Language) => {
    localStorage.setItem("lang", l);
    document.documentElement.lang = l;
    setLangState(l);
    window.location.reload(); // Reload to apply all translations
  }, []);

  const t = useMemo(() => getTranslations(lang), [lang]);

  return { lang, setLang, t };
}

// Import useState, useEffect, useMemo
import { useState, useEffect, useCallback, useMemo } from "react";
