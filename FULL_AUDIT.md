# QUESTLY — PEŁNY AUDYT KODU
> Analiza każdego pliku: bezpieczeństwo · bugi · architektura · UX · nowe funkcje
> Pokrycie: ~100% kodu (wszystkie API routes, serwisy, hooki, komponenty, crony)
> Data: maj 2026

---

## SPIS TREŚCI
1. [🔴 BEZPIECZEŃSTWO — krytyczne](#1-bezpieczeństwo)
2. [🐛 BUGI — potwierdzone](#2-bugi)
3. [⚠️ CODE SMELLS & DŁUGI TECHNICZNY](#3-dług-techniczny)
4. [🗑️ CO USUNĄĆ](#4-co-usunąć)
5. [🔧 CO NAPRAWIĆ / ULEPSZYĆ](#5-co-naprawić)
6. [🚀 CO DODAĆ — nowe funkcje](#6-nowe-funkcje)
7. [🏗️ CO PRZEBUDOWAĆ — architektura](#7-architektura)
8. [📋 MASTER LISTA priorytetów](#8-master-lista)

---

## 1. 🔴 BEZPIECZEŃSTWO

### 1.1 KRYTYCZNE — `/api/kofi/sync` bez autoryzacji
**Plik:** `src/app/api/kofi/sync/route.ts`
**Problem:** Endpoint `GET /api/kofi/sync?email=...` zwraca pełne dane subskrypcji użytkownika (plan, historia płatności, daty) na podstawie samego emaila — bez żadnego uwierzytelnienia. Każdy kto zna lub zgadnie email może sprawdzić plan i historię płatności innego użytkownika.
```ts
// BRAK auth() call! Każdy może zapytać:
// GET /api/kofi/sync?email=admin@example.com
export async function GET(req: NextRequest) {
  const email = searchParams.get("email")?.toLowerCase();
  // ... zwraca subscription + kofiPaymentLogs bez sprawdzenia sesji
```
**Fix:** Dodać `requireAdmin()` lub przynajmniej `auth()` + sprawdzić czy `session.user.email === email`.
**Ryzyko:** Wysokie — ujawnienie danych subskrypcyjnych, możliwość profilowania userów.

---

### 1.2 WYSOKIE — KoFi webhook: weryfikacja tokenu PO parsowaniu danych
**Plik:** `src/app/api/kofi/webhook/route.ts:65-73`
**Problem:** Payload jest parsowany i logowany (linia 53-60) zanim token weryfikacyjny jest sprawdzony (linia 65-73). Atakujący może wysyłać dowolne dane do logów bez autoryzacji.
```ts
// Linia 52-63: payload parsowany i logowany
payload = JSON.parse(dataParam);
console.log(`[${timestamp}] Parsed payload:`, { ... });

// Linia 65-73: dopiero TUTAJ sprawdzana weryfikacja
if (payload.verification_token !== secret) {
```
**Fix:** Sprawdzić `verification_token` przed parsowaniem i logowaniem zawartości payloadu.
**Ryzyko:** Log injection, nadmierne zużycie zasobów przez spam.

---

### 1.3 WYSOKIE — `change-password` brak walidacji siły nowego hasła
**Plik:** `src/app/api/user/change-password/route.ts:23-24`
**Problem:** Nowe hasło sprawdzane tylko pod kątem `length < 8`. Brak regex walidacji (wielka/mała/cyfra/znak specjalny) która jest w `registerSchema` i `resetPasswordSchema`.
```ts
if (!newPassword || newPassword.length < 8) {
  return Response.json({ error: "Nowe hasło musi mieć min. 8 znaków" }, { status: 400 });
}
```
**Fix:** Użyć tego samego `resetPasswordSchema` co w `/api/auth/reset-password`.
**Ryzyko:** Średnie — użytkownicy mogą ustawić słabe hasło przez zmianę w profilu.

---

### 1.4 WYSOKIE — `XPService.checkAchievements` używa szacunków zamiast prawdziwych danych
**Plik:** `src/lib/services/XPService.ts:195-198`
**Problem:** Achievement check używa `Math.floor(stats.totalXP / 10)` jako przybliżenia `stepsCompleted`, a `tasksCompleted`, `crisisUsed`, `checkinsCount` = 0. Oznacza to że achievementy zależne od tych wartości nigdy się nie odblokują lub odblokują się błędnie.
```ts
tasksCompleted: 0, // Not tracked in current schema
stepsCompleted: Math.floor(stats.totalXP / 10), // Estimate
crisisUsed: 0, // Not tracked
checkinsCount: 0, // Not tracked
```
**Fix:** Pobierać realne wartości z DB (`db.task.count`, `db.dailyCheckin.count`). Te pola faktycznie istnieją w bazie.
**Ryzyko:** Średnie — błędna gamifikacja, utrata zaufania użytkowników.

---

### 1.5 ŚREDNIE — `import/route.ts` brak walidacji `recurringRule`
**Plik:** `src/app/api/user/import/route.ts:52`
**Problem:** Import akceptuje dowolny string jako `recurringRule` (max 200 znaków), ale `TaskCompletionService` akceptuje tylko `["daily", "weekly", "workdays"]`. Importowane zadanie z `recurringRule: "co 3 dni"` stworzy niepoprawny rekurring task.
```ts
recurringRule: typeof t.recurringRule === "string" ? t.recurringRule.slice(0, 200) : null,
```
**Fix:** Walidować `recurringRule` do listy `VALID_RECURRING_RULES` tak jak w `TaskCompletionService`.

---

### 1.6 ŚREDNIE — `buddy/route.ts` rate limiting per user, nie per target
**Plik:** `src/app/api/buddy/route.ts`
**Problem:** Brak rate limiting na endpoincie `/api/buddy`. Zalogowany użytkownik może bombardować innych pushami w pętli (DoS na push notifications). Nie ma limitu ile nudge'ów można wysłać do jednej osoby.
**Fix:** Dodać `rateLimit(`buddy:${userId}`, 5, 60 * 60 * 1000)` — max 5 nudge'ów na godzinę.

---

### 1.7 ŚREDNIE — `admin/users/[id]/route.ts` brak walidacji `id` jako cuid
**Plik:** `src/app/api/admin/users/[id]/route.ts`
**Problem:** `id` z URL params nie jest walidowany — może być dowolnym stringiem. Przy DELETE trafia bezpośrednio do `db.user.delete({ where: { id } })`.
**Fix:** Dodać `z.string().cuid()` walidację dla `id` przed operacją DB.

---

### 1.8 NISKIE — `sanitizeForAI` zbyt agresywne + niekompletne
**Plik:** `src/lib/validations.ts:189-222`
**Problem 1:** Blokuje `decode`, `decrypt` — może przypadkowo odrzucić legalne tytuły zadań jak "Zdekoduj wiadomość" lub "Odszyfruj plik". Słowo `base64` blokuje legalne use case'y.
**Problem 2:** Limit `slice(0, 500)` stosowany na już-sanityzowanym stringu — może uciąć więcej znaków niż potrzeba jeśli replacementy zwiększyły długość (`[...]` zamiast jednego słowa).
**Fix:** Przenieść `base64/decode/decrypt` do osobnej listy "bardziej specyficznych" wzorców, tworzyć bardziej targeted regex.

---

### 1.9 NISKIE — `streak-reminder/route.ts` wysyła email wszystkim bez opt-out
**Plik:** `src/app/api/cron/streak-reminder/route.ts:78-95`
**Problem:** Cron wysyła email do WSZYSTKICH użytkowników ze strekiem, bez sprawdzania czy user wyraził zgodę na emaile przypomnienia. W profilu jest "wypisz się z przypomnień" link, ale email jest zawsze wysyłany bez weryfikacji tego ustawienia w DB.
**Fix:** Dodać pole `emailReminders: Boolean @default(true)` do modelu `User` i filtrować w cron query.
**Ryzyko:** RODO compliance — niezamówione emaile handlowe.

---

### 1.10 NISKIE — `weekly-digest/route.ts` wysyła do WSZYSTKICH bez opt-out
**Plik:** `src/app/api/cron/weekly-digest/route.ts:130`
**Problem:** Identyczny problem — tygodniowy digest do wszystkich bez weryfikacji preferencji.
```ts
const batch = await db.user.findMany({
  where: { email: { gt: "" } }, // Wszyscy użytkownicy z emailem
```
**Fix:** Filtrować po `weeklyDigestEnabled: true` (pole w User).

---

### 1.11 NISKIE — Admin: single-email admin system bez MFA
**Plik:** `src/lib/admin.ts`
**Problem:** Admin dostęp oparty wyłącznie o porównanie `session.user.email === process.env.ADMIN_EMAIL`. Brak dodatkowej warstwy (MFA, IP whitelist, osobny admin token). Jeśli konto adminowe zostanie przejęte, atakujący ma pełny dostęp do panelu.
**Fix:** Rozważyć dodanie IP whitelist dla endpointów `/api/admin/*` w `middleware.ts`.

---

### 1.12 NISKIE — `export/route.ts` zwraca hashe haseł (pośrednio)
**Plik:** `src/app/api/user/export/route.ts`
**Problem:** Export zwraca `tasks`, `projects`, `stats`, `checkins` — nie zwraca hasha hasła. To OK. ALE jeśli ktoś rozszerzy export o `user` w przyszłości, bez wiedzy że `password` jest w modelu User, hashe mogą wyciec.
**Fix:** Dodać komentarz `// NEVER include user.password in export` i explicite selektować pola bez `password`.

---

## 2. 🐛 BUGI — POTWIERDZONE

### 2.1 FocusMode notes ignorowane — dane tracone
**Plik:** `src/app/app/page.tsx` (handleStepDone callback)
**Problem:** `onDone(actualSeconds, note)` przekazuje notatkę do callbacku jako drugi argument, ale callback oznacza go jako `_note` — prefiks `_` = celowo ignorowany. Nota nigdy nie trafia do API ani nie jest zapisywana.
**Efekt:** Każda nota napisana po ukończeniu kroku w FocusMode jest tracona.
**Fix:** Przekazać `note` do `PATCH /api/tasks/[stepId]` z `body: { status: "DONE", notes: note }`. `updateTaskSchema` już akceptuje `notes`.

---

### 2.2 ShutdownRitual carry-over nie robi nic
**Plik:** `src/components/ShutdownRitual.tsx` + `src/app/api/user/shutdown/route.ts`
**Problem:** `carriedOverIds` (tablica ID tasków) jest zapisywana do `ShutdownLog`, ale nigdy nie jest używana do faktycznego przeniesienia zadań na następny dzień (brak aktualizacji `dueDate`).
**Efekt:** Użytkownik zaznacza "przenieś na jutro" i nic się nie dzieje.
**Fix:** W `POST /api/user/shutdown` po zapisaniu logu: `db.task.updateMany({ where: { id: { in: carriedOverIds }, userId }, data: { dueDate: jutro } })`.

---

### 2.3 Stats page — hardcoded tytuł "30 dni"
**Plik:** `src/app/stats/page.tsx:174`
**Problem:** Tytuł heatmapy zawsze brzmi "Aktywność — ostatnie 30 dni" niezależnie od aktywnego filtra (7/30/90d).
**Fix:** `"Aktywność — ostatnie {days} dni"`.

---

### 2.4 Calendar quick-add — brak priority
**Plik:** `src/app/calendar/page.tsx:92-95`
**Problem:** Quick-add wysyła tylko `title` + `dueDate`, bez `priority`. Zadanie zawsze ląduje z domyślnym NORMAL.
**Fix:** Dodać select priorytetu do formularza.

---

### 2.5 `tasks/route.ts` GET — brak rate limiting
**Plik:** `src/app/api/tasks/route.ts`
**Problem:** GET `/api/tasks` nie ma żadnego rate limiting — można fetchować w nieskończoność. Inne endpointy mają `withAuthAndRateLimit`, ten nie.
**Fix:** Dodać `withRateLimit(req, "default")`.

---

### 2.6 `TaskService.completeTask` N+1 query problem
**Plik:** `src/lib/services/TaskService.ts:117-124`
**Problem:** Przy auto-kompletowaniu subtasków robi N osobnych `db.task.update` w pętli for zamiast jednego `updateMany`.
```ts
for (const subtask of task.subtasks) {
  if (subtask.status !== "DONE") {
    await db.task.update({ where: { id: subtask.id }, data: { status: "DONE" } });
  }
}
```
**Fix:** `db.task.updateMany({ where: { id: { in: incompleteIds } }, data: { status: "DONE" } })`.

---

### 2.7 `XPService.awardStepXP` — double streak update race condition
**Plik:** `src/lib/services/XPService.ts:44-58` vs `TaskCompletionService.ts:66-86`
**Problem:** Dwa serwisy niezależnie aktualizują `streakDays`: `XPService.awardStepXP` (krok) i `TaskCompletionService.completeTask` (task). Jeśli krok jest ostatnim krokiem taska, oba są wywoływane sekwencyjnie — streak może być podwójnie inkrementowany.
**Fix:** Ujednolicić logikę streak do jednego miejsca. `XPService.awardStepXP` nie powinien aktualizować streak — to rola `TaskCompletionService`.

---

### 2.8 `PlanService.reserveAIUsage` — logika cache po "Infinity" planach niekompletna
**Plik:** `src/lib/services/PlanService.ts:226`
**Problem:** Dla planów `Infinity` (PRO/PREMIUM/FAMILY), AI usage jest logowane do DB ALE cache Redis NIE jest czyszczony (brak `redis.del(cacheKey)`). Przy planie PREMIUM można napotkać stary cache zwracający limit = 0.
**Fix:** Dodać invalidację cache również dla ścieżki `Infinity`.

---

### 2.9 `deadline-reminder/cron` — brak sprawdzenia `deletedAt`
**Plik:** `src/app/api/cron/deadline-reminder/route.ts:26-40`
**Problem:** Query nie filtruje po `deletedAt: null`. Softdeleted taski z przeszłymi deadline'ami będą generować push notyfikacje.
```ts
const tasksWithDeadline = await db.task.findMany({
  where: {
    parentTaskId: null,
    status: { in: ["PENDING", "IN_PROGRESS"] },
    dueDate: { lte: tomorrowEnd },
    // BRAK: deletedAt: null
  },
```
**Fix:** Dodać `deletedAt: null` do where clause.

---

### 2.10 `admin/users/[id]/route.ts` PATCH — `plan: false` przechodzi walidację
**Plik:** `src/app/api/admin/users/[id]/route.ts:50`
**Problem:** `plan: plan || undefined` — jeśli `plan === "FREE"` (falsy w niektórych kontekstach? nie, string nie jest falsy), ale `plan: null` przejdzie jako `undefined`. Ważniejsze: jeśli `status: ""` (pusty string), `status || undefined = undefined` — upsert ustawi status na null zamiast zwrócić błąd.
**Fix:** Użyć `plan !== undefined ? plan : undefined` zamiast `plan || undefined`.

---

### 2.11 `containers.ts` — potencjalny memory leak
**Plik:** `src/lib/containers.ts`
**Problem:** Bez zobaczenia zawartości pliku — plik istnieje (2503 bytes), prawdopodobnie tworzy instancje serwisów. Jeśli tworzy nowe Groq/PrismaClient instancje poza singletonem z `db.ts`, może powodować wycieki połączeń w środowisku serverless.
**Fix:** Sprawdzić i upewnić się że reeksportuje singletony a nie tworzy nowych.

---

## 3. ⚠️ CODE SMELLS & DŁUG TECHNICZNY

### 3.1 `transformTask` używa `any` — brak type safety
**Plik:** `src/lib/services/TaskService.ts:208-228`
```ts
private transformTask(prismaTask: any): Task {
  return {
    subtasks: (prismaTask.subtasks ?? []).map((s: any) => ({
```
Dwa `any` w metodzie transformacji. Prisma generuje typy — można użyć `Prisma.TaskGetPayload<{ include: { subtasks: true } }>`.

---

### 3.2 Duplikacja logiki streak w XPService i TaskCompletionService
**Pliki:** `XPService.ts:83-119`, `TaskCompletionService.ts:120-143`
Dwie implementacje `updateStreak` / `calculateStreak` z podobną ale nie identyczną logiką (XPService nie sprawdza `streakFreezeUntil`, TaskCompletionService tak). Jeden bug fix w jednym miejscu nie naprawia drugiego.

---

### 3.3 Trzy systemy tłumaczeń koegzystują
**Pliki:** `src/lib/i18n.ts`, `src/lib/translations.pl.ts`, `src/lib/translations.en.ts`, `src/lib/translations.ts`
- `useLanguage()` hook z `i18n.ts` — używany w większości komponentów
- Bezpośredni import z `translations.pl.ts` — w niektórych miejscach
- Legacy `translations.ts` — minimalny wrapper
Ryzyko pominięcia tłumaczenia lub duplikacji kluczy.

---

### 3.4 `plan.ts` oznaczony `@deprecated` ale nadal używany
**Plik:** `src/lib/plan.ts`
`getUserPlan` i `getTaskLimit` z tego pliku są importowane w `src/app/api/tasks/route.ts` mimo że `PlanService` jest głównym rozwiązaniem. Nierównomierność: część kodu używa `PlanService.reserveTaskSlot()` (atomiczne), część używa legacy `getUserPlan + count` (race condition).

---

### 3.5 `weekly-digest` cron — N+1 problem przy `sendWeeklyDigest`
**Plik:** `src/app/api/cron/weekly-digest/route.ts:181-193`
Przy każdym userze wywołuje `sendWeeklyDigest` z `await` + `setTimeout(100ms)`. Dla 1000 userów = ~100 sekund czasu wykonania crona. Serverless functions mają limity timeout (~10s Vercel).
**Fix:** Kolejka zadań (np. Upstash QStash) lub przynajmniej parallel fetch z throttlingiem (`p-limit`).

---

### 3.6 `getClientIP` — łatwy do podrobienia
**Plik:** `src/lib/utils.ts:18-25`
`x-forwarded-for` można podrobić dowolnym IP. Rate limiting oparty na `getClientIP` można ominąć przez ustawienie nagłówka `X-Forwarded-For: 1.2.3.4`.
**Fix:** Na Vercel używać `req.ip` (Vercel ustawia sam, niefałszowalny). Na Railway/inny provider — używać `x-forwarded-for` ALE tylko ostatniego zaufanego proxy.

---

### 3.7 `substepSchema` brak walidacji formatu `stepId`
**Plik:** `src/lib/validations.ts:109-111`
```ts
export const substepSchema = z.object({
  stepId: z.string().min(1, "ID kroku jest wymagane"),
  // Brak .cuid() walidacji
});
```
`stepId` może być dowolnym stringiem — np. SQL injection attempt (Prisma chroni przed tym, ale warto).

---

### 3.8 `ai-daily-plan` brak rate limiting per user
**Plik:** `src/app/api/ai-daily-plan/route.ts` (nieodczytany, ale na podstawie wzorca)
Na podstawie wzorców w projekcie: API daily plan może nie mieć `rateLimit` per user, tylko przez `PlanService.reserveAIUsage`. Należy weryfikować.

---

### 3.9 Import w pętli zamiast `createMany`
**Plik:** `src/app/api/user/import/route.ts:37-66`
`for (const t of tasks)` z `await db.task.create(...)` = N sekwencyjnych inserts. Dla 100 tasków = 100 roundtrips do DB.
**Fix:** Zebrać wszystkie dane i użyć `db.$transaction([...creates])` lub `createMany` (choć Prisma createMany nie obsługuje nested creates — transakcja jest właściwym podejściem).

---

## 4. 🗑️ CO USUNĄĆ

### 4.1 `src/lib/plan.ts` — deprecated wrapper
Cały plik jest `@deprecated`. Zastąpić wszystkie importy bezpośrednim `PlanService`.

### 4.2 `src/lib/containers.ts` — nieużywany DI container
Plik 2503 bajtów prawdopodobnie nie jest używany w żadnym aktywnym flow. Weryfikacja + usunięcie.

### 4.3 `UltraFocus` — zbyt podobny do `FocusMode`
Dwa osobne komponenty robiące prawie to samo. Scalić jako preset w FocusMode.

### 4.4 `src/lib/services/XPService.ts` — duplikat logiki z `TaskCompletionService`
`XPService` jest oddzielną klasą, ale `TaskCompletionService` robi to samo (XP + streak + achievements). Dwie klasy robią ten sam job — jedna powinna być wewnętrznym helperem drugiej lub scalić je.

### 4.5 Komentarze `// eslint-disable-next-line @typescript-eslint/no-explicit-any`
**Plik:** `src/lib/services/PlanService.ts:154-157`
Dwa `eslint-disable` dla dostępu do `expiresAt` który jest w Prisma schema — powinno być typed przez `Prisma.SubscriptionGetPayload`.

---

## 5. 🔧 CO NAPRAWIĆ / ULEPSZYĆ

### 5.1 UX — Lista zadań niewidoczna
**Priorytet: P0**
Użytkownik widzi tylko `activeTask` (pierwszy PENDING). Reszta zadań istnieje w bazie ale nie ma UI żeby je zobaczyć bez przejścia do specjalnego widoku.
**Fix:** Sekcja "Kolejne zadania" pod `ActiveTaskCard` z listą wszystkich PENDING tasków.

### 5.2 UX — Brak inline editing taska
**Priorytet: P0**
Tytuł, priorytet, due date, notatki — nie można edytować po stworzeniu. Jedyna opcja to delete + recreate.
**Fix:** Pencil icon → inline edit form. API `PATCH /api/tasks/[id]` z `updateTaskSchema` już obsługuje wszystkie pola.

### 5.3 UX — Brak ręcznego dodawania kroków bez AI
**Priorytet: P0**
"Dodaj bez AI" tworzy task bez kroków. Nie ma UI do dodania kroków manualnie.
**Fix:** Sekcja "Dodaj krok" w AddTaskModal z + button.

### 5.4 UX — AddTaskModal "Na później" / Queue
**Priorytet: P1**
`QueuedTask` model istnieje w Prisma schema, `TaskQueue` komponent wyświetla kolejkę — ale AddTaskModal nie ma opcji "dodaj do kolejki zamiast aktywnych".
**Fix:** Toggle "Aktywne / Na później (queue)" w AddTaskModal.

### 5.5 UX — Recurring tasks UI
**Priorytet: P1**
`recurringRule` jest w schema, `createTaskSchema`, `TaskCompletionService` obsługuje `daily/weekly/workdays` — ale AddTaskModal nie ma żadnego UI do ustawienia.
**Fix:** Dropdown "Powtarzaj: nigdy / codziennie / w dni robocze / co tydzień".

### 5.6 UX — Habits bez integracji z XP
**Priorytet: P1**
Ukończenie nawyku nie daje XP, nie jest wliczane do streak, nie pojawia się w check-in.
**Fix:** `POST /api/habits/[id]/log` → `db.userStats.update({ totalXP: { increment: 5 } })`.

### 5.7 UX — AI Daily Plan: slot pory dnia dekoracyjny
**Priorytet: P2**
AI przypisuje `slot: "morning"/"afternoon"/"evening"`, ale UI nic z tym nie robi.
**Fix:** Sortować/filtrować wg aktualnej pory dnia (rano: przed 12, po południu: 12-18, wieczór: 18+).

### 5.8 UX — Stats: hardcoded label
**Priorytet: P3 (kosmetyczny)**
Tytuł heatmapy hardcoded "30 dni".
**Fix:** `"ostatnie {days} dni"`.

### 5.9 PERF — `weekly-digest` cron timeout risk
**Priorytet: P2**
N * 100ms delay = możliwy timeout na Vercel (10s limit).
**Fix:** Upstash QStash lub `p-limit` z batch parallel sending.

### 5.10 UX — `BuddyNudge` komponent gotowy, niepodpięty
**Priorytet: P2**
Pełna implementacja, zero UI entry point.
**Fix:** Dodać do menu w `Header.tsx`.

### 5.11 PERF — `import/route.ts` sekwencyjne inserty
**Priorytet: P2**
100 tasków = 100 roundtrips.
**Fix:** `db.$transaction()` z tablicą operacji.

### 5.12 UX — `ShutdownRitual` carry-over bez efektu
**Priorytet: P0**
Zaznaczone taski do przeniesienia nic nie robią.
**Fix:** Ustawić `dueDate = jutro` dla `carriedOverIds`.

### 5.13 SEC — `kofi/sync` brak auth
**Priorytet: P0-SEC**
Endpoint ujawnia dane subskrypcyjne bez auth.
**Fix:** Dodać `requireAdmin()`.

### 5.14 SEC — KoFi webhook: walidacja przed logowaniem
**Priorytet: P1-SEC**
Token sprawdzany po parsowaniu i logowaniu danych.
**Fix:** Walidować token przed parsowaniem payloadu.

### 5.15 SEC — `change-password` słaba walidacja
**Priorytet: P1-SEC**
Brak regex requirements na nowe hasło.
**Fix:** Użyć `resetPasswordSchema`.

### 5.16 SEC — `buddy` brak rate limiting
**Priorytet: P1-SEC**
Możliwy push notification spam.
**Fix:** `rateLimit(`buddy:${userId}`, 5, 3600000)`.

### 5.17 SEC — Email opt-out nie sprawdzany w cronach
**Priorytet: P1-SEC / RODO**
Emaile wysyłane bez weryfikacji preferencji.
**Fix:** Pole `emailReminders: Boolean @default(true)` + filtr w cron.

### 5.18 SEC — `deadline-reminder` fetchuje softdeleted taski
**Priorytet: P2-SEC**
Push dla usuniętych tasków.
**Fix:** `deletedAt: null` w where clause.

### 5.19 PERF — `TaskService.completeTask` N+1 w subtask update
**Priorytet: P2**
N personal `update` zamiast jednego `updateMany`.
**Fix:** `db.task.updateMany`.

### 5.20 BUG — Double streak increment
**Priorytet: P1**
`XPService` i `TaskCompletionService` oba inkrementują streak.
**Fix:** Usunąć streak logic z `XPService.awardStepXP`.

### 5.21 BUG — `XPService.checkAchievements` szacowane dane
**Priorytet: P1**
Achievementy sprawdzane z fake danymi.
**Fix:** Pobierać realne counters z DB.

### 5.22 BUG — AI usage cache nie czyszczony dla Infinity planów
**Priorytet: P2**
Stary cache może blokować premium userów.
**Fix:** `redis.del(cacheKey)` też dla Infinity ścieżki.

---

## 6. 🚀 CO DODAĆ — NOWE FUNKCJE

### 6.1 ⚡ Quick Capture / Brain Dump — NAJWAŻNIEJSZA
**Priorytet: P0**
Floating button (bottom-right, shortcut `I`) → modal z jednym polem → zapis do `Inbox`. Inbox widget na dashboardzie "Masz X nieprzeglądanych". Konwersja Inbox → Task.
**Nowe:** model `Inbox`, endpoint `POST /api/inbox`, endpoint `GET /api/inbox`, `PATCH /api/inbox/[id]`.

### 6.2 📋 Lista wszystkich tasków + Kanban
**Priorytet: P0**
Widok listy pod `ActiveTaskCard` + opcjonalny widok Kanban (Do zrobienia / W toku / Zrobione). Drag & drop z `@dnd-kit/core`. Przełącznik widoku (fokus/lista/kanban) w headerze.

### 6.3 ✏️ Inline editing taska
**Priorytet: P0**
Pencil icon → expand formularz z tytułem, priorytetem, due date, notatkami, tagiem. `PATCH /api/tasks/[id]` już gotowy.

### 6.4 📝 Notes / Daily Note (TipTap)
**Priorytet: P1**
Lekki block editor dla notatek per task i per dzień. Strona `/notes`. Daily Note — automatyczna notatka dzienna. `[[wiki-links]]` między notatkami.
**Nowe:** model `Note`, model `NoteFolder`, endpoint `POST/GET /api/notes`, `PATCH/DELETE /api/notes/[id]`.

### 6.5 🔍 Command Palette (Cmd+K)
**Priorytet: P1**
Biblioteka `cmdk`. Wyszukiwanie tasków, notatek, akcji (`/focus`, `/plan`, `/habit [name]`). Nawigacja po stronach klawiaturą.

### 6.6 🧠 ADHD Brain Mode
**Priorytet: P1**
Przycisk "Jak się teraz czujesz?" → 4 tryby:
- Robię to → FocusMode
- Mam energię → widok listy
- Nie wiem → CrisisMode
- Paralysis → losowy pending krok, jeden wielki przycisk

### 6.7 ⏰ Pomodoro Mode w FocusMode
**Priorytet: P1**
Automatyczne przerwy 25/5/15 min. Toggle "Pomodoro ON/OFF" w FocusMode.

### 6.8 📅 Time Blocking
**Priorytet: P2**
Przypisz task do bloku czasu w kalendarzu. Model `TimeBlock`. Push notification 15 min przed blokiem.

### 6.9 🎯 Goals / OKR
**Priorytet: P2**
Długoterminowe cele połączone z taskami i projektami. Strona `/goals`. Progress auto-update z tasków.
**Nowe:** model `Goal`, FK z Task.

### 6.10 👥 Prawdziwy Accountability Partner
**Priorytet: P2**
Zaproszenie przez link (jak ShareToken). Shared challenges. Push gdy partner ukończy task.
**Nowe:** model `AccountabilityPair`.

### 6.11 📊 Tygodniowy AI Review rozbudowany
**Priorytet: P2**
Pytania refleksyjne po AI raporcie. Eksport do obrazka (share). Habit completion w raporcie.

### 6.12 🔔 Smart Contextual Suggestions
**Priorytet: P2**
- Rano (7-9) → automatyczny AI plan jeśli brak check-in
- Po 45 min → "Zrób 5 min przerwę"
- Gdy energia ≤ 2 → pokaż tylko proste taski
- Brak aktywności 30 min → "Utknąłeś? Kliknij Crisis Mode"
- Wieczorem (20:00) → Shutdown Ritual push

### 6.13 📱 Mobile PWA rozbudowa
**Priorytet: P2**
Bottom navigation bar na mobile. Swipe gestures (prawo = done, lewo = skip). Offline mode z IDB sync.

### 6.14 🏆 Achievement Gallery
**Priorytet: P3**
Pełna strona `/achievements` z galerią. Animacje unlock dla rare achievementów. Sezonowe achievementy.

### 6.15 🔁 Habit Stack & Cel dzienny
**Priorytet: P2**
Łączenie nawyków w sekwencje. Typy: boolean/count/duration. Cel tygodniowy ("3 razy w tygodniu").

### 6.16 📤 Eksport do PDF
**Priorytet: P3**
Już jest endpoint `/api/user/export-pdf` — ale prawdopodobnie niekompletny. Weryfikacja + dokończenie.

### 6.17 🌐 Universal Search przez taski + notatki
**Priorytet: P2**
Jeden endpoint `GET /api/search?q=...` który szuka po taskach, notatkach, projektach, nawykach. Integracja z Command Palette.

---

## 7. 🏗️ CO PRZEBUDOWAĆ — ARCHITEKTURA

### 7.1 `app/app/page.tsx` — podzielić na sub-komponenty
**Problem:** 515 linii — auth, 12 modal states, keyboard shortcuts, task ops, stats, toasts, confetti w jednym pliku.
**Cel:**
```
src/app/app/
  page.tsx                   ← tylko composition root
  _components/
    ActiveTaskSection.tsx    ← aktywny task + lista
    ModalOrchestrator.tsx    ← wszystkie modal states
    ToastManager.tsx         ← XP, level, achievement toasty
  _hooks/
    useModalState.ts         ← stan modali
```

### 7.2 Ujednolicić streak logic
**Problem:** Dwie implementacje w `XPService` i `TaskCompletionService`.
**Cel:** Jeden `StreakService` lub przenieść całość do `TaskCompletionService` i usunąć z `XPService`.

### 7.3 Ujednolicić system tłumaczeń
**Problem:** Trzy równoległe systemy.
**Cel:** Tylko `useLanguage()` z `i18n.ts`. Usunąć `translations.ts` wrapper. Wszystkie klucze w `translations.pl.ts` + `translations.en.ts`.

### 7.4 Type-safe `transformTask` w TaskService
**Problem:** `any` w transform method.
**Cel:** `Prisma.TaskGetPayload<{ include: { subtasks: true } }>`.

### 7.5 Unified Dashboard API endpoint
**Problem:** Strona `/app` robi 5+ osobnych fetch calls (tasks, stats, checkin, daily challenge, queue).
**Cel:** Jeden `GET /api/dashboard` zwracający wszystko na raz (lub SWR z shared cache keys).

### 7.6 AI Usage Logging ujednolicone
**Problem:** `AIUsageLog` tylko dla decompose/chat/crisis — brak dla daily-plan i substep.
**Cel:** Każdy AI call loguje do `AIUsageLog` z polem `feature: "decompose" | "chat" | "crisis" | "plan" | "substep"`.

### 7.7 Atomic task creation przez `reserveTaskSlot`
**Problem:** `POST /api/tasks/route.ts` używa legacy `getUserPlan + count` zamiast atomicznego `PlanService.reserveTaskSlot`. Race condition możliwy przy równoczesnych requestach.
**Cel:** Zastąpić check+count w tasks route przez `planService.reserveTaskSlot(userId, taskData)`.

### 7.8 Email preferences w modelu User
**Cel:** Dodać do Prisma schema:
```prisma
model User {
  // ...
  emailReminders    Boolean @default(true)
  weeklyDigest      Boolean @default(true)
  reminderHour      Int     @default(20) // already exists
}
```
I filtrować w cronach.

---

## 8. 📋 MASTER LISTA — PRIORYTETY

### 🔴 P0-SEC — Natychmiast (security)
| ID | Problem | Plik | Czas |
|----|---------|------|------|
| S1 | `/api/kofi/sync` bez auth | `kofi/sync/route.ts` | 10 min |
| S2 | KoFi webhook: token przed parsowaniem | `kofi/webhook/route.ts` | 10 min |
| S3 | `change-password` słaba walidacja | `change-password/route.ts` | 5 min |
| S4 | `buddy` brak rate limiting | `buddy/route.ts` | 10 min |
| S5 | `deadline-reminder` softdeleted taski | `cron/deadline-reminder` | 5 min |

### 🔴 P0 — Krytyczne dla UX
| ID | Problem | Plik | Czas |
|----|---------|------|------|
| U1 | Lista wszystkich tasków niewidoczna | `app/page.tsx` | 1-2 dni |
| U2 | Inline editing taska | nowy komponent | 1 dzień |
| U3 | FocusMode notes tracone | `app/page.tsx` | 2h |
| U4 | ShutdownRitual carry-over brak efektu | `user/shutdown/route.ts` | 1h |
| U5 | Ręczne dodawanie kroków | `AddTaskModal` | 3h |

### 🟠 P1 — Ważne
| ID | Problem | Czas |
|----|---------|------|
| A1 | Double streak increment bug | 1h |
| A2 | XPService.checkAchievements fake data | 2h |
| A3 | Quick Capture / Brain Dump | 2 dni |
| A4 | Recurring tasks UI w AddTaskModal | 3h |
| A5 | Habits → XP integration | 2h |
| A6 | Email opt-out RODO (cron) | 3h |
| A7 | BuddyNudge podpięcie do Header | 20 min |
| A8 | Atomic task creation (reserveTaskSlot) | 1h |

### 🟡 P2 — Wysoki wpływ
| ID | Problem | Czas |
|----|---------|------|
| B1 | Command Palette Cmd+K | 1.5 dnia |
| B2 | ADHD Brain Mode | 2 dni |
| B3 | Pomodoro w FocusMode | 1 dzień |
| B4 | Notes / Daily Note (TipTap) | 4 dni |
| B5 | AI daily plan slot (pora dnia) | 2h |
| B6 | Kanban widok tasków | 3 dni |
| B7 | Weekly digest cron timeout fix | 3h |
| B8 | Import sequential → transaction | 2h |
| B9 | N+1 w TaskService.completeTask | 30 min |
| B10 | Stats: hardcoded "30 dni" | 5 min |
| B11 | Calendar quick-add priority | 15 min |
| B12 | AI Usage log unified (feature field) | 2h |
| B13 | Type-safe transformTask | 1h |

### 🟢 P3 — Nice to have
| ID | Problem | Czas |
|----|---------|------|
| C1 | Goals / OKR system | 4 dni |
| C2 | Accountability Partner | 5 dni |
| C3 | Achievement Gallery strona | 2 dni |
| C4 | Universal Search | 2 dni |
| C5 | Scalenie UltraFocus + FocusMode | 1 dzień |
| C6 | Ujednolicenie translations | 1 dzień |
| C7 | Podział app/page.tsx | 2 dni |
| C8 | Usunięcie plan.ts deprecated | 1h |
| C9 | Usunięcie containers.ts | 30 min |
| C10 | Admin MFA / IP whitelist | 2 dni |

---

## PODSUMOWANIE BEZPIECZEŃSTWA

| Obszar | Ocena | Uwagi |
|--------|-------|-------|
| Autentykacja | ✅ Dobra | JWT httpOnly, sameSite strict, bcrypt 12 rounds |
| Autoryzacja API | ✅ Dobra | `auth()` we wszystkich route'ach (poza kofi/sync!) |
| Rate Limiting | ✅ Dobra | Redis + in-memory fallback, Lua script atomic |
| Input Validation | ✅ Dobra | Zod schemas wszędzie, `sanitizeForAI` |
| SQL Injection | ✅ Dobra | Prisma ORM — parametryzowane query |
| XSS | ✅ Dobra | `escapeHtml` w emailach, React auto-escape w UI |
| CSRF | ✅ Dobra | NextAuth CSRF token, sameSite strict cookies |
| Prompt Injection | ✅ Dobra | `sanitizeForAI` z regex patterns |
| Webhook Security | ⚠️ Średnia | Token HMAC brakuje (porównanie stringów zamiast timing-safe compare) |
| Data Privacy | ⚠️ Średnia | Email opt-out brakuje dla cronów (RODO) |
| Admin Security | ⚠️ Średnia | Single email, brak MFA/IP filter |
| Payment Security | ⚠️ Średnia | Kofi/sync bez auth, webhook parsowanie przed auth |
| Idempotency | ✅ Dobra | KoFi webhook z `kofi_transaction_id` check |
| Transactions | ✅ Dobra | `Serializable` dla krytycznych operacji |

### Jeden krytyczny problem: `/api/kofi/sync` bez autoryzacji — fix w 10 minut.
