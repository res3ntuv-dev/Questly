# QUESTLY — MASTER PLAN ROZWOJU
> Pełna analiza kodu od A do Z: bezpieczeństwo · bugi · architektura · UX · nowe funkcje
> Pokrycie: ~100% kodu (wszystkie API routes, serwisy, hooki, komponenty, crony, schematy)
> Data: maj 2026

---

## SPIS TREŚCI
1. [Stan obecny — co działa dobrze](#1-stan-obecny)
2. [Bezpieczeństwo — audyt](#2-bezpieczeństwo)
3. [Bugi — potwierdzone](#3-bugi)
4. [Dług techniczny & code smells](#4-dług-techniczny)
5. [Co usunąć lub uprościć](#5-co-usunąć)
6. [Co naprawić / ulepszyć (istniejące funkcje)](#6-co-naprawić)
7. [Co dodać — nowe funkcje](#7-nowe-funkcje)
8. [Architektura — co przebudować](#8-architektura)
9. [Baza danych — rozszerzenia](#9-baza-danych)
10. [Master lista priorytetów](#10-priorytety)
11. [Najważniejsze wnioski](#11-wnioski)

---

## 1. STAN OBECNY — CO DZIAŁA DOBRZE

### Rdzeń aplikacji
- **Jeden aktywny task na raz** — świetna decyzja dla ADHD, nie przytłacza
- **Krokowe podejście** — task rozłożony na subtasks z timerem per krok
- **Lazy loading modali** — prawidłowe `dynamic()` dla 10+ komponentów
- **Keyboard shortcuts** (N/F/D/S/T/C) z ref-based stabilnymi handlerami
- **Optimistic UI** w completeStep — aktualizacja przed odpowiedzią serwera

### ADHD-specific features (solidna baza)
- `FocusMode` — pełnoekranowy dark mode z timerem SVG, ambient sounds, notą post-krok ✅
- `UltraFocus` — stripped-down wersja focus mode ✅
- `CrisisMode` — 3-krokowy wizard "jestem przytłoczony" z AI planem + rule-based fallback ✅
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
- Confetti na ukończenie taska + LevelUpModal ✅

### Backend — jakość
- Prisma/PostgreSQL z Railway ✅
- NextAuth: credentials + Google, JWT httpOnly, sameSite strict ✅
- Rate limiting: Redis + in-memory fallback + Lua atomic script ✅
- Zod validation na wszystkich endpointach ✅
- `sanitizeForAI` — prompt injection protection ✅
- Atomic transactions (`Serializable`) na krytycznych operacjach ✅
- Plan system (FREE/PRO/SUPPORTER) via KoFi + idempotency check ✅
- Cron jobs: streak reminder, weekly digest, deadline push, downgrade expired ✅
- Sentry + structured logging ✅
- `escapeHtml` w emailach ✅

---

## 2. BEZPIECZEŃSTWO — AUDYT

### 🔴 Krytyczne

#### S1 — `/api/kofi/sync` bez autoryzacji
**Plik:** `src/app/api/kofi/sync/route.ts`
**Problem:** `GET /api/kofi/sync?email=...` zwraca pełne dane subskrypcji (plan, historia płatności, daty) na podstawie samego emaila — bez auth. Każdy znając email może sprawdzić plan i historię płatności innego użytkownika.
```ts
// BRAK auth() — każdy może zapytać:
export async function GET(req: NextRequest) {
  const email = searchParams.get("email")?.toLowerCase();
  // ... zwraca subscription + kofiPaymentLogs bez sesji
```
**Fix:** Dodać `requireAdmin()` (10 minut).
**Ryzyko:** Ujawnienie danych subskrypcyjnych, profilowanie userów.

---

### 🟠 Wysokie

#### S2 — KoFi webhook: token weryfikowany PO parsowaniu danych
**Plik:** `src/app/api/kofi/webhook/route.ts:52-73`
**Problem:** Payload jest parsowany i logowany (linia 52) zanim token jest sprawdzony (linia 65). Atakujący może spamować endpoint i zaśmiecać logi bez autoryzacji.
**Fix:** Sprawdzić `verification_token` przed parsowaniem payloadu.

#### S3 — `change-password` brak walidacji siły nowego hasła
**Plik:** `src/app/api/user/change-password/route.ts:23`
**Problem:** Nowe hasło sprawdzane tylko `length < 8`. Brak regex (wielka/mała/cyfra/znak specjalny) który jest w `registerSchema` i `resetPasswordSchema`.
**Fix:** Użyć `resetPasswordSchema` zamiast ręcznego sprawdzenia.

#### S4 — `buddy/route.ts` brak rate limiting
**Plik:** `src/app/api/buddy/route.ts`
**Problem:** Brak jakiegokolwiek rate limitu. Zalogowany user może bombardować innych push notificationami w pętli.
**Fix:** `rateLimit(`buddy:${userId}`, 5, 3_600_000)` — max 5 nudge'ów/h.

#### S5 — `XPService.checkAchievements` używa szacunków i zer
**Plik:** `src/lib/services/XPService.ts:195-198`
**Problem:** `tasksCompleted: 0`, `crisisUsed: 0`, `checkinsCount: 0`, `stepsCompleted: Math.floor(xp / 10)` — achievementy zależne od tych wartości nigdy się nie odblokują lub odblokują się błędnie.
**Fix:** Pobierać realne wartości z DB (`db.task.count`, `db.dailyCheckin.count`).

---

### 🟡 Średnie / Niskie

#### S6 — `import/route.ts` brak walidacji `recurringRule`
**Plik:** `src/app/api/user/import/route.ts:52`
Import akceptuje dowolny string, ale `TaskCompletionService` honoruje tylko `["daily", "weekly", "workdays"]`. Zaimportowane zadanie z nieprawidłowym `recurringRule` stworzy broken recurring task.
**Fix:** Whitelist jak w `TaskCompletionService`.

#### S7 — `admin/users/[id]/route.ts` brak walidacji `id` jako cuid
Parametr URL nie jest walidowany przed `db.user.delete({ where: { id } })`.
**Fix:** `z.string().cuid()` walidacja `id`.

#### S8 — Email opt-out nie sprawdzany w cronach (RODO)
**Pliki:** `cron/streak-reminder/route.ts`, `cron/weekly-digest/route.ts`
Emaile wysyłane do wszystkich bez weryfikacji preferencji. Opcja wypisania w profilu jest linkiem ale nie sprawdzanym polem w DB.
**Fix:** Pole `emailReminders: Boolean @default(true)` w modelu `User` + filtr w cron query.

#### S9 — `deadline-reminder` cron nie filtruje softdeleted tasków
**Plik:** `src/app/api/cron/deadline-reminder/route.ts:26`
Brak `deletedAt: null` — push notyfikacje dla usuniętych tasków.
**Fix:** Dodać `deletedAt: null` do where clause.

#### S10 — `sanitizeForAI` blokuje legalne słowa
**Plik:** `src/lib/validations.ts:201-203`
`base64`, `decode`, `decrypt` mogą trafić w legalne tytuły zadań ("Zdekoduj wiadomość"). Limit `slice(0, 500)` po replacementach może wyciąć za dużo.
**Fix:** Bardziej targeted regex, oddzielna lista dla "krytycznych" wzorców.

#### S11 — KoFi webhook: porównanie tokenu nie jest timing-safe
**Plik:** `src/app/api/kofi/webhook/route.ts:70`
`payload.verification_token !== secret` — string comparison podatny na timing attack (marginalne przy tym use case, ale warto).
**Fix:** `crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b))`.

#### S12 — Admin: single email bez MFA/IP whitelist
**Plik:** `src/lib/admin.ts`
Cały panel admin dostępny po przejęciu jednego konta email. Brak dodatkowej warstwy.
**Fix:** IP whitelist dla `/api/admin/*` w middleware (długoterminowe).

### Podsumowanie bezpieczeństwa

| Obszar | Ocena | Uwagi |
|--------|-------|-------|
| Autentykacja | ✅ Dobra | JWT httpOnly, sameSite strict, bcrypt 12 rounds |
| Autoryzacja API | ✅ Dobra | `auth()` wszędzie — poza `kofi/sync`! |
| Rate Limiting | ✅ Dobra | Redis + in-memory fallback, Lua atomic |
| Input Validation | ✅ Dobra | Zod schemas, `sanitizeForAI` |
| SQL Injection | ✅ Dobra | Prisma ORM — parametryzowane query |
| XSS | ✅ Dobra | `escapeHtml` w emailach, React auto-escape |
| CSRF | ✅ Dobra | NextAuth CSRF token, sameSite strict |
| Prompt Injection | ✅ Dobra | `sanitizeForAI` z regex patterns |
| Webhook Security | ⚠️ Średnia | Timing-safe compare brakuje, parsowanie przed auth |
| Data Privacy | ⚠️ Średnia | Email opt-out brakuje (RODO) |
| Admin Security | ⚠️ Średnia | Single email, brak MFA/IP filter |
| Payment Security | ⚠️ Średnia | `kofi/sync` bez auth, webhook flow |
| Idempotency | ✅ Dobra | KoFi webhook z `transactionId` check |
| Atomic Transactions | ✅ Dobra | `Serializable`/`ReadCommitted` wg potrzeb |

---

## 3. BUGI — POTWIERDZONE

#### B1 — FocusMode notes tracone
**Plik:** `src/app/app/page.tsx` (handleStepDone)
`onDone(actualSeconds, note)` — nota przekazywana jako `_note` (prefiks = celowo ignorowana). Nie trafia do API, nie jest zapisywana.
**Fix:** Przekazać `note` do `PATCH /api/tasks/[stepId]` z `{ status: "DONE", notes: note }`. `updateTaskSchema` już akceptuje `notes`.

#### B2 — ShutdownRitual carry-over nie robi nic
**Plik:** `src/components/ShutdownRitual.tsx` + `src/app/api/user/shutdown/route.ts`
`carriedOverIds` zapisywane do `ShutdownLog` ale nikt nie aktualizuje `dueDate` zaznaczonych tasków.
**Fix:** `db.task.updateMany({ where: { id: { in: carriedOverIds }, userId }, data: { dueDate: jutro } })`.

#### B3 — Stats page: hardcoded "30 dni" w tytule heatmapy
**Plik:** `src/app/stats/page.tsx:174`
Tytuł zawsze brzmi "Aktywność — ostatnie 30 dni" niezależnie od aktywnego filtra (7/30/90d).
**Fix:** `"Aktywność — ostatnie ${days} dni"`.

#### B4 — Calendar quick-add: brak priority
**Plik:** `src/app/calendar/page.tsx:92-95`
Quick-add wysyła tylko `title` + `dueDate`. Task zawsze ląduje z domyślnym NORMAL.
**Fix:** Dodać select priorytetu do formularza.

#### B5 — `tasks/route.ts` GET bez rate limiting
**Plik:** `src/app/api/tasks/route.ts`
GET `/api/tasks` nie ma żadnego rate limiting, inne endpointy mają.
**Fix:** `withRateLimit(req, "default")`.

#### B6 — `TaskService.completeTask` N+1 query
**Plik:** `src/lib/services/TaskService.ts:117-124`
N osobnych `db.task.update` w pętli for przy auto-kompletowaniu subtasków.
**Fix:** `db.task.updateMany({ where: { id: { in: incompleteIds } }, data: { status: "DONE" } })`.

#### B7 — Double streak increment
**Pliki:** `XPService.ts:44-58`, `TaskCompletionService.ts:66-86`
Oba serwisy niezależnie aktualizują `streakDays`. Gdy krok jest ostatnim krokiem taska, streak może być podwójnie inkrementowany.
**Fix:** Usunąć streak logic z `XPService.awardStepXP`, scentralizować w `TaskCompletionService`.

#### B8 — AI usage cache nie czyszczony dla Infinity planów
**Plik:** `src/lib/services/PlanService.ts:226`
Dla PRO/PREMIUM/FAMILY: usage logowane do DB, ale Redis cache NIE jest czyszczony. Stary cache może fałszywie blokować premium userów.
**Fix:** `redis.del(cacheKey)` również na ścieżce Infinity.

#### B9 — `deadline-reminder` cron: softdeleted taski
**Plik:** `src/app/api/cron/deadline-reminder/route.ts:26`
Brak `deletedAt: null` — push notyfikacje dla usuniętych tasków.
**Fix:** `deletedAt: null` w where clause.

#### B10 — `admin/users/[id]` PATCH: `plan || undefined` bug
**Plik:** `src/app/api/admin/users/[id]/route.ts:50`
`plan: plan || undefined` — jeśli `status: ""`, `status || undefined = undefined` — upsert zamiast błędu.
**Fix:** `plan !== undefined ? plan : undefined`.

#### B11 — `BuddyNudge.tsx` gotowy, nigdzie niepodpięty
**Plik:** `src/components/BuddyNudge.tsx`
Kompletna implementacja (push nudge do znajomego, loading states, error handling), ale zero entry point w UI.
**Fix:** Dodać do menu w `Header.tsx`.

---

## 4. DŁUG TECHNICZNY & CODE SMELLS

#### D1 — `transformTask` używa `any`
**Plik:** `src/lib/services/TaskService.ts:208`
```ts
private transformTask(prismaTask: any): Task { ... (s: any) => ...}
```
Prisma generuje typy — użyć `Prisma.TaskGetPayload<{ include: { subtasks: true } }>`.

#### D2 — Duplikacja logiki streak
**Pliki:** `XPService.ts:83-119`, `TaskCompletionService.ts:120-143`
Dwie implementacje z podobną ale nie identyczną logiką. XPService nie sprawdza `streakFreezeUntil`, TaskCompletionService tak.

#### D3 — Trzy systemy tłumaczeń koegzystują
`useLanguage()` hook + bezpośredni import z `translations.pl.ts` + legacy `translations.ts` wrapper. Ryzyko pominięcia klucza lub duplikacji.

#### D4 — `plan.ts` `@deprecated` ale nadal importowany
`getUserPlan` i `getTaskLimit` z deprecated wrappera używane w `tasks/route.ts`. Część kodu używa atomicznego `PlanService.reserveTaskSlot()`, część legacy non-atomic flow.

#### D5 — `weekly-digest` cron: ryzyko timeout
**Plik:** `src/app/api/cron/weekly-digest/route.ts`
N × 100ms delay = ~100s dla 1000 userów. Vercel ma limit ~10s na serverless function.
**Fix:** Upstash QStash lub `p-limit` batch parallel sending.

#### D6 — `getClientIP` łatwy do podrobienia
**Plik:** `src/lib/utils.ts:18`
`x-forwarded-for` można podrobić. Rate limiting oparty na IP można ominąć nagłówkiem.
**Fix:** Na Vercel używać `req.ip` (niefałszowalny). Na innych providerach — ostatni zaufany proxy.

#### D7 — Import tasków: sekwencyjne inserty
**Plik:** `src/app/api/user/import/route.ts:37`
100 tasków = 100 roundtrips do DB. Użyć `db.$transaction([...creates])`.

#### D8 — `tasks/route.ts` non-atomic task creation
Używa legacy `getUserPlan + count` zamiast atomicznego `PlanService.reserveTaskSlot`. Race condition możliwy przy równoczesnych requestach.

#### D9 — `eslint-disable` dla `expiresAt` w PlanService
**Plik:** `src/lib/services/PlanService.ts:154-157`
Dwa `@typescript-eslint/no-explicit-any` dla dostępu do pola które jest w Prisma schema. Naprawić przez `Prisma.SubscriptionGetPayload`.

---

## 5. CO USUNĄĆ LUB UPROŚCIĆ

| # | Co | Dlaczego | Zastępstwo |
|---|-----|----------|------------|
| 1 | `src/lib/plan.ts` | Cały plik `@deprecated` | Bezpośredni `PlanService` |
| 2 | `src/lib/containers.ts` | Prawdopodobnie legacy DI, nieużywany | Serwisy z `services/` |
| 3 | `UltraFocus` komponent | Prawie identyczny z `FocusMode` | Scalić jako preset "Ultra" w FocusMode |
| 4 | `XPService.updateStreak` | Duplikat logiki z `TaskCompletionService` | Scentralizować w TaskCompletionService |
| 5 | `translations.ts` wrapper (250 bytes) | Legacy, zastąpiony przez `i18n.ts` | Migracja do `useLanguage()` |

---

## 6. CO NAPRAWIĆ / ULEPSZYĆ (ISTNIEJĄCE FUNKCJE)

### Krytyczne UX

#### 6.1 Lista wszystkich tasków niewidoczna
`activeTask = tasks.find(...)` — użytkownik widzi tylko pierwszy PENDING task. Reszta istnieje w DB ale nie ma UI.
**Fix:** Sekcja "Kolejne zadania" pod `ActiveTaskCard` — lista wszystkich PENDING/IN_PROGRESS z możliwością reorder.

#### 6.2 Brak inline editing taska
Tytuł, priorytet, due date, notatki — nie można edytować po stworzeniu. Jedyna opcja: delete + recreate.
**Fix:** Pencil icon → inline edit form. `PATCH /api/tasks/[id]` z `updateTaskSchema` już obsługuje wszystkie pola.

#### 6.3 Brak ręcznego dodawania kroków
"Dodaj bez AI" tworzy task bez kroków, bez UI do dodania ich manualnie.
**Fix:** Sekcja "Dodaj krok +" w `AddTaskModal`.

#### 6.4 `AddTaskModal` — brak "Na później / Queue"
`QueuedTask` model istnieje, `TaskQueue` komponent wyświetla kolejkę — ale `AddTaskModal` nie ma opcji "dodaj do kolejki".
**Fix:** Toggle "Aktywne / Na później" w `AddTaskModal`.

#### 6.5 Recurring tasks brak UI
`recurringRule` jest w schema, API obsługuje `daily/weekly/workdays`, ale `AddTaskModal` nie ma żadnej kontrolki.
**Fix:** Dropdown "Powtarzaj: nigdy / codziennie / w dni robocze / co tydzień".

### Poważne UX

#### 6.6 Habits — brak integracji z XP/streak/check-in
Nawyki nie dają XP, nie wliczane do streak, nie widoczne w check-in.
**Fix:** `POST /api/habits/[id]/log` → `db.userStats.update({ totalXP: { increment: 5 } })`.

#### 6.7 Header — za dużo elementów na mobile
Focus Mode + Ultra Focus + Timer + Check-in + ThemeSwitcher + Profile + Menu = 7 elementów. Na telefonie nie mieszczą się.
**Fix:** Schować Focus/UltraFocus/Timer do menu lub bottom nav na mobile.

#### 6.8 AI Daily Plan — `slot` dekoracyjny
AI przypisuje `slot: "morning"/"afternoon"/"evening"` ale UI nic z tym nie robi.
**Fix:** Sortować/filtrować wg aktualnej pory dnia.

#### 6.9 DailyCheckin — `plannedTasks` to free text
Plan w check-in to textarea, nie select z istniejących tasków.
**Fix:** Multi-select z tasków użytkownika.

#### 6.10 AddTaskModal — hardcoded tekst w PL
Labels, priorytety, mood labels — hardcoded mimo że app ma i18n.
**Fix:** Przenieść do `translations.pl.ts` / `translations.en.ts`.

### Rozbudowy istniejących funkcji

#### 6.11 Focus Mode — Pomodoro mode
Automatyczne przerwy 25/5/15 min. Toggle "Pomodoro ON/OFF".

#### 6.12 Focus Mode — session stats
Podsumowanie po zamknięciu: ile kroków, ile minut, accuracy.

#### 6.13 Focus Mode — więcej ambient sounds
Lo-fi radio embed, white noise, forest — więcej opcji.

#### 6.14 AI Chat — function calling
AI może tworzyć task, zmieniać priorytet, odkładać deadline bezpośrednio z chatu. Markdown rendering odpowiedzi AI. Historia po stronie serwera (nie tylko localStorage).

#### 6.15 Projekty — pełny widok
`/projects` strona z listą + progress per projekt (tasks done/total) + klik → widok tasków projektu.

#### 6.16 Statystyki — rozbudowa
GitHub-style heatmap 365 dni. Czas skupienia per dzień (z FocusMode). Streak historia z freeze events. Top tagi.

#### 6.17 Achievements — pełna strona
Strona `/achievements` z galerią. Animacje dla rare achievementów. Sezonowe osiągnięcia. Achievementy za habit streaks, focus sessions, early morning tasks.

#### 6.18 Tygodniowy Review z AI — rozbudowa
Pytania refleksyjne. Habit completion rate w raporcie. Eksport do obrazka/PDF. Auto-trigger w niedzielę.

---

## 7. CO DODAĆ — NOWE FUNKCJE

### 7.1 ⚡ Quick Capture / Brain Dump
**Priorytet: P0**
Floating button (bottom-right, shortcut `I`) → modal z jednym polem → zapis do `Inbox`. Widget "Inbox" na dashboardzie. Konwersja Inbox → Task.
**Nowe:** model `Inbox`, `POST/GET /api/inbox`, `PATCH /api/inbox/[id]`.

### 7.2 📋 Lista tasków + Kanban
**Priorytet: P0**
Widok listy pod `ActiveTaskCard`. Opcjonalny Kanban: Do zrobienia / W toku / Zrobione. Drag & drop z `@dnd-kit/core`. Przełącznik fokus/lista/kanban w headerze. Grupowanie po projekcie.

### 7.3 🔍 Command Palette (Cmd+K)
**Priorytet: P1**
Biblioteka `cmdk`. Wyszukiwanie tasków, notatek, akcji (`/focus`, `/plan`, `/habit [nazwa]`). Nawigacja klawiaturą. Universal search przez taski + notatki + projekty.

### 7.4 🧠 ADHD Brain Mode
**Priorytet: P1**
Przycisk "Jak się czujesz?" → 4 tryby UI:
- **"Robię to"** → FocusMode
- **"Mam energię"** → widok listy
- **"Nie wiem"** → CrisisMode
- **"ADHD paralysis"** → JEDEN wielki przycisk, losowy pending krok

### 7.5 📝 Notes / Daily Note (TipTap)
**Priorytet: P1**
Lekki block editor per task + per dzień. Strona `/notes`. Daily Note — automatyczna notatka dzienna. `[[wiki-links]]` między notatkami.
**Nowe:** model `Note`, model `NoteFolder`, endpointy CRUD.

### 7.6 ⏰ Time Blocking
**Priorytet: P2**
Przypisz task do bloku czasu w kalendarzu. Push 15 min przed blokiem.
**Nowe:** model `TimeBlock`, FK z Task.

### 7.7 🎯 Goals / OKR
**Priorytet: P2**
Długoterminowe cele połączone z taskami i projektami. Strona `/goals`. Progress auto-update.
**Nowe:** model `Goal`, FK z Task.

### 7.8 👥 Prawdziwy Accountability Partner
**Priorytet: P2**
Zaproszenie przez link. Shared challenges. Push gdy partner ukończy task. Widok "Co robi partner" (opt-in).
**Nowe:** model `AccountabilityPair`.

### 7.9 🔔 Smart Contextual Suggestions
**Priorytet: P2**
- Rano (7-9) → automatyczny AI plan jeśli brak check-in
- Po 45 min → "Zrób 5 min przerwę"
- Gdy energia ≤ 2 → pokaż tylko proste taski
- Brak aktywności 30 min → "Utknąłeś? Kliknij Crisis Mode"
- Wieczorem (20:00) → Shutdown Ritual push

### 7.10 📱 Mobile PWA rozbudowa
**Priorytet: P2**
Bottom navigation bar na mobile. Swipe gestures (prawo = done, lewo = skip). Offline mode z IDB sync. iOS home screen instructions w onboardingu.

### 7.11 🏆 Achievement Gallery
**Priorytet: P3**
Strona `/achievements` z pełną galerią. Animacje unlock dla rare achievementów. Sezonowe achievementy.

### 7.12 🔁 Habit Stack & Typy
**Priorytet: P2**
Łączenie nawyków w sekwencje. Typy: boolean/count/duration. Cel tygodniowy ("3 razy w tygodniu").

---

## 8. ARCHITEKTURA — CO PRZEBUDOWAĆ

### 8.1 `app/app/page.tsx` — podział na sub-komponenty
515 linii obsługuje: auth, 12 modal states, keyboard shortcuts, task ops, stats, toasts, confetti.
```
src/app/app/
  page.tsx                    ← tylko composition root
  _components/
    ActiveTaskSection.tsx     ← aktywny task + lista
    ModalOrchestrator.tsx     ← wszystkie modal states
    ToastManager.tsx          ← XP pop, achievement, allDone toasty
  _hooks/
    useModalState.ts          ← stan wszystkich modali
```

### 8.2 Unified Dashboard API
5+ osobnych fetch calls przy renderze strony głównej (tasks, stats, checkin, daily challenge, queue).
**Cel:** Jeden `GET /api/dashboard` lub SWR z shared cache keys.

### 8.3 Ujednolicenie streak logic
Dwie implementacje w `XPService` i `TaskCompletionService` z różną logiką (freeze check tylko w jednym).
**Cel:** Jedna implementacja w `TaskCompletionService`, usunąć z `XPService`.

### 8.4 Ujednolicenie systemu tłumaczeń
Trzy równoległe systemy (`i18n.ts`, `translations.pl.ts`, legacy `translations.ts`).
**Cel:** Tylko `useLanguage()` hook. Type-safe `TranslationKey` union zamiast `t("key") as string`.

### 8.5 Type-safe `transformTask`
`any` w `TaskService.transformTask`.
**Cel:** `Prisma.TaskGetPayload<{ include: { subtasks: true } }>`.

### 8.6 Atomic task creation
`POST /api/tasks/route.ts` używa legacy non-atomic `getUserPlan + count`. Race condition możliwy.
**Cel:** Zastąpić przez `planService.reserveTaskSlot(userId, taskData)`.

### 8.7 Unified AI Usage Log
`AIUsageLog` tylko dla decompose/chat/crisis — brak dla daily-plan i substep.
**Cel:** Pole `feature: "decompose" | "chat" | "crisis" | "plan" | "substep"` w `AIUsageLog`.

### 8.8 Email preferences w modelu User
Pole wymagane dla RODO compliance i cron filtering.
```prisma
model User {
  emailReminders  Boolean @default(true)
  weeklyDigest    Boolean @default(true)
  // reminderHour już istnieje
}
```

---

## 9. BAZA DANYCH — ROZSZERZENIA

```prisma
// NOWE MODELE

model Inbox {
  id        String   @id @default(cuid())
  userId    String
  content   String
  processed Boolean  @default(false)
  taskId    String?  // jeśli skonwertowany do tasku
  createdAt DateTime @default(now())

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

  user   User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  parent NoteFolder? @relation("SubFolders", fields: [parentId], references: [id])
  notes  Note[]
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

  user  User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks Task[]
  @@index([userId, status])
}

model AccountabilityPair {
  id         String   @id @default(cuid())
  userId     String
  partnerId  String
  status     String   @default("pending")  // pending, active, ended
  sharedGoal String?
  createdAt  DateTime @default(now())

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

// User — dodać:
//   emailReminders  Boolean  @default(true)
//   weeklyDigest    Boolean  @default(true)

// Task — dodać:
//   goalId     String?   // FK do Goal
//   richNotes  String?   // JSON TipTap content

// Habit — dodać:
//   type        String  @default("boolean")  // boolean, count, duration
//   targetValue Int?
//   xpPerLog    Int     @default(5)
//   goalId      String?

// UserStats — dodać:
//   habitsCompletedTotal  Int  @default(0)
//   focusMinutesTotal     Int  @default(0)
//   notesCreated          Int  @default(0)
//   inboxCaptured         Int  @default(0)

// AIUsageLog — dodać:
//   feature  String?  // "decompose" | "chat" | "crisis" | "plan" | "substep"
```

---

## 10. MASTER LISTA — PRIORYTETY

### 🔴 P0-SEC — Natychmiast (security, max 1h łącznie)

| ID | Problem | Plik | Czas |
|----|---------|------|------|
| S1 | `/api/kofi/sync` bez auth | `kofi/sync/route.ts` | 10 min |
| S2 | KoFi webhook: token przed parsowaniem | `kofi/webhook/route.ts` | 10 min |
| S3 | `change-password` słaba walidacja hasła | `change-password/route.ts` | 5 min |
| S4 | `buddy` brak rate limiting | `buddy/route.ts` | 10 min |
| S9 | `deadline-reminder` softdeleted taski | `cron/deadline-reminder/route.ts` | 5 min |

### 🔴 P0 — Krytyczne UX (blokują podstawowe użycie)

| ID | Problem | Czas |
|----|---------|------|
| B1 | FocusMode notes tracone | 2h |
| B2 | ShutdownRitual carry-over brak efektu | 1h |
| 6.1 | Lista wszystkich tasków niewidoczna | 1-2 dni |
| 6.2 | Inline editing taska | 1 dzień |
| 6.3 | Ręczne dodawanie kroków w AddTaskModal | 3h |
| 6.4 | AddTaskModal: "Na później" / Queue | 3h |

### 🟠 P1 — Ważne funkcje i bugi

| ID | Problem | Czas |
|----|---------|------|
| B7 | Double streak increment | 1h |
| S5 | XPService.checkAchievements fake data | 2h |
| B11 | BuddyNudge podpięcie do Header | 20 min |
| 6.5 | Recurring tasks UI w AddTaskModal | 3h |
| 6.6 | Habits → XP integration | 2h |
| S8 | Email opt-out RODO | 3h |
| D8 | Atomic task creation (reserveTaskSlot) | 1h |
| 7.1 | Quick Capture / Brain Dump (Inbox) | 2 dni |
| 7.3 | Command Palette Cmd+K | 1.5 dnia |

### 🟡 P2 — Wysoki wpływ

| ID | Problem | Czas |
|----|---------|------|
| 7.2 | Kanban / Lista tasków (widok pełny) | 3 dni |
| 7.4 | ADHD Brain Mode | 2 dni |
| 7.5 | Notes / Daily Note (TipTap) | 4 dni |
| 6.11 | Pomodoro w FocusMode | 1 dzień |
| 6.8 | AI Daily Plan: slot pory dnia | 2h |
| 7.9 | Smart Contextual Suggestions | 2 dni |
| 7.10 | Mobile PWA bottom nav + swipe | 3 dni |
| D5 | Weekly digest cron timeout fix | 3h |
| D7 | Import sequential → transaction | 2h |
| B6 | N+1 w TaskService.completeTask | 30 min |
| B3 | Stats: hardcoded "30 dni" | 5 min |
| B4 | Calendar quick-add: brak priority | 15 min |
| 8.7 | AI Usage Log unified (feature field) | 2h |
| 8.5 | Type-safe transformTask | 1h |
| 6.15 | Projekty — strona /projects | 2 dni |

### 🟢 P3 — Długoterminowe

| ID | Problem | Czas |
|----|---------|------|
| 7.6 | Time Blocking | 3 dni |
| 7.7 | Goals / OKR system | 4 dni |
| 7.8 | Accountability Partner | 5 dni |
| 7.11 | Achievement Gallery strona | 2 dni |
| 7.12 | Habit Stack & Typy | 2 dni |
| 6.17 | Achievement rozbudowa (sezonowe) | 2 dni |
| 6.18 | Weekly Review rozbudowa | 2 dni |
| 8.1 | Podział app/page.tsx | 2 dni |
| 8.3 | Ujednolicenie streak logic | 1h |
| 8.4 | Ujednolicenie translations | 1 dzień |
| 5.3 | Usunięcie UltraFocus (scalenie) | 1 dzień |
| 5.1 | Usunięcie plan.ts deprecated | 1h |
| 5.2 | Usunięcie containers.ts | 30 min |
| S12 | Admin MFA / IP whitelist | 2 dni |

---

## 11. NAJWAŻNIEJSZE WNIOSKI

1. **Fundament jest solidny** — Next.js 15 + Prisma + NextAuth + atomic transactions + Zod + rate limiting. Architektura przemyślana, codebase czytelny.

2. **Jeden krytyczny security gap** — `/api/kofi/sync` bez autoryzacji. Fix: 10 minut.

3. **Największa luka UX** — poza `activeTask` użytkownik nie widzi swoich danych. Lista tasków i inline editing to P0 dla retention.

4. **Dane istnieją, brak UI** — `Project`, `QueuedTask`, `recurringRule`, `notes`, `tags`, `EnergyLog`, `DistractionLog`, `AIContext` — wszystko w bazie, dostęp przez UI szczątkowy lub zerowy.

5. **ADHD UX jest unikalny i wartościowy** — Crisis Mode, Body Doubling, GuiltFreeBanner, Shutdown Ritual to rzadkie i skuteczne funkcje. Warto eksponować bardziej, nie ukrywać w menu.

6. **Dwa ciche bugi niszczą user trust** — FocusMode notes nigdy niezapisywane, ShutdownRitual carry-over nic nie robi. Użytkownik myśli że to działa.

7. **AI jest centralnym differentiatorem** — decompose, daily plan, crisis, chat, checkin summary. Warto zainwestować w function calling (AI tworzy taski) i lepszy kontekst (energia, historia, nawyki).

8. **Quick Capture jest najważniejszą brakującą funkcją** — dla ADHD externalize-the-brain jest kluczowe. Inbox + Daily Note zwiększyłyby retention bardziej niż jakiekolwiek inne P1.
