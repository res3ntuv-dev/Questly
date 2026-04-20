"use client";

import Link from "next/link";
import { Brain, Zap, Trophy, Timer, AlertCircle, CheckCircle2, ArrowRight, Sparkles, ChevronDown, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";

const TESTIMONIAL_COLORS = ["#FFE500", "#B8FF57", "#00D4FF", "#FF6B6B", "#FFE500", "#B8FF57"];

type Review = {
  id: string;
  name: string;
  age: string | null;
  tag: string | null;
  text: string;
  stars: number;
};

const FALLBACK_REVIEWS: Review[] = [
  {
    id: "demo-1",
    name: "Kasia",
    age: "22",
    tag: "studentka ADHD",
    text: "W końcu mogę zacząć zadania bez paraliżu. Questly rozbija wszystko na tak małe kroki, że nie czuję lęku.",
    stars: 5,
  },
  {
    id: "demo-2",
    name: "Michał",
    age: "28",
    tag: "programista",
    text: "Tryb Kryzysowy uratował mi życie wiele razy. Gdy wszystko się wali, w 30 sekund mam plan działania.",
    stars: 5,
  },
  {
    id: "demo-3",
    name: "Ania",
    age: "19",
    tag: "liceum",
    text: "Gamifikacja naprawdę działa! Streak motywuje mnie bardziej niż cokolwiek innego. Nie chcę przerwać passy.",
    stars: 5,
  },
];

const steps = [
  { n: "1", title: "Wpisujesz zadanie", desc: "Dowolne — esej, projekt, e-mail. Nie musisz wiedzieć jak to zrobić.", color: "#FFE500" },
  { n: "2", title: "AI rozbija na kroki", desc: "W 3 sekundy dostajesz 3-6 małych kroków po 10-25 minut każdy.", color: "#00D4FF" },
  { n: "3", title: "Robisz JEDEN krok", desc: "Widzisz tylko jeden. Reszta znika. Klikasz Zrobione i dostajesz XP.", color: "#B8FF57" },
  { n: "4", title: "Budujesz streak", desc: "Każdy dzień z zadaniem to +1 do passy. Poziomy, odznaki, confetti.", color: "#FF6B6B" },
];

const faqs = [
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
    a: "Free forever plan z pełną funkcjonalnością (5 aktywnych zadań, 3x AI dziennie). Plan Pro (19 zł/mies) odblokuje nieograniczone zadania, pełną pamięć AI i analizę wzorców.",
  },
  {
    q: "Czy działa na telefonie?",
    a: "Tak — pełne PWA. Dodaj do ekranu głównego i działa jak natywna aplikacja, offline też.",
  },
  {
    q: "Co to jest Tryb Kryzysowy?",
    a: "Gdy wszystko się wali i nie wiesz od czego zacząć — klikasz 🚨, odpowiadasz na 3 pytania (co blokuje, ile czasu masz, co musi być zrobione) i w 5 sekund dostajesz konkretny plan awaryjny.",
  },
];

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

// PRO Waitlist Component
function ProWaitlistCard() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [waitlistCount, setWaitlistCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/pro-waitlist")
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.count !== undefined) setWaitlistCount(d.count); })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/pro-waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
        if (data.alreadySubscribed) {
          setError("Już jesteś na liście!");
        }
      } else {
        setError(data.error || "Wystąpił błąd");
      }
    } catch {
      setError("Błąd połączenia");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="nb-card p-8 relative" style={{ backgroundColor: "#FFE500" }}>
      <div className="nb-badge mb-3" style={{ backgroundColor: "#000", color: "#FFE500" }}>⭐ Polecane</div>
      <h3 className="text-2xl font-black mb-1">Pro</h3>
      <p className="text-5xl font-black mb-1">19 zł</p>
      <p className="font-medium mb-4" style={{ color: "#333" }}>miesięcznie</p>

      {/* Coming Soon Badge */}
      <div className="mb-4 px-3 py-2 rounded-lg font-bold text-sm text-center" style={{ backgroundColor: "#FF6B6B", color: "#fff", border: "2px solid #000" }}>
        🔜 Coming Soon
      </div>

      <ul className="space-y-3 mb-6">
        {["Nieograniczone zadania", "Pełny kontekst AI (pamięć)", "Tryb Kryzysowy bez limitu", "Analiza wzorców produktywności", "Wsparcie priorytetowe", "Wszystko z Free"].map((item) => (
          <li key={item} className="flex items-center gap-2 font-bold text-sm">
            <CheckCircle2 size={16} strokeWidth={2.5} style={{ flexShrink: 0 }} />
            {item}
          </li>
        ))}
      </ul>

      {/* Email Signup Form */}
      {submitted ? (
        <div className="p-4 rounded-xl text-center" style={{ backgroundColor: "#B8FF57", border: "2px solid #000" }}>
          <p className="font-black text-lg mb-1">✅ Zapisano!</p>
          <p className="font-medium text-sm">Powiadomimy Cię gdy PRO będzie dostępne.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Twój email..."
            required
            className="nb-input w-full"
            disabled={loading}
          />
          {error && (
            <p className="text-xs font-bold" style={{ color: "#FF6B6B" }}>{error}</p>
          )}
          <button
            type="submit"
            disabled={!email.trim() || loading}
            className="nb-btn nb-btn-dark w-full justify-center"
          >
            {loading ? "Zapisywanie..." : (
              <>
                <Mail size={16} className="mr-2" />
                Zapisz się na premierę
              </>
            )}
          </button>
        </form>
      )}

      {/* Waitlist count */}
      {waitlistCount !== null && waitlistCount > 0 && (
        <p className="text-center text-xs font-bold mt-3" style={{ color: "#555" }}>
          {waitlistCount} {waitlistCount === 1 ? "osoba" : waitlistCount < 5 ? "osoby" : "osób"} przed Tobą
        </p>
      )}
    </div>
  );
}

const DEMO_STEPS = [
  { step: 1, total: 4, title: "Napisz wstęp do eseju", time: "~20 min", xp: 30, progress: 25 },
  { step: 2, total: 4, title: "Zbierz 3 główne argumenty", time: "~15 min", xp: 25, progress: 50 },
  { step: 3, total: 4, title: "Napisz każdy akapit", time: "~25 min", xp: 40, progress: 75 },
  { step: 4, total: 4, title: "Przeczytaj i popraw", time: "~10 min", xp: 20, progress: 100 },
];

export default function Home() {
  const { status } = useSession();

  const [reviews, setReviews] = useState<Review[]>(FALLBACK_REVIEWS);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [activeToday, setActiveToday] = useState<number | null>(null);
  const [demoInput, setDemoInput] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoResult, setDemoResult] = useState<{ title: string; estimatedMinutes: number }[] | null>(null);
  const [demoError, setDemoError] = useState("");

  useEffect(() => {
    fetch("/api/stats/users")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { if (d?.count) setUserCount(d.count); if (d?.activeToday) setActiveToday(d.activeToday); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.ok ? r.json() : [])
      .then((d) => { setReviews(Array.isArray(d) ? d : []); setReviewsLoaded(true); })
      .catch(() => setReviewsLoaded(true));
  }, []);

  const [demoStep, setDemoStep] = useState(0);
  const [doneAnim, setDoneAnim] = useState(false);
  const heroReveal = useScrollReveal();
  const stepsReveal = useScrollReveal();
  const featReveal = useScrollReveal();

  useEffect(() => {
    const t = setInterval(() => {
      setDoneAnim(true);
      setTimeout(() => {
        setDoneAnim(false);
        setDemoStep((s) => (s + 1) % DEMO_STEPS.length);
      }, 700);
    }, 2800);
    return () => clearInterval(t);
  }, []);

  const current = DEMO_STEPS[demoStep];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      {/* NAV */}
      <nav style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center font-black text-xl"
              style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              Q
            </div>
            <span className="font-black text-xl">Questly</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="#faq" className="hidden sm:block font-bold text-sm" style={{ color: "#555" }}>FAQ</Link>
            <Link href="#cennik" className="hidden sm:block font-bold text-sm" style={{ color: "#555" }}>Cennik</Link>
            {status === "authenticated" ? (
              <Link href="/app" className="nb-btn nb-btn-primary" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
                Do aplikacji
              </Link>
            ) : (
              <>
                <Link href="/login" className="nb-btn nb-btn-ghost" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
                  Zaloguj
                </Link>
                <Link href="/register" className="nb-btn nb-btn-primary" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
                  Zacznij za darmo
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-16 overflow-hidden">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* LEFT */}
          <div
            style={{
              opacity: 1,
              transform: "translateY(0)",
              transition: "opacity 0.7s ease, transform 0.7s ease",
            }}
          >
            <div className="nb-badge mb-6 inline-flex" style={{ backgroundColor: "#B8FF57" }}>
              🧠 Zaprojektowane dla ADHD
            </div>
            <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-6" style={{ letterSpacing: "-0.03em" }}>
              Jeden krok.
              <br />
              <span
                className="px-2"
                style={{ backgroundColor: "#FFE500", border: "3px solid #000", display: "inline-block", transform: "rotate(-1.5deg)" }}
              >
                Teraz.
              </span>
            </h1>
            <p className="text-xl font-medium mb-8" style={{ color: "#333", lineHeight: "1.7" }}>
              Nie kolejna todo-lista. Narzędzie które rozumie jak działa ADHD
              i walczy z tym <strong>razem z Tobą</strong>.
            </p>
            <div className="flex flex-wrap gap-4 mb-4">
              <Link href="/register" className="nb-btn nb-btn-primary text-lg" style={{ padding: "14px 32px" }}>
                Zacznij za darmo <ArrowRight size={20} />
              </Link>
              <Link href="#jak-dziala" className="nb-btn nb-btn-ghost text-lg" style={{ padding: "14px 32px" }}>
                Jak to działa?
              </Link>
            </div>
            <p className="text-sm font-medium" style={{ color: "#555" }}>Bez karty kredytowej. Free forever.</p>

            {/* Floating stats */}
            <div className="flex flex-wrap gap-3 mt-8">
              {[
                { label: "+XP za każdy krok", bg: "#FFE500" },
                { label: "AI w 3 sekundy", bg: "#B8FF57" },
                { label: "Streak nie zginie", bg: "#00D4FF" },
              ].map((s) => (
                <div key={s.label} className="nb-badge" style={{ backgroundColor: s.bg, fontSize: "0.8rem" }}>
                  {s.label}
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT — animowany mockup */}
          <div className="flex flex-col items-center gap-4 relative">
            {/* Animated App Mock */}
            <div
              className="nb-card p-6 w-full max-w-sm"
              style={{
                backgroundColor: "#fff",
                transform: doneAnim ? "scale(1.03)" : "scale(1)",
                transition: "transform 0.3s cubic-bezier(0.34,1.56,0.64,1)",
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-sm" style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}>Q</div>
                  <span className="font-black text-sm">Questly</span>
                </div>
                <div className="flex gap-1">
                  <span className="nb-badge" style={{ backgroundColor: "#FFE500", fontSize: "0.7rem" }}><Zap size={10} /> 340 XP</span>
                  <span className="nb-badge" style={{ backgroundColor: "#FF6B6B", fontSize: "0.7rem" }}>🔥 7d</span>
                </div>
              </div>

              {/* Task card */}
              <div
                key={demoStep}
                style={{
                  animation: "fadeSlideIn 0.4s ease",
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="nb-badge" style={{ backgroundColor: "#00D4FF", fontSize: "0.75rem" }}>
                    Krok {current.step} z {current.total}
                  </span>
                  <span className="nb-badge" style={{ backgroundColor: "#B8FF57", fontSize: "0.75rem" }}>
                    +{current.xp} XP
                  </span>
                </div>

                <h3 className="text-lg font-black mb-1">{current.title}</h3>
                <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>⏱ {current.time}</p>

                {/* Progress bar */}
                <div className="w-full rounded-full mb-5" style={{ height: "10px", backgroundColor: "#f0f0f0", border: "2px solid #000" }}>
                  <div
                    className="rounded-full h-full"
                    style={{
                      width: `${current.progress}%`,
                      backgroundColor: "#00D4FF",
                      border: "1px solid #000",
                      transition: "width 0.6s ease",
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    className="nb-btn nb-btn-primary"
                    style={{
                      padding: "10px",
                      transform: doneAnim ? "translate(-2px,-2px) scale(0.97)" : "",
                      transition: "transform 0.15s",
                    }}
                  >
                    <CheckCircle2 size={16} /> Zrobione!
                  </button>
                  <button className="nb-btn nb-btn-ghost" style={{ padding: "10px", fontSize: "0.82rem" }}>
                    Za trudne 🔨
                  </button>
                </div>
              </div>

              {/* Done flash */}
              {doneAnim && (
                <div
                  className="absolute inset-0 rounded-2xl flex items-center justify-center font-black text-2xl"
                  style={{
                    backgroundColor: "#B8FF57cc",
                    zIndex: 5,
                    animation: "fadeIn 0.15s ease",
                  }}
                >
                  ✅ +{current.xp} XP!
                </div>
              )}
            </div>

            {/* Step dots */}
            <div className="flex gap-2">
              {DEMO_STEPS.map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: i === demoStep ? "20px" : "8px",
                    height: "8px",
                    borderRadius: "4px",
                    backgroundColor: i === demoStep ? "#000" : "#ccc",
                    border: "1.5px solid #000",
                    transition: "all 0.3s ease",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF BAR */}
      <div style={{ borderTop: "3px solid #000", borderBottom: "3px solid #000", backgroundColor: "#000" }} className="py-3">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-center gap-6 text-sm font-bold" style={{ color: "#FFE500" }}>
          <span>🧠 Zaprojektowane dla ADHD</span>
          <span style={{ color: "#555" }}>|</span>
          <span>⚡ AI dekompozycja w 3 sekundy</span>
          <span style={{ color: "#555" }}>|</span>
          <span>🆓 Free forever plan</span>
          <span style={{ color: "#555" }}>|</span>
          <span>📱 PWA — działa na telefonie</span>
          {activeToday && activeToday > 2 && (
            <>
              <span style={{ color: "#555" }}>|</span>
              <span>🟢 {activeToday} aktywnych dziś</span>
            </>
          )}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section id="jak-dziala" className="py-20 max-w-6xl mx-auto px-6">
        <div
          ref={stepsReveal.ref as React.RefObject<HTMLDivElement>}
          className={`reveal ${stepsReveal.visible ? "visible" : ""}`}
        >
          <div className="text-center mb-12">
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#00D4FF" }}>Jak to działa?</div>
            <h2 className="text-4xl font-black">4 kroki do ogarnięcia chaosu</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div
                key={s.n}
                className="nb-card p-6 text-center"
                style={{
                  transitionDelay: `${i * 80}ms`,
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(-3px,-3px)"; (e.currentTarget as HTMLElement).style.boxShadow = "7px 7px 0px #000"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = ""; (e.currentTarget as HTMLElement).style.boxShadow = ""; }}
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black mx-auto mb-4"
                  style={{ backgroundColor: s.color, border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}
                >
                  {s.n}
                </div>
                <h3 className="text-lg font-black mb-2">{s.title}</h3>
                <p className="text-sm font-medium" style={{ color: "#555", lineHeight: "1.6" }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM vs SOLUTION */}
      <section style={{ borderTop: "3px solid #000", borderBottom: "3px solid #000" }} className="py-16 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-0 md:gap-8">
            {/* Problem */}
            <div className="nb-card p-8 mb-6 md:mb-0" style={{ backgroundColor: "#FF6B6B" }}>
              <h3 className="text-2xl font-black mb-6">❌ Bez Questly</h3>
              {[
                "Otwierasz Todoist → widzisz 47 zadań → zamykasz",
                "Spędzasz 2h organizując zamiast robić",
                "\"Zrobię jutro\" od 3 tygodni",
                "Sesja + projekt + email + telefon naraz",
                "Zero nagrody za małe kroki → brak motywacji",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 mb-3">
                  <span className="font-black mt-0.5 flex-shrink-0">×</span>
                  <p className="font-medium text-sm">{item}</p>
                </div>
              ))}
            </div>
            {/* Solution */}
            <div className="nb-card p-8" style={{ backgroundColor: "#B8FF57" }}>
              <h3 className="text-2xl font-black mb-6">✅ Z Questly</h3>
              {[
                "Widzisz JEDEN krok. Robisz go. Koniec.",
                "AI rozbija zadanie w 3 sekundy",
                "Tryb Kryzysowy gdy freeze — plan gotowy",
                "Pomodoro timer z XP za fokus",
                "Streak, poziomy, confetti — dopamina działa",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 mb-3">
                  <CheckCircle2 size={16} strokeWidth={2.5} className="mt-0.5 flex-shrink-0" />
                  <p className="font-semibold text-sm">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#FFE500" }}>
            {reviewsLoaded && reviews.length > 0 ? "Co mówią użytkownicy" : "Przykładowe opinie"}
          </div>
          <h2 className="text-4xl font-black">
            {reviewsLoaded && reviews.length > 0 ? "Prawdziwe opinie" : "Jak to działa w praktyce"}
          </h2>
          <p className="font-medium mt-2" style={{ color: "#555" }}>
            {reviewsLoaded && reviews.length > 0 ? "Od osób które też miały ADHD i chaos" : "Opinie od naszych testujących"}
          </p>
          {(!reviewsLoaded || reviews.length === 0) && (
            <p className="text-xs font-medium mt-2" style={{ color: "#888" }}>
              (Zatwierdzone opinie użytkowników zastąpią te przykłady)
            </p>
          )}
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {(reviewsLoaded && reviews.length > 0 ? reviews : FALLBACK_REVIEWS).map((t, i) => (
            <div key={t.id} className="nb-card p-6">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xl mb-4"
                style={{ backgroundColor: TESTIMONIAL_COLORS[i % TESTIMONIAL_COLORS.length], border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
              >
                &ldquo;
              </div>
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: t.stars }).map((_, s) => (
                  <span key={s} style={{ fontSize: "0.9rem" }}>⭐</span>
                ))}
              </div>
              <p className="font-medium mb-4" style={{ color: "#333", lineHeight: "1.7", fontSize: "0.95rem" }}>
                {t.text}
              </p>
              <div>
                <p className="font-black text-sm">{t.name}{t.age ? `, ${t.age}` : ""}</p>
                {t.tag && (
                  <span className="nb-badge" style={{ backgroundColor: TESTIMONIAL_COLORS[i % TESTIMONIAL_COLORS.length], fontSize: "0.7rem" }}>{t.tag}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES GRID */}
      <section style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#B8FF57" }}>Funkcje</div>
            <h2 className="text-4xl font-black">Wszystko czego potrzebuje ADHD mózg</h2>
          </div>
          <div
            ref={featReveal.ref as React.RefObject<HTMLDivElement>}
            className={`reveal grid sm:grid-cols-2 lg:grid-cols-3 gap-4 ${featReveal.visible ? "visible" : ""}`}
          >
            {[
              { icon: Brain, title: "Jeden Krok", desc: "Zero listy. Widzisz TYLKO jedno zadanie naraz.", color: "#FFE500" },
              { icon: Sparkles, title: "AI Dekompozycja", desc: "Groq AI rozbija zadanie na 3-6 kroków w 3 sekundy.", color: "#00D4FF" },
              { icon: Trophy, title: "XP i Poziomy", desc: "Zewnętrzna dopamina gdy brakuje wewnętrznej.", color: "#B8FF57" },
              { icon: Timer, title: "Pomodoro Timer", desc: "10/15/25/50 min z animacją kółka i dźwiękiem.", color: "#FF6B6B" },
              { icon: AlertCircle, title: "Tryb Kryzysowy", desc: "3 pytania → plan awaryjny na 2h od AI.", color: "#FFE500" },
              { icon: Zap, title: "Pamięć AI", desc: "AI pamięta Twoje projekty. Nie tłumaczysz od nowa.", color: "#00D4FF" },
            ].map((f, i) => (
              <div
                key={f.title}
                className="nb-card p-5 flex items-start gap-4"
                style={{
                  transitionDelay: `${i * 60}ms`,
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  cursor: "default",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(-2px,-2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "6px 6px 0px #000"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = ""; (e.currentTarget as HTMLElement).style.boxShadow = ""; }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: f.color, border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
                >
                  <f.icon size={20} strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="font-black mb-1">{f.title}</h3>
                  <p className="text-sm font-medium" style={{ color: "#555" }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="cennik" style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#FF6B6B" }}>Cennik</div>
            <h2 className="text-4xl font-black">Zacznij za darmo. Upgrade kiedy chcesz.</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="nb-card p-8">
              <h3 className="text-2xl font-black mb-1">Free</h3>
              <p className="text-5xl font-black mb-1">0 zł</p>
              <p className="font-medium mb-6" style={{ color: "#555" }}>na zawsze</p>
              <ul className="space-y-3 mb-8">
                {["5 aktywnych zadań", "AI dekompozycja (3× dziennie)", "XP, streaki, poziomy", "Pomodoro timer", "Daily check-in"].map((item) => (
                  <li key={item} className="flex items-center gap-2 font-medium text-sm">
                    <CheckCircle2 size={16} strokeWidth={2.5} style={{ color: "#B8FF57", flexShrink: 0 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="nb-btn nb-btn-ghost w-full justify-center">
                Zacznij za darmo
              </Link>
            </div>
            <ProWaitlistCard />
          </div>
        </div>
      </section>

      {/* INTERACTIVE DEMO */}
      <section id="demo" style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
        <div className="max-w-2xl mx-auto px-6">
          <div className="text-center mb-10">
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#B8FF57" }}>Wypróbuj teraz — bez konta</div>
            <h2 className="text-4xl font-black mb-3">Wpisz zadanie, AI je rozbije</h2>
            <p className="font-medium" style={{ color: "#555" }}>Przekonaj się jak działa dekompozycja ADHD w 3 sekundy.</p>
          </div>

          <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
            <div className="flex gap-3 mb-4">
              <input
                className="nb-input flex-1"
                placeholder="np. Napisać CV na jutro..."
                value={demoInput}
                onChange={(e) => setDemoInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && demoInput.trim() && !demoLoading) {
                    setDemoLoading(true);
                    setDemoResult(null);
                    setDemoError("");
                    fetch("/api/demo/decompose", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ title: demoInput }),
                    })
                      .then((r) => r.json())
                      .then((d) => {
                        setDemoLoading(false);
                        if (d.error) setDemoError(d.error);
                        else setDemoResult(d.steps);
                      })
                      .catch(() => { setDemoLoading(false); setDemoError("Błąd połączenia."); });
                  }
                }}
                maxLength={200}
              />
              <button
                className="nb-btn nb-btn-primary"
                style={{ padding: "12px 20px", flexShrink: 0 }}
                disabled={!demoInput.trim() || demoLoading}
                onClick={() => {
                  if (!demoInput.trim() || demoLoading) return;
                  setDemoLoading(true);
                  setDemoResult(null);
                  setDemoError("");
                  fetch("/api/demo/decompose", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ title: demoInput }),
                  })
                    .then((r) => r.json())
                    .then((d) => {
                      setDemoLoading(false);
                      if (d.error) setDemoError(d.error);
                      else setDemoResult(d.steps);
                    })
                    .catch(() => { setDemoLoading(false); setDemoError("Błąd połączenia."); });
                }}
              >
                {demoLoading ? "⏳" : "✨ Rozbij"}
              </button>
            </div>

            {demoError && (
              <div className="p-3 rounded-lg font-bold text-sm mb-3" style={{ backgroundColor: "#FF6B6B", border: "2px solid #000" }}>
                {demoError}
              </div>
            )}

            {demoResult && (
              <div>
                <p className="text-xs font-black mb-3" style={{ color: "#555", letterSpacing: "0.08em" }}>AI ROZBIŁ NA {demoResult.length} KROKÓW:</p>
                <div className="space-y-2 mb-5">
                  {demoResult.map((step, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "#f8f8f0", border: "2px solid #000" }}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-sm flex-shrink-0" style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}>
                        {i + 1}
                      </div>
                      <span className="font-bold flex-1 text-sm">{step.title}</span>
                      <span className="text-xs font-bold" style={{ color: "#888" }}>~{step.estimatedMinutes} min</span>
                    </div>
                  ))}
                </div>
                <div className="text-center p-4 rounded-xl" style={{ backgroundColor: "#B8FF57", border: "2px solid #000" }}>
                  <p className="font-black mb-2">Chcesz zapisać i śledzić postępy?</p>
                  <a href="/register" className="nb-btn nb-btn-dark inline-flex" style={{ padding: "10px 24px" }}>
                    Załóż darmowe konto →
                  </a>
                </div>
              </div>
            )}

            {!demoResult && !demoLoading && !demoError && (
              <div className="flex flex-wrap gap-2">
                {["Napisać raport do szefa", "Posprzątać mieszkanie", "Nauczyć się do egzaminu", "Zrobić zakupy"].map((ex) => (
                  <button
                    key={ex}
                    onClick={() => setDemoInput(ex)}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg"
                    style={{ backgroundColor: "#f0f0f0", border: "1.5px solid #ccc", cursor: "pointer" }}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ borderTop: "3px solid #000" }} className="py-20 max-w-3xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#00D4FF" }}>FAQ</div>
          <h2 className="text-4xl font-black">Pytania i odpowiedzi</h2>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="nb-card p-6" style={{ cursor: "pointer" }} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-black text-lg leading-tight">{faq.q}</h3>
                <ChevronDown
                  size={20}
                  className="flex-shrink-0 mt-1"
                  style={{ transition: "transform 200ms ease", transform: openFaq === i ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              </div>
              {openFaq === i && (
                <p className="font-medium mt-3" style={{ color: "#444", lineHeight: "1.7" }}>{faq.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section style={{ borderTop: "3px solid #000", backgroundColor: "#000" }} className="py-24">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl lg:text-5xl font-black mb-4" style={{ color: "#FFE500" }}>
            Jeden krok.<br />Zacznij teraz.
          </h2>
          <p className="text-lg font-medium mb-8" style={{ color: "#aaa" }}>
            Bez karty kredytowej. Bez zobowiązań. Bez 50 zadań na liście.
          </p>
          <Link href="/register" className="nb-btn nb-btn-primary text-xl" style={{ padding: "18px 48px" }}>
            Zacznij za darmo <ArrowRight size={22} />
          </Link>
          <p className="mt-4 text-sm font-medium" style={{ color: "#666" }}>
            {userCount && userCount > 5
              ? <>Dołącz do <strong style={{ color: "#FFE500" }}>{userCount.toLocaleString("pl-PL")}+</strong> osób które ogarnęły ADHD chaos 🧠</>
              : <>Dołącz do osób które ogarnęły ADHD chaos 🧠</>}
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-lg"
                style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}
              >
                Q
              </div>
              <span className="font-black text-lg">Questly</span>
            </div>
            <div className="flex items-center gap-6 text-sm font-bold" style={{ color: "#555" }}>
              <Link href="/login">Zaloguj</Link>
              <Link href="/register">Rejestracja</Link>
              <Link href="#faq">FAQ</Link>
              <Link href="#cennik">Cennik</Link>
              <Link href="/co-nowego">Co nowego</Link>
            </div>
          </div>
          <div style={{ borderTop: "2px solid #e0e0e0", color: "#888" }} className="mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm font-medium">
            <p>© 2026 Questly. Zbudowane z 🧠 przez kogoś kto też ma ADHD.</p>
            <p>Stack: Next.js · Prisma · Groq AI · Railway</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
