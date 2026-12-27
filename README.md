# Questly

Aplikacja webowa do zadań dla osób z ADHD. Dzieli duże zadanie na małe kroki z pomocą AI i pokazuje jeden krok naraz.

![Strona główna Questly](docs/strona-glowna.png)

## Co potrafi

- dzieli zadania na kroki z pomocą AI
- prowadzi przez jeden krok naraz, z timerem i trybem skupienia
- nagradza postępy punktami, poziomami i odznakami
- ma nawyki, cele, notatki, kalendarz i statystyki
- obsługuje konta użytkowników: e-mail z hasłem oraz Google
- działa po polsku i angielsku, także na telefonie

<img src="docs/telefon.png" alt="Questly na telefonie" width="300">

## Technologie

Next.js 16, React 19, TypeScript, Tailwind CSS, PostgreSQL z Prisma, NextAuth, Groq (AI), Playwright i Vitest.

## Uruchomienie

Potrzebujesz Node.js 22 i bazy PostgreSQL.

1. Zainstaluj zależności: `npm install`
2. Skopiuj `.env.example` do `.env` i uzupełnij wartości: `cp .env.example .env`
3. Przygotuj bazę: `npx prisma migrate deploy`
4. Uruchom: `npm run dev` i otwórz http://localhost:3000

Logowanie przez Google, e-maile i powiadomienia wymagają osobnych kluczy, opisanych w `.env.example`.

## O projekcie

Projekt własny, tworzony z użyciem narzędzi AI do pisania kodu. Autor: Kuba Joński.
