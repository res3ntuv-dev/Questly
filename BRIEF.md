# QUESTLY — PEŁNY BRIEF ROZWOJOWY
> Analiza kodu od A do Z · Inspiracja: Notion + Obsidian + Trello · Natywne ADHD UX
> Data: maj 2026

---

## SPIS TREŚCI
1. [Stan obecny — co działa dobrze](#1-stan-obecny)
2. [Co naprawić (bugi & UX debt)](#2-co-naprawić)
3. [Co usunąć lub uprościć](#3-co-usunąć)
4. [Co rozbudować (istniejące funkcje)](#4-co-rozbudować)
5. [Co dodać (nowe funkcje)](#5-co-dodać)
6. [Architektura — co przebudować](#6-architektura)
7. [Schemat bazy danych — rozszerzenia](#7-baza-danych)
8. [Priorytety wdrożenia](#8-priorytety)

---

## 1. STAN OBECNY — CO DZIAŁA DOBRZE

### Rdzeń aplikacji (src/app/app/page.tsx)
- **Jeden aktywny task na raz** — świetna decyzja dla ADHD, nie przytłacza
- **Krokowe podejście** — task rozłożony na subtasks z timerem per krok
- **Lazy loading modali** — prawidłowe `dynamic()` dla 10+ komponentów
- **Keyboard shortcuts** (N/F/D/S/T/C) z ref-based stabilnymi handlerami
- **Optimistic UI** w completeStep — aktualizacja przed odpowiedzią serwera

### ADHD-specific features (solidna baza)
- `FocusMode` — pełnoekranowy dark mode z timerem SVG, ambient sounds, notą post-krok ✅
- `UltraFocus` — super stripped down wersja focus mode ✅
- `CrisisMode` — 3-krokowy wizard "jestem przytłoczony" z AI planem ✅
- `BodyDoubling` — współpraca przez obecność (licznik aktywnych userów) ✅
- `ShutdownRitual` — end-of-day review z carry-over ✅
- `EnergyTracker` — logowanie energii 1-5 z historią ✅
- `DistractionTracker` — one-tap log rozproszenia ✅
- `GuiltFreeBanner` — brak kary za nieaktywność ✅
- `ADHDTip` — rotacyjne porady ✅

### Gamifikacja
- XP system z level curve (100 * n^1.5) ✅
- Streak z Freeze (50 XP) ✅
- 18 achievements z rarities ✅
- Confetti na ukończenie taska ✅
- LevelUpModal ✅

### Backend
- Prisma/PostgreSQL z Railway ✅
- NextAuth z credentials + Google ✅
- Rate limiting ✅
- Plan system (FREE/PRO/SUPPORTER) via KoFi ✅
- Cron jobs ✅
- Sentry ✅

---

## 2. CO NAPRAWIĆ (BUGI & UX DEBT)

### Krytyczne

#### 2.1 App page — tylko JEDEN task widoczny na raz, pozostałe niewidoczne
**Problem:** `activeTask = tasks.find(t => t.status !== "DONE" && t.status !== "SKIPPED")` — użytkownik nie widzi listy swoich zadań, tylko pierwsze. Nowe zadania dopisywane są do listy ale brak UI do ich przeglądania.
**Fix:** Dodać sekcję "Kolejne zadania" pod ActiveTaskCard — lista tasków z możliwością reorder/preview.

#### 2.2 AddTaskModal — hardcoded tekst po polsku
**Problem:** Moody labels ("Na maksa", "Średnio", "Słabo"), priorytety, etykiety pól — wszystkie hardcoded w PL mimo że app ma i18n (`useLanguage`).
**Fix:** Przenieść do `translations.pl.ts` / `translations.en.ts`.

#### 2.3 FocusMode — note zapisywana ale nigdzie niewyświetlana
**Problem:** `onDone(actualSeconds, note)` — note trafia do callbacku, ale w `handleStepDone` w `page.tsx` jest ignorowana (`_note`). Nie trafia do API.
**Fix:** Przekazać note do `api.tasks.update(stepId, { status: "DONE", notes: note })` oraz wyświetlać w historii.

#### 2.4 ShutdownRitual — carry-over nie robi nic użytecznego
**Problem:** `carriedOverIds` zapisywane do `ShutdownLog.carriedOverIds` (JSON array stringów), ale nigdy nie są używane do faktycznego "przeniesienia" tasków na następny dzień (brak cron/akcji).
**Fix:** Po shutdown — automatycznie ustawiać `dueDate` na jutro dla zaznaczonych tasków.

#### 2.5 TaskQueue — brak UX do dodawania zadań do kolejki
**Problem:** `TaskQueue` komponent jest pasywny (wyświetla kolejkę), ale modal `AddTaskModal` nie ma opcji "dodaj do kolejki na później" — `QueuedTask` model istnieje w bazie ale jest niedostępny przez UI.
**Fix:** Dodać checkbox/toggle "Na teraz / Na później + wybór daty" w AddTaskModal.

#### 2.6 Habits — brak integracji z głównym dashboardem
**Problem:** `/habits` to osobna strona bez żadnego połączenia z XP/streaks/achievementsami. Nawyki nie dają XP, nie są wliczane do daily streak, nie pojawiają się w check-in.
**Fix:** Habit completion → +5 XP, wliczać habits done do dziennego check-in summary.

#### 2.7 AIDailyPlan — `slot` (rano/południe/wieczór) decoracyjny
**Problem:** AI przypisuje slot, ale aplikacja nic z nim nie robi — nie filtruje, nie sortuje, nie ukrywa wieczornych zadań rano.
**Fix:** Filtrować/sortować plan wg aktualnej pory dnia.

#### 2.8 DailyCheckin — `plannedTasks` to free text, nie linki do tasków
**Problem:** Plan w check-in to textarea rozdzielona `\n` — nie linkuje do istniejących tasków.
**Fix:** Zastąpić textarea wielokrotnym selectem z istniejących tasków użytkownika.

### Poważne UX

#### 2.9 Header — za dużo przycisków w jednej linii na mobile
**Problem:** Focus Mode + Ultra Focus + Timer + Check-in + ThemeSwitcher + Profile + Menu = 7 elementów w rzędzie. Na telefonie się nie mieszczą.
**Fix:** Schować Focus/Ultra Focus/Timer do menu lub dolnego nav bar na mobile.

#### 2.10 Brak inline task editing
**Problem:** Tytuł zadania, priorytet, due date, notatki — nie można edytować po stworzeniu (brak PUT endpoint z UI). Jedyną opcją jest delete + recreate.
**Fix:** Inline editing card z pencil icon → expand formularz.

#### 2.11 Brak możliwości ręcznego dodania kroków (bez AI)
**Problem:** "Dodaj bez AI" w AddTaskModal pomija cały step preview — dodaje tylko tytuł. Użytkownik nie może manualnie dodać kroków bez AI.
**Fix:** Dodać opcję "Dodaj krok ręcznie" w formularzu (kliknij + wpisz krok).

#### 2.12 Brak feedbacku dla `recurringRule`
**Problem:** Schema ma `recurringRule: String?` i API je akceptuje (`createTaskSchema`), ale UI AddTaskModal nie ma żadnego kontrolki do ustawienia cykliczności.
**Fix:** Dodać dropdown "Cykliczne: codziennie / co tydzień / co miesiąc" w AddTaskModal.

---

## 3. CO USUNĄĆ LUB UPROŚCIĆ

### 3.1 `UltraFocus` — zbyt podobny do `FocusMode`
**Stan:** `UltraFocus` (3382 bytes) to stripped-down FocusMode. Dwa przyciski w headerze robią prawie to samo.
**Decyzja:** Scalić z FocusMode jako preset "Ultra" (bez dźwięków, bez timera, maxymalne uproszczenie). Usunąć osobny komponent.

### 3.2 `BuddyNudge.tsx` — nieużywany
**Stan:** Plik istnieje (3627 bytes), ale nie jest importowany nigdzie w app.
**Decyzja:** Usunąć lub zaimplementować właściwie.

### 3.3 `containers.ts` w lib — legacy abstraction
**Stan:** `src/lib/containers.ts` (2503 bytes) — wrapper DI, prawdopodobnie legacy.
**Decyzja:** Przejrzeć i usunąć jeśli zastąpione przez services/.

### 3.4 Podwójny system tłumaczeń
**Stan:** `src/lib/i18n.ts` (13700 bytes) + `src/lib/language-context.tsx` (2990 bytes) + `translations.ts` (250 bytes) + `translations.en.ts` + `translations.pl.ts` — trzy różne sposoby dostępu do tłumaczeń w różnych komponentach.
**Decyzja:** Ujednolicić do jednego. Najlepiej zostać przy `useLanguage()` hook z `i18n.ts`.

### 3.5 `plan.ts` — deprecated wrapper
**Stan:** Cały plik oznaczony `@deprecated`, jest tylko cienkim wrapperem na `PlanService`.
**Decyzja:** Stopniowo migrować wszystkich importerów do bezpośredniego `PlanService`, usunąć plik.

---

## 4. CO ROZBUDOWAĆ (ISTNIEJĄCE FUNKCJE)

### 4.1 System zadań — widok listy + Kanban (inspiracja Trello)

**Obecny stan:** Tylko jeden ActiveTaskCard, reszta niewidoczna.

**Co dodać:**
- **Widok listy** — wszystkie taski z możliwością drag-and-drop reorder (biblioteka `@dnd-kit/core`)
- **Widok Kanban** — kolumny: Do zrobienia / W toku / Zrobione (jak Trello)
- **Przełącznik widoku** w headerze (ikony: lista / kanban / fokus)
- **Grupowanie po projekcie** — projekt jako "board" w Kanban
- Filtrowanie po priorytecie, tagu, terminie

**Schema:** Bez zmian — `order: Int` już istnieje na Task.

### 4.2 Notatki per task — blokowy edytor (inspiracja Notion/Obsidian)

**Obecny stan:** `notes: String?` w schema — jedno pole textarea, niewidoczne w UI.

**Co dodać:**
- Rozwinąć `notes` do mini block-editora: **bold, italic, lista, checkbox**
- Biblioteka: `tiptap` (lekka, bez zależności serverowych)
- Notatki per krok (step) — już jest `notes` w Step schema
- **[[wiki-links]]** między notatkami zadań (Obsidian-style) — opcjonalnie
- Wyświetlać notatki po ukończeniu kroku w historii

### 4.3 Projekty — pełny widok

**Obecny stan:** `Project` w schema (id/name/color/deadline) — tylko select w AddTaskModal, brak dedykowanego widoku.

**Co dodać:**
- Strona `/projects` — lista projektów z postępem (tasks done/total)
- Klik w projekt → widok tasków tego projektu (kanban lub lista)
- Edycja projektu (nazwa, kolor, deadline)
- Progress bar projektu
- **Projekt jako "przestrzeń robocza"** (Notion-style workspace)

### 4.4 Kalendarz — rozbudowa

**Obecny stan:** `/calendar` strona istnieje w strukturze ale jest pusta (tylko `loading.tsx`).

**Co dodać:**
- Widok miesięczny z zaznaczonymi due dates
- Drag & drop dat deadline
- Kliknięcie dnia → lista tasków na ten dzień
- Integracja z habits heatmap

### 4.5 Habits Tracker — rozbudowa

**Obecny stan:** Oddzielna strona, heatmap 7/30 dni, brak integracji.

**Co dodać:**
- **Habit stack** — łączenie nawyków w sekwencje (po A zrób B)
- **Typy nawyku:** tak/nie (obecny), ilościowy (np. "wypij X szklanek"), czasowy (np. "medytuj 10 min")
- **Cel dzienny / tygodniowy** — "3 razy w tygodniu"
- Habit → XP integration (+5 XP per nawyk)
- Habits w porannym check-in — "Które nawyki dziś?"
- **Monthly review** nawyków

### 4.6 Statystyki — rozbudowa

**Obecny stan:** `/stats` strona — prawdopodobnie podstawowe dane.

**Co dodać:**
- **Heatmap aktywności** (GitHub-style) — 365 dni
- Wykresy czasu skupienia per dzień/tydzień (z danych FocusMode)
- Analiza najbardziej produktywnych godzin (z EnergyLog + TaskCompletion timestamps)
- Top tagi/kategorie zadań
- Streak historia z freeze events
- **Weekly/Monthly digest** (już jest `/weekly-report` — rozbudować)

### 4.7 AI Chat — rozbudowa

**Obecny stan:** Prosty chat z localStorage, `STARTERS` = 4 pytania, brak kontekstu tasków w UI.

**Co dodać:**
- **Kontekst tasków w sidebar** — "AI wie o twoich taskach" (wizualizacja)
- Więcej starter prompts (10+) pogrupowanych kategoriami
- **Akcje z chatu** — AI może: dodać task, odłożyć task, ustawić priorytet (function calling)
- Markdown rendering wiadomości AI (`react-markdown`)
- Zapisywanie historii po stronie serwera (nie tylko localStorage)

### 4.8 Achievements — rozbudowa

**Obecny stan:** 18 achievementów opartych tylko na: XP, level, streak, tasks/steps completed, crisis, checkins.

**Co dodać:**
- Achievementy za: habit streaks, focus mode sessions, on-time completions, early morning tasks
- **Sezonowe osiągnięcia** (np. "Wiosenna produktywność" — 20 tasków w marcu)
- **Social achievements** — shared streak z innym userem
- Widok galerii achievementów (nie tylko toast) — pełna strona `/achievements`
- Rare achievements z animacjami unlock (nie tylko confetti)

### 4.9 Focus Mode — rozbudowa

**Obecny stan:** Dobry, ale brak kilku kluczowych feature'ów.

**Co dodać:**
- **Pomodoro mode** — automatyczne przerwy (25 min fokus / 5 min przerwa / długa przerwa po 4)
- Więcej ambient sounds: lo-fi radio stream (embed), white noise, forest
- **Session stats po zamknięciu** — podsumowanie: ile kroków, ile minut, accuracy estimate
- Dark mode toggle (teraz zawsze ciemny)
- **Blokada powiadomień** przez Web API (Notification.requestPermission + suppress)

---

## 5. CO DODAĆ (NOWE FUNKCJE)

### 5.1 🗒️ Quick Capture — "Brain Dump" (inspiracja Obsidian)

**Opis:** Najważniejsza funkcja dla ADHD — możliwość błyskawicznego zapisania myśli bez przerywania aktualnego zadania.

**UI:** Floating button (bottom-right) → modal z jednym polem textarea + Enter = zapisz do "Inbox".

**Implementacja:**
- Nowa tabela `Inbox` w Prisma (id, userId, content, processed, createdAt)
- Keyboard shortcut: `I` = open inbox
- Widget "Inbox" w dashboardzie — "Masz 3 nieprzejrzane myśli"
- Przetwarzanie: inbox item → utwórz task / usuń / przesuń do notatek

### 5.2 📝 Notes / Wiki (inspiracja Obsidian + Notion)

**Opis:** Lekki system notatek niezwiązany z taskami — baza wiedzy, przemyślenia, dziennik.

**Implementacja:**
- Nowa tabela `Note` (id, userId, title, content, tags[], pinned, folderId, createdAt, updatedAt)
- Strona `/notes` — lista + edytor blokowy (TipTap)
- **Sidebar z nawigacją drzewem** (foldery, tagi)
- `[[wikilink]]` do innych notatek lub tasków
- **Daily Note** — automatyczna notatka na każdy dzień (jak Obsidian daily note)
- Search przez wszystkie notatki + taski (Cmd+K universal search)

### 5.3 🔍 Command Palette / Universal Search (Cmd+K)

**Opis:** Najbardziej przydatna funkcja dla ADHD — wszystko dostępne z klawiatury.

**UI:** `Cmd+K` → overlay z inputem → wyszukiwanie tasków, notatek, akcji, nawyków, komend.

**Komendy:**
- `/new task [tytuł]`
- `/focus` — włącz focus mode
- `/plan` — otwórz AI plan dnia
- `/habit [nazwa]` — zrób nawyk
- Nawigacja po stronach

**Implementacja:** Client-side `cmdk` library (1.8kB, zero deps).

### 5.4 ⏰ Smart Reminders & Time Blocking

**Opis:** Dla ADHD kluczowe — kontekstowe przypomnienia zamiast zwykłych notyfikacji.

**Implementacja:**
- **Time blocking** — przypisz task do bloku czasu w kalendarzu (np. "9:00-10:30 = Napisz raport")
- Smart push notifications: przypomnienie 15 min przed blokiem czasu
- **"Gentle nudge"** — jeśli brak aktywności > 2h w ciągu dnia rooboczego → push "Hej, chcesz coś zrobić?"
- Integration z istniejącym `PushSubscription` modelem
- Rozbudować istniejące `/api/cron` o scheduled reminders

### 5.5 👥 Accountability Partner (rozbudowa Body Doubling)

**Opis:** Prawdziwa para do pracy — nie tylko anonimowy licznik, ale zaproszenie znajomego.

**Implementacja:**
- Nowa tabela `AccountabilityPair` (id, userId, partnerId, status, sharedGoal, createdAt)
- Zaproszenie przez link (jak obecny `ShareToken`)
- Widok "Co robi partner" — aktualne zadanie, streak, XP (opt-in)
- **Shared challenges** — "Obaj zróbmy 5 tasków w tym tygodniu"
- Push notification gdy partner ukończy task

### 5.6 🧠 ADHD Brain Mode — Kontekstowe tryby pracy

**Opis:** Różne tryby UI zoptymalizowane pod różne stany mózgu ADHD.

**Tryby:**
- **"Robię to"** — obecny focus mode (jeden task, jeden krok)
- **"Mam energię"** — widok listy, drag & drop, wiele tasków
- **"Nie wiem od czego"** → bezpośrednio CrisisMode + AI plan
- **"Tylko przeglądanie"** — read-only dashboard, bez przycisku "Dodaj"
- **"Tryb ADHD paralysis"** — specjalny ekran: JEDEN wielki przycisk "Zacznij COŚ" → losowy pending krok

**Implementacja:** Button "Jak się czujesz?" w headerze → 4 opcje → zmiana widoku.

### 5.7 📊 Tygodniowy/Miesięczny Review z AI (rozbudowa `/weekly-report`)

**Opis:** Automatyczny raport + refleksja prowadzona przez AI.

**Implementacja:**
- Zbierać: XP per dzień, tasks completed, top tagi, habit completion rate, energy average, distraction count
- AI generuje narrację: "W tym tygodniu byłeś najbardziej produktywny we wtorek rano..."
- Pytania refleksyjne: "Co Ci szło dobrze? Co chcesz zmienić?"
- Eksport do PDF / share image (jak `ShareStreak`)
- Auto-trigger w niedzielę wieczorem (cron + push notification)

### 5.8 🎯 Goals / OKR (inspiracja Notion)

**Opis:** Długoterminowe cele połączone z codziennymi taskami.

**Implementacja:**
- Nowa tabela `Goal` (id, userId, title, description, targetDate, progress, status)
- Task może być przypisany do Goal (FK)
- Progress auto-update gdy taski powiązanego projektu są ukończone
- Widok "Moje cele" z progress bars
- Quarterly/Monthly goals jako framework

### 5.9 🔔 Context-Aware Suggestions (ADHD-native)

**Opis:** Aplikacja aktywnie sugeruje co zrobić w danym momencie.

**Implementacja:**
- Rankiem (7-9) → pokaż "Plan dnia z AI" automatycznie (jeśli brak check-in)
- Po 45 min pracy → "Zrób 5-minutową przerwę" (z timerem)
- Gdy energia niska (poziom 1-2) → pokaż tylko proste, krótkie taski
- Gdy brak aktywności 30 min → "Czy utknąłeś? Kliknij Crisis Mode"
- Wieczorem (20:00) → trigger Shutdown Ritual push notification

### 5.10 📱 Mobile App (PWA rozbudowa)

**Obecny stan:** `manifest.webmanifest` + `PushSubscriptions` — podstawy PWA.

**Co dodać:**
- **Bottom navigation bar** na mobile (zamiast hamburger menu)
- Swipe gestures: prawo = done krok, lewo = skip
- **Widget notification** — today's task count w OS notification
- Offline mode — zapamiętaj ostatnie taski w localStorage/IDB, sync gdy wróci internet
- iOS home screen shortcut instructions w onboardingu

---

## 6. ARCHITEKTURA — CO PRZEBUDOWAĆ

### 6.1 App Page — za duży komponent (515 linii)

**Problem:** `src/app/app/page.tsx` obsługuje: auth, routing, 12 modali state, keyboard shortcuts, task operations, stats operations, achievement toasts, confetti — wszystko w jednym pliku.

**Rozwiązanie:**
```
src/app/app/
  page.tsx          ← tylko composition + layout
  _components/
    TaskSection.tsx  ← aktywny task + lista
    ModalOrchestrator.tsx ← wszystkie modaly
    ToastManager.tsx ← XP pop, achievement, allDone
  _hooks/
    useModalState.ts ← stan wszystkich modali
    useKeyboardShortcuts.ts ← shortcuts (już częściowo)
```

### 6.2 Task API — brak PATCH dla edycji metadanych

**Problem:** `PATCH /api/tasks/[id]` obsługuje tylko `status`. Brak endpointu do edycji tytułu, priorytetu, due date, notatek.

**Rozwiązanie:** Rozszerzyć `updateTaskSchema` o wszystkie pola edytowalne, dodać osobny endpoint lub rozszerzyć istniejący.

### 6.3 AI Services — brak rate limiting per-feature

**Problem:** `/api/ai-chat`, `/api/ai-daily-plan`, `/api/decompose`, `/api/crisis` — każdy ma osobną logikę limitu (lub jej brak). `AIUsageLog` tylko dla `/decompose`.

**Rozwiązanie:** Ujednolicić `AIUsageLog` — jeden log per AI call z `feature: String` (decompose/chat/plan/crisis), limit per feature per dzień.

### 6.4 Brak global state managementu

**Problem:** Każdy komponent fetchuje dane osobno (`EnergyTracker`, `DistractionTracker`, `TaskQueue`, `DailyChallenge`) — 5+ osobnych fetch calls przy renderze strony głównej.

**Rozwiązanie:** 
- Jeden `GET /api/dashboard` który zwraca: tasks + queue + energy today + distraction count + daily challenge
- Albo: React Query / SWR z shared cache keys

### 6.5 Translations — type safety

**Problem:** `t("app.allDone.title") as string` — rzutowanie wymuszone, brak type inference dla klucza.

**Rozwiązanie:** Zdefiniować typ `TranslationKey` jako union wszystkich kluczy, `t()` musi być typowany.

---

## 7. BAZA DANYCH — ROZSZERZENIA

```prisma
// NOWE MODELE

model Inbox {
  id          String   @id @default(cuid())
  userId      String
  content     String
  processed   Boolean  @default(false)
  taskId      String?  // jeśli skonwertowany do tasku
  createdAt   DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId, processed])
}

model Note {
  id        String   @id @default(cuid())
  userId    String
  title     String   @default("Bez tytułu")
  content   String   @default("")  // JSON TipTap
  tags      String[]
  pinned    Boolean  @default(false)
  folderId  String?
  isDaily   Boolean  @default(false)
  dailyDate DateTime?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user   User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  folder NoteFolder? @relation(fields: [folderId], references: [id])
  @@index([userId, createdAt])
  @@index([userId, isDaily, dailyDate])
}

model NoteFolder {
  id        String   @id @default(cuid())
  userId    String
  name      String
  parentId  String?
  createdAt DateTime @default(now())

  user    User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  parent  NoteFolder? @relation("SubFolders", fields: [parentId], references: [id])
  notes   Note[]
  @@index([userId])
}

model Goal {
  id          String    @id @default(cuid())
  userId      String
  title       String
  description String?
  targetDate  DateTime?
  progress    Int       @default(0)  // 0-100
  status      String    @default("active")  // active, completed, archived
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  user  User  @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks Task[]
  @@index([userId, status])
}

model AccountabilityPair {
  id          String   @id @default(cuid())
  userId      String
  partnerId   String
  status      String   @default("pending")  // pending, active, ended
  sharedGoal  String?
  createdAt   DateTime @default(now())

  user    User @relation("PairUser", fields: [userId], references: [id], onDelete: Cascade)
  partner User @relation("PairPartner", fields: [partnerId], references: [id], onDelete: Cascade)
  @@unique([userId, partnerId])
  @@index([userId])
}

model TimeBlock {
  id        String   @id @default(cuid())
  userId    String
  taskId    String?
  title     String
  startTime DateTime
  endTime   DateTime
  date      String   // YYYY-MM-DD
  createdAt DateTime @default(now())

  user User  @relation(fields: [userId], references: [id], onDelete: Cascade)
  task Task? @relation(fields: [taskId], references: [id])
  @@index([userId, date])
}

// ROZSZERZENIA ISTNIEJĄCYCH MODELI

// Task — dodać:
//   goalId      String?   // FK do Goal
//   richNotes   String?   // JSON TipTap content (zamiast/obok notes String)

// Habit — dodać:
//   type        String    @default("boolean") // boolean, count, duration
//   targetValue Int?      // dla count/duration
//   xpPerLog    Int       @default(5)
//   goalId      String?

// UserStats — dodać:
//   habitsCompletedTotal  Int @default(0)
//   focusMinutesTotal     Int @default(0)
//   notesCreated          Int @default(0)
//   inboxCaptured         Int @default(0)
```

---

## 8. PRIORYTETY WDROŻENIA

### 🔴 P0 — Krytyczne (napraw najpierw, blokują UX)

| # | Zadanie | Szacunek |
|---|---------|----------|
| 1 | Widoczna lista wszystkich tasków pod ActiveTaskCard | 1 dzień |
| 2 | Inline editing taska (tytuł, priorytet, data) | 1 dzień |
| 3 | Fix: FocusMode notes zapisywane do DB | 0.5 dnia |
| 4 | Fix: ShutdownRitual carry-over → ustawia dueDate na jutro | 0.5 dnia |
| 5 | Ręczne dodawanie kroków bez AI w AddTaskModal | 0.5 dnia |
| 6 | AddTaskModal: "Na później" / "Do kolejki" UX | 0.5 dnia |

### 🟠 P1 — Ważne (znacząco poprawiają wartość produktu)

| # | Zadanie | Szacunek |
|---|---------|----------|
| 7 | Quick Capture / Brain Dump (Inbox) | 2 dni |
| 8 | Widok Kanban tasków | 3 dni |
| 9 | Projekty — strona /projects z widokiem tasków | 2 dni |
| 10 | Recurring tasks — UI w AddTaskModal | 1 dzień |
| 11 | Habits → XP integration | 0.5 dnia |
| 12 | Cmd+K Command Palette | 1.5 dnia |
| 13 | Calendar — pełny widok z due dates | 2 dni |

### 🟡 P2 — Wysoki wpływ (nowe funkcje ADHD-native)

| # | Zadanie | Szacunek |
|---|---------|----------|
| 14 | Notes / Daily Note (TipTap) | 4 dni |
| 15 | ADHD Brain Mode — kontekstowe tryby pracy | 2 dni |
| 16 | Smart Reminders & Time Blocking | 3 dni |
| 17 | Pomodoro mode w FocusMode | 1 dzień |
| 18 | Weekly/Monthly Review z AI (rozbudowa) | 2 dni |
| 19 | Universal Search przez taski + notatki | 2 dni |

### 🟢 P3 — Nice to have (długoterminowe)

| # | Zadanie | Szacunek |
|---|---------|----------|
| 20 | Goals / OKR system | 4 dni |
| 21 | Accountability Partner (prawdziwy, nie anonimowy) | 5 dni |
| 22 | Activity heatmap (GitHub-style 365 dni) | 1.5 dnia |
| 23 | Mobile PWA — bottom nav, swipe gestures | 3 dni |
| 24 | Scalenie UltraFocus + FocusMode | 1 dzień |
| 25 | Ujednolicenie systemu tłumaczeń | 1 dzień |
| 26 | Architektura app page (podział na sub-komponenty) | 2 dni |

---

## 9. DODATKOWE USTALENIA (druga runda analizy)

### Bugi znalezione po pierwszej analizie

#### 9.1 Stats page — hardcoded "30 dni" w tytule heatmapy
**Plik:** `src/app/stats/page.tsx:174`
**Problem:** Tytuł sekcji heatmapy brzmi `"Aktywność — ostatnie 30 dni"` niezależnie od aktualnie wybranego filtra (7d / 30d / 90d).
**Fix:** `"Aktywność — ostatnie {days} dni"` — podstawić zmienną `days` ze state.

#### 9.2 Calendar quickAddTask — brak `priority` w body POST
**Plik:** `src/app/calendar/page.tsx:92-95`
**Problem:** Quick-add z kalendarza wysyła tylko `title` + `dueDate` bez `priority`. Task ląduje z domyślnym `NORMAL` bez możliwości wyboru, co może zaburzać sortowanie i AI plan dnia.
**Fix:** Dodać select priorytetu do formularza quick-add w kalendarzu.

#### 9.3 `BuddyNudge.tsx` — gotowy komponent, nigdzie niepodpięty
**Plik:** `src/components/BuddyNudge.tsx`
**Problem:** Kompletna implementacja (wysyłanie nudge'a przez email do znajomego, loading states, error handling), ale komponent nie jest importowany nigdzie w UI.
**Fix:** Dodać do menu w `Header.tsx` obok `BodyDoubling` — jedna linijka importu + wpis w menu.

### Weryfikacja — co wydawało się problemem, ale działa

- **Linki nawigacyjne** — `/stats`, `/calendar`, `/habits`, `/weekly-report` są obecne w `NAV_ITEMS_BASE` w `Header.tsx` (linie 41–49). Użytkownicy mają do nich dostęp przez menu hamburgera. Nie jest to luka.
- **Calendar** (`/calendar`) — w pełni funkcjonalny: widok miesięczny, taski z due date, quick-add z wybranego dnia, legenda priorytetów.
- **WeeklyReport** (`/weekly-report`) — działa: AI analiza, cache 1h w localStorage, grid statystyk, ADHD-friendly fallback dla tygodnia bez tasków.
- **Stats** (`/stats`) — bogata strona: heatmapa 30d, wykres godzin dnia, XP per dzień, historia nastroju, rozproszenia per typ — wszystko zaimplementowane.

### Szybkie poprawki (< 30 min każda)

| # | Problem | Plik | Czas |
|---|---------|------|------|
| A | Stats: hardcoded `"30 dni"` w tytule niezależnie od filtru | `stats/page.tsx:174` | 5 min |
| B | Calendar quick-add: brak wyboru `priority` w formularzu | `calendar/page.tsx:87-102` | 15 min |
| C | BuddyNudge: podpięcie do menu w Header | `Header.tsx` + import | 10 min |

---

## NAJWAŻNIEJSZE WNIOSKI

1. **Fundament jest solidny** — architektura Next.js 15 + Prisma + NextAuth + modułowe hooki są dobrze pomyślane. Codebase jest czytelny.

2. **Największa luka: treść aplikacji** — poza activeTask użytkownik nie widzi swoich danych. Brak widoku listy tasków jest największym blokerem engagement.

3. **Dane istnieją, brak UI** — `Project`, `QueuedTask`, `recurringRule`, `notes`, `tags`, `EnergyLog`, `DistractionLog` — wszystko w bazie, ale dostęp przez UI jest szczątkowy lub zerowy.

4. **ADHD UX jest unikalny** — Crisis Mode, Body Doubling, GuiltFreeBanner, Shutdown Ritual to rzadkie i wartościowe funkcje. Warto je bardziej eksponować i rozbudować, nie tylko ukrywać w menu.

5. **Notion/Obsidian gap** — brakuje systemu notatek i wiki. Quick Capture + Daily Note to funkcje, które najbardziej zwiększyłyby dzienny retention dla użytkowników z ADHD (externalize the brain).

6. **AI jest centralnym elementem** — AI decompose, AI daily plan, AI crisis, AI chat, AI checkin summary — to mocny differentiator. Warto zainwestować w function calling (AI może tworzyć taski) i lepszy kontekst (AI zna energię, historię, nawyki).
