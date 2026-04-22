export type Translations = typeof translations.pl;

export const translations = {
  pl: {
    // Common
    common: {
      appName: "Questly",
      loading: "Ładowanie...",
      save: "Zapisz",
      cancel: "Anuluj",
      close: "Zamknij",
      continue: "Kontynuuj",
      done: "Zrobione",
      skip: "Pomiń",
      add: "Dodaj",
      edit: "Edytuj",
      delete: "Usuń",
      yes: "Tak",
      no: "Nie",
      or: "lub",
      free: "Free forever",
      login: "Zaloguj",
      register: "Zarejestruj się",
      logout: "Wyloguj",
      back: "Wróć",
      next: "Dalej",
      submit: "Wyślij",
      send: "Wyślij",
      confirm: "Potwierdź",
      error: "Błąd",
      success: "Sukces",
      warning: "Uwaga",
      info: "Info",
      minutes: "min",
      hours: "h",
      days: "dni",
      today: "Dziś",
      tomorrow: "Jutro",
      yesterday: "Wczoraj",
    },

    // Landing Page - Nav
    nav: {
      faq: "FAQ",
      pricing: "Cennik",
      toApp: "Do aplikacji",
      login: "Zaloguj",
      startFree: "Zacznij za darmo",
      changelog: "Co nowego",
    },

    // Landing Page - Hero
    hero: {
      badge: "🧠 Zaprojektowane dla ADHD",
      title1: "Jeden krok.",
      title2: "Teraz.",
      subtitle: "Nie kolejna todo-lista. Narzędzie które rozumie jak działa ADHD i walczy z tym **razem z Tobą**.",
      ctaPrimary: "Zacznij za darmo",
      ctaSecondary: "Jak to działa?",
      noCreditCard: "Bez karty kredytowej. Free forever.",
      badgeXp: "+XP za każdy krok",
      badgeAi: "AI w 3 sekundy",
      badgeStreak: "Streak nie zginie",
    },

    // Landing Page - Demo Mockup
    demoMockup: {
      step: "Krok",
      of: "z",
      xp: "XP",
      done: "Zrobione!",
      tooHard: "Za trudne 🔨",
      xpEarned: "✅ +{xp} XP!",
    },

    // Landing Page - Social Proof Bar
    socialBar: {
      designedForAdhd: "🧠 Zaprojektowane dla ADHD",
      aiDecomposition: "⚡ AI dekompozycja w 3 sekundy",
      freeForever: "🆓 Free forever plan",
      pwa: "📱 PWA — działa na telefonie",
      activeToday: "🟢 {count} aktywnych dziś",
    },

    // Landing Page - How It Works
    howItWorks: {
      badge: "Jak to działa?",
      title: "4 kroki do ogarnięcia chaosu",
      steps: [
        { n: "1", title: "Wpisujesz zadanie", desc: "Dowolne — esej, projekt, e-mail. Nie musisz wiedzieć jak to zrobić.", color: "#FFE500" },
        { n: "2", title: "AI rozbija na kroki", desc: "W 3 sekundy dostajesz 3-6 małych kroków po 10-25 minut każdy.", color: "#00D4FF" },
        { n: "3", title: "Robisz JEDEN krok", desc: "Widzisz tylko jeden. Reszta znika. Klikasz Zrobione i dostajesz XP.", color: "#B8FF57" },
        { n: "4", title: "Budujesz streak", desc: "Każdy dzień z zadaniem to +1 do passy. Poziomy, odznaki, confetti.", color: "#FF6B6B" },
      ],
    },

    // Landing Page - Problem vs Solution
    comparison: {
      without: {
        title: "❌ Bez Questly",
        items: [
          "Otwierasz Todoist → widzisz 47 zadań → zamykasz",
          "Spędzasz 2h organizując zamiast robić",
          "\"Zrobię jutro\" od 3 tygodni",
          "Sesja + projekt + email + telefon naraz",
          "Zero nagrody za małe kroki → brak motywacji",
        ],
      },
      with: {
        title: "✅ Z Questly",
        items: [
          "Widzisz JEDEN krok. Robisz go. Koniec.",
          "AI rozbija zadanie w 3 sekundy",
          "Tryb Kryzysowy gdy freeze — plan gotowy",
          "Pomodoro timer z XP za fokus",
          "Streak, poziomy, confetti — dopamina działa",
        ],
      },
    },

    // Landing Page - Testimonials
    testimonials: {
      badgeReal: "Co mówią użytkownicy",
      badgeDemo: "Przykładowe opinie",
      titleReal: "Prawdziwe opinie",
      titleDemo: "Jak to działa w praktyce",
      subtitleReal: "Od osób które też miały ADHD i chaos",
      subtitleDemo: "Opinie od naszych testujących",
      note: "(Zatwierdzone opinie użytkowników zastąpią te przykłady)",
    },

    // Landing Page - Features
    features: {
      badge: "Funkcje",
      title: "Wszystko czego potrzebuje ADHD mózg",
      items: [
        { icon: "Brain", title: "Jeden Krok", desc: "Zero listy. Widzisz TYLKO jedno zadanie naraz.", color: "#FFE500" },
        { icon: "Sparkles", title: "AI Dekompozycja", desc: "Groq AI rozbija zadanie na 3-6 kroków w 3 sekundy.", color: "#00D4FF" },
        { icon: "Trophy", title: "XP i Poziomy", desc: "Zewnętrzna dopamina gdy brakuje wewnętrznej.", color: "#B8FF57" },
        { icon: "Timer", title: "Pomodoro Timer", desc: "10/15/25/50 min z animacją kółka i dźwiękiem.", color: "#FF6B6B" },
        { icon: "AlertCircle", title: "Tryb Kryzysowy", desc: "3 pytania → plan awaryjny na 2h od AI.", color: "#FFE500" },
        { icon: "Zap", title: "Pamięć AI", desc: "AI pamięta Twoje projekty. Nie tłumaczysz od nowa.", color: "#00D4FF" },
      ],
    },

    // Landing Page - Pricing
    pricing: {
      badge: "Cennik",
      title: "Zacznij za darmo. Upgrade kiedy chcesz.",
      free: {
        name: "Free",
        price: "0 zł",
        period: "na zawsze",
        features: ["5 aktywnych zadań", "AI dekompozycja (3× dziennie)", "XP, streaki, poziomy", "Pomodoro timer", "Daily check-in"],
        cta: "Zacznij za darmo",
      },
      basic: {
        name: "Membership",
        price: "$2",
        period: "miesięcznie",
        badge: "⭐ Popularne",
        features: ["25 aktywnych zadań", "AI dekompozycja (20× dziennie)", "Wszystko z Free", "Anuluj kiedy chcesz"],
        cta: "Wybierz Basic",
      },
      premium: {
        name: "Membership",
        price: "$5",
        period: "miesięcznie",
        badge: "🔥 Unlimited",
        features: ["Nielimitowane zadania", "Nielimitowane AI", "Wszystko z Free", "Anuluj kiedy chcesz"],
        cta: "Wybierz Unlimited",
      },
      donation: {
        text: "Chcesz tylko wesprzeć projekt?",
        link: "Zrób jednorazową wpłatę",
      },
    },

    // Landing Page - Interactive Demo
    interactiveDemo: {
      badge: "Wypróbuj teraz — bez konta",
      title: "Wpisz zadanie, AI je rozbije",
      subtitle: "Przekonaj się jak działa dekompozycja ADHD w 3 sekundy.",
      placeholder: "np. Napisać CV na jutro...",
      button: "✨ Rozbij",
      buttonLoading: "⏳",
      error: "Błąd połączenia.",
      resultTitle: "AI ROZBIŁ NA {count} KROKÓW:",
      ctaTitle: "Chcesz zapisać i śledzić postępy?",
      ctaButton: "Załóż darmowe konto →",
      examples: ["Napisać raport do szefa", "Posprzątać mieszkanie", "Nauczyć się do egzaminu", "Zrobić zakupy"],
    },

    // Landing Page - FAQ
    faq: {
      badge: "FAQ",
      title: "Pytania i odpowiedzi",
      items: [
        {
          q: "Czy muszę mieć zdiagnozowane ADHD?",
          a: "Nie. Questly działa dla każdego kto ma problem z prokrastynacją, paraliżem decyzyjnym lub zaczynaniem zadań. ADHD czy nie — jeśli długie listy nie działają, to jesteś w domu.",
        },
        {
          q: "Czym różni się od Todoist / Notion?",
          a: "Todoist pokazuje Ci 50 zadań naraz. Questly pokazuje jedno. Nie budujesz systemu — po prostu robisz następny krok. AI dekompozycja + gamifikacja to funkcje zaprojektowane specjalnie pod ADHD mózg.",
        },
        {
          q: "Ile kosztuje?",
          a: "Free forever: 5 zadań, 3x AI dziennie. Membership $2/mies: 25 zadań, 20x AI dziennie. Membership $5/mies: nielimitowane zadania i AI. Możesz też zrobić jednorazową wpłatę by wesprzeć projekt.",
        },
        {
          q: "Czy działa na telefonie?",
          a: "Tak — pełne PWA. Dodaj do ekranu głównego i działa jak natywna aplikacja, offline też.",
        },
        {
          q: "Co to jest Tryb Kryzysowy?",
          a: "Gdy wszystko się wali i nie wiesz od czego zacząć — klikasz 🚨, odpowiadasz na 3 pytania (co blokuje, ile czasu masz, co musi być zrobione) i w 5 sekund dostajesz konkretny plan awaryjny.",
        },
      ],
    },

    // Landing Page - CTA Final
    ctaFinal: {
      title: "Jeden krok.\nZacznij teraz.",
      subtitle: "Bez karty kredytowej. Bez zobowiązań. Bez 50 zadań na liście.",
      button: "Zacznij za darmo",
      socialProof: "Dołącz do {count}+ osób które ogarnęły ADHD chaos 🧠",
      socialProofShort: "Dołącz do osób które ogarnęły ADHD chaos 🧠",
    },

    // Landing Page - Footer
    footer: {
      login: "Zaloguj",
      register: "Rejestracja",
      faq: "FAQ",
      pricing: "Cennik",
      changelog: "Co nowego",
      copyright: "© 2026 Questly. Zbudowane z 🧠 przez kogoś kto też ma ADHD.",
    },

    // Language Switcher
    language: {
      title: "Język / Language",
      pl: "Polski",
      en: "English",
      flagPl: "🇵🇱",
      flagEn: "🇬🇧",
      note: "Zmiana języka zapisuje się automatycznie.",
    },

    // Login Page
    login: {
      title: "Witaj z powrotem!",
      subtitle: "Zaloguj się i wróć do swoich zadań.",
      google: "Zaloguj przez Google",
      orEmail: "lub emailem",
      email: "Email",
      emailPlaceholder: "ty@przyklad.pl",
      password: "Hasło",
      passwordPlaceholder: "••••••••",
      forgotPassword: "Nie pamiętasz hasła?",
      submit: "Zaloguj się",
      loading: "Ładowanie...",
      error429: "Zbyt wiele prób logowania. Poczekaj 15 minut i spróbuj ponownie.",
      errorInvalid: "Nieprawidłowy email lub hasło.",
      noAccount: "Nie masz konta?",
      registerFree: "Zarejestruj się za darmo",
    },

    // Register Page
    register: {
      title: "Zacznij za darmo",
      subtitle: "Zbuduj swoją passę i ogarnij chaos.",
      google: "Zarejestruj przez Google",
      orEmail: "lub emailem",
      name: "Imię lub nick",
      namePlaceholder: "np. Kasia",
      email: "Email",
      emailPlaceholder: "ty@przyklad.pl",
      password: "Hasło",
      passwordPlaceholder: "Min. 8 znaków",
      submit: "Załóż konto",
      loading: "Tworzenie konta...",
      errorEmailExists: "Ten email jest już zarejestrowany.",
      errorGeneric: "Coś poszło nie tak. Spróbuj ponownie.",
      hasAccount: "Masz już konto?",
      login: "Zaloguj się",
    },

    // App Page
    app: {
      noTasks: {
        title: "Brak aktywnych zadań",
        subtitle: "Dodaj nowe zadanie, aby zacząć.",
        button: "+ Nowe zadanie",
      },
      shortcuts: {
        title: "Skróty klawiszowe",
        newTask: "Nowe zadanie",
        focusMode: "Focus Mode",
        done: "Zrobione",
        skip: "Pomiń krok",
        timer: "Timer",
        checkin: "Check-in",
        help: "Ta pomoc",
      },
      allDone: {
        title: "Wszystko zrobione!",
        subtitle: "Absolutnie znakomita robota!",
        button: "Kontynuuj",
      },
      achievement: {
        title: "Osiągnięcie odblokowane!",
      },
    },
  },

  en: {
    // Common
    common: {
      appName: "Questly",
      loading: "Loading...",
      save: "Save",
      cancel: "Cancel",
      close: "Close",
      continue: "Continue",
      done: "Done",
      skip: "Skip",
      add: "Add",
      edit: "Edit",
      delete: "Delete",
      yes: "Yes",
      no: "No",
      or: "or",
      free: "Free forever",
      login: "Log in",
      register: "Sign up",
      logout: "Log out",
      back: "Back",
      next: "Next",
      submit: "Submit",
      send: "Send",
      confirm: "Confirm",
      error: "Error",
      success: "Success",
      warning: "Warning",
      info: "Info",
      minutes: "min",
      hours: "h",
      days: "days",
      today: "Today",
      tomorrow: "Tomorrow",
      yesterday: "Yesterday",
    },

    // Landing Page - Nav
    nav: {
      faq: "FAQ",
      pricing: "Pricing",
      toApp: "Go to app",
      login: "Log in",
      startFree: "Start for free",
      changelog: "What's new",
    },

    // Landing Page - Hero
    hero: {
      badge: "🧠 Designed for ADHD",
      title1: "One step.",
      title2: "Now.",
      subtitle: "Not another todo list. A tool that understands how ADHD works and fights **with you**.",
      ctaPrimary: "Start for free",
      ctaSecondary: "How it works?",
      noCreditCard: "No credit card required. Free forever.",
      badgeXp: "+XP for each step",
      badgeAi: "AI in 3 seconds",
      badgeStreak: "Streak won't die",
    },

    // Landing Page - Demo Mockup
    demoMockup: {
      step: "Step",
      of: "of",
      xp: "XP",
      done: "Done!",
      tooHard: "Too hard 🔨",
      xpEarned: "✅ +{xp} XP!",
    },

    // Landing Page - Social Proof Bar
    socialBar: {
      designedForAdhd: "🧠 Designed for ADHD",
      aiDecomposition: "⚡ AI decomposition in 3 seconds",
      freeForever: "🆓 Free forever plan",
      pwa: "📱 PWA — works on mobile",
      activeToday: "🟢 {count} active today",
    },

    // Landing Page - How It Works
    howItWorks: {
      badge: "How it works?",
      title: "4 steps to conquer the chaos",
      steps: [
        { n: "1", title: "You enter a task", desc: "Any — essay, project, email. You don't need to know how to do it.", color: "#FFE500" },
        { n: "2", title: "AI breaks it down", desc: "In 3 seconds you get 3-6 small steps, 10-25 minutes each.", color: "#00D4FF" },
        { n: "3", title: "Do ONE step", desc: "You see only one. The rest disappears. Click Done and get XP.", color: "#B8FF57" },
        { n: "4", title: "Build your streak", desc: "Each day with a task is +1 to your streak. Levels, badges, confetti.", color: "#FF6B6B" },
      ],
    },

    // Landing Page - Problem vs Solution
    comparison: {
      without: {
        title: "❌ Without Questly",
        items: [
          "Open Todoist → see 47 tasks → close it",
          "Spend 2h organizing instead of doing",
          "\"I'll do it tomorrow\" for 3 weeks",
          "Session + project + email + phone at once",
          "Zero reward for small steps → no motivation",
        ],
      },
      with: {
        title: "✅ With Questly",
        items: [
          "You see ONE step. Do it. Done.",
          "AI breaks down tasks in 3 seconds",
          "Crisis Mode when frozen — plan ready",
          "Pomodoro timer with XP for focus",
          "Streak, levels, confetti — dopamine works",
        ],
      },
    },

    // Landing Page - Testimonials
    testimonials: {
      badgeReal: "What users say",
      badgeDemo: "Sample reviews",
      titleReal: "Real reviews",
      titleDemo: "How it works in practice",
      subtitleReal: "From people who also had ADHD and chaos",
      subtitleDemo: "Reviews from our beta testers",
      note: "(Approved user reviews will replace these examples)",
    },

    // Landing Page - Features
    features: {
      badge: "Features",
      title: "Everything an ADHD brain needs",
      items: [
        { icon: "Brain", title: "One Step", desc: "Zero lists. You see ONLY one task at a time.", color: "#FFE500" },
        { icon: "Sparkles", title: "AI Decomposition", desc: "Groq AI breaks tasks into 3-6 steps in 3 seconds.", color: "#00D4FF" },
        { icon: "Trophy", title: "XP & Levels", desc: "External dopamine when internal is missing.", color: "#B8FF57" },
        { icon: "Timer", title: "Pomodoro Timer", desc: "10/15/25/50 min with circle animation and sound.", color: "#FF6B6B" },
        { icon: "AlertCircle", title: "Crisis Mode", desc: "3 questions → AI emergency plan for 2h.", color: "#FFE500" },
        { icon: "Zap", title: "AI Memory", desc: "AI remembers your projects. No need to explain again.", color: "#00D4FF" },
      ],
    },

    // Landing Page - Pricing
    pricing: {
      badge: "Pricing",
      title: "Start for free. Upgrade anytime.",
      free: {
        name: "Free",
        price: "$0",
        period: "forever",
        features: ["5 active tasks", "AI decomposition (3× daily)", "XP, streaks, levels", "Pomodoro timer", "Daily check-in"],
        cta: "Start for free",
      },
      basic: {
        name: "Membership",
        price: "$2",
        period: "monthly",
        badge: "⭐ Popular",
        features: ["25 active tasks", "AI decomposition (20× daily)", "Everything from Free", "Cancel anytime"],
        cta: "Choose Basic",
      },
      premium: {
        name: "Membership",
        price: "$5",
        period: "monthly",
        badge: "🔥 Unlimited",
        features: ["Unlimited tasks", "Unlimited AI", "Everything from Free", "Cancel anytime"],
        cta: "Choose Unlimited",
      },
      donation: {
        text: "Just want to support the project?",
        link: "Make a one-time donation",
      },
    },

    // Landing Page - Interactive Demo
    interactiveDemo: {
      badge: "Try now — no account needed",
      title: "Enter a task, AI breaks it down",
      subtitle: "See ADHD decomposition in action in 3 seconds.",
      placeholder: "e.g. Write CV for tomorrow...",
      button: "✨ Break down",
      buttonLoading: "⏳",
      error: "Connection error.",
      resultTitle: "AI BROKE DOWN INTO {count} STEPS:",
      ctaTitle: "Want to save and track progress?",
      ctaButton: "Create free account →",
      examples: ["Write report for boss", "Clean apartment", "Study for exam", "Do shopping"],
    },

    // Landing Page - FAQ
    faq: {
      badge: "FAQ",
      title: "Questions & Answers",
      items: [
        {
          q: "Do I need an ADHD diagnosis?",
          a: "No. Questly works for anyone with procrastination, decision paralysis, or task initiation issues. ADHD or not — if long lists don't work, you're home.",
        },
        {
          q: "How is it different from Todoist / Notion?",
          a: "Todoist shows you 50 tasks at once. Questly shows one. You don't build a system — you just do the next step. AI decomposition + gamification are features designed specifically for the ADHD brain.",
        },
        {
          q: "How much does it cost?",
          a: "Free forever: 5 tasks, 3× AI daily. Membership $2/mo: 25 tasks, 20× AI daily. Membership $5/mo: unlimited tasks and AI. You can also make a one-time donation to support the project.",
        },
        {
          q: "Does it work on mobile?",
          a: "Yes — full PWA. Add to home screen and it works like a native app, offline too.",
        },
        {
          q: "What is Crisis Mode?",
          a: "When everything is falling apart and you don't know where to start — click 🚨, answer 3 questions (what's blocking, how much time you have, what needs to be done) and get a concrete emergency plan in 5 seconds.",
        },
      ],
    },

    // Landing Page - CTA Final
    ctaFinal: {
      title: "One step.\nStart now.",
      subtitle: "No credit card. No commitments. No 50 tasks on the list.",
      button: "Start for free",
      socialProof: "Join {count}+ people who conquered ADHD chaos 🧠",
      socialProofShort: "Join people who conquered ADHD chaos 🧠",
    },

    // Landing Page - Footer
    footer: {
      login: "Log in",
      register: "Sign up",
      faq: "FAQ",
      pricing: "Pricing",
      changelog: "What's new",
      copyright: "© 2026 Questly. Built with 🧠 by someone who also has ADHD.",
    },

    // Language Switcher
    language: {
      title: "Language / Język",
      pl: "Polski",
      en: "English",
      flagPl: "🇵🇱",
      flagEn: "🇬🇧",
      note: "Language changes are saved automatically.",
    },

    // Login Page
    login: {
      title: "Welcome back!",
      subtitle: "Log in and get back to your tasks.",
      google: "Log in with Google",
      orEmail: "or with email",
      email: "Email",
      emailPlaceholder: "you@example.com",
      password: "Password",
      passwordPlaceholder: "••••••••",
      forgotPassword: "Forgot password?",
      submit: "Log in",
      loading: "Loading...",
      error429: "Too many login attempts. Wait 15 minutes and try again.",
      errorInvalid: "Invalid email or password.",
      noAccount: "Don't have an account?",
      registerFree: "Sign up for free",
    },

    // Register Page
    register: {
      title: "Start for free",
      subtitle: "Build your streak and conquer the chaos.",
      google: "Sign up with Google",
      orEmail: "or with email",
      name: "Name or nickname",
      namePlaceholder: "e.g. Casey",
      email: "Email",
      emailPlaceholder: "you@example.com",
      password: "Password",
      passwordPlaceholder: "Min. 8 characters",
      submit: "Create account",
      loading: "Creating account...",
      errorEmailExists: "This email is already registered.",
      errorGeneric: "Something went wrong. Please try again.",
      hasAccount: "Already have an account?",
      login: "Log in",
    },

    // App Page
    app: {
      noTasks: {
        title: "No active tasks",
        subtitle: "Add a new task to get started.",
        button: "+ New task",
      },
      shortcuts: {
        title: "Keyboard shortcuts",
        newTask: "New task",
        focusMode: "Focus Mode",
        done: "Done",
        skip: "Skip step",
        timer: "Timer",
        checkin: "Check-in",
        help: "This help",
      },
      allDone: {
        title: "All done!",
        subtitle: "Absolutely amazing job!",
        button: "Continue",
      },
      achievement: {
        title: "Achievement unlocked!",
      },
    },
  },
};
