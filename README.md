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

## Technologie

Next.js 16, React 19, TypeScript, Tailwind CSS, PostgreSQL z Prisma, NextAuth, Groq (AI), Playwright i Vitest.

## Uruchomienie

Potrzebujesz Node.js 22 i bazy PostgreSQL.

1. Zainstaluj zależności: `npm install`
2. Utwórz plik `.env`:

   ```env
   DATABASE_URL=postgresql://uzytkownik:haslo@localhost:5432/questly
   AUTH_SECRET=dowolny-dlugi-losowy-tekst
   NEXTAUTH_URL=http://localhost:3000
   GROQ_API_KEY=
   ```

3. Przygotuj bazę: `npx prisma migrate deploy`
4. Uruchom: `npm run dev` i otwórz http://localhost:3000

Logowanie przez Google, e-maile i powiadomienia wymagają osobnych kluczy.

## O projekcie

Projekt własny, tworzony z użyciem narzędzi AI do pisania kodu. Autor: Kuba Joński.
