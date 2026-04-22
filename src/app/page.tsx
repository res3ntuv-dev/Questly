"use client";

import Link from "next/link";
import { Brain, Zap, Trophy, Timer, AlertCircle, CheckCircle2, ArrowRight, Sparkles, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useLanguage } from "@/lib/language-context";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

const TESTIMONIAL_COLORS = ["#FFE500", "#B8FF57", "#00D4FF", "#FF6B6B", "#FFE500", "#B8FF57"];

type Review = {
  id: string;
  name: string;
  age: string | null;
  tag: string | null;
  text: string;
  stars: number;
};

const FALLBACK_REVIEWS_PL: Review[] = [
  { id: "demo-1", name: "Kasia", age: "22", tag: "studentka ADHD", text: "W końcu mogę zacząć zadania bez paraliżu. Questly rozbija wszystko na tak małe kroki, że nie czuję lęku.", stars: 5 },
  { id: "demo-2", name: "Michał", age: "28", tag: "programista", text: "Tryb Kryzysowy uratował mi życie wiele razy. Gdy wszystko się wali, w 30 sekund mam plan działania.", stars: 5 },
  { id: "demo-3", name: "Ania", age: "19", tag: "liceum", text: "Gamifikacja naprawdę działa! Streak motywuje mnie bardziej niż cokolwiek innego. Nie chcę przerwać passy.", stars: 5 },
];

const FALLBACK_REVIEWS_EN: Review[] = [
  { id: "demo-1", name: "Kate", age: "22", tag: "ADHD student", text: "I can finally start tasks without paralysis. Questly breaks everything into such small steps that I don't feel anxiety.", stars: 5 },
  { id: "demo-2", name: "Michael", age: "28", tag: "developer", text: "Crisis Mode saved my life many times. When everything falls apart, I have an action plan in 30 seconds.", stars: 5 },
  { id: "demo-3", name: "Anna", age: "19", tag: "high school", text: "Gamification really works! Streak motivates me more than anything else. I don't want to break the chain.", stars: 5 },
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

const DEMO_STEPS = [
  { step: 1, total: 4, title: "Napisz wstęp do eseju", time: "~20 min", xp: 30, progress: 25 },
  { step: 2, total: 4, title: "Zbierz 3 główne argumenty", time: "~15 min", xp: 25, progress: 50 },
  { step: 3, total: 4, title: "Napisz każdy akapit", time: "~25 min", xp: 40, progress: 75 },
  { step: 4, total: 4, title: "Przeczytaj i popraw", time: "~10 min", xp: 20, progress: 100 },
];

export default function Home() {
  const { status } = useSession();
  const { t, lang } = useLanguage();
  const getText = (key: string): string => t(key) as string;

  const FALLBACK_REVIEWS = lang === "pl" ? FALLBACK_REVIEWS_PL : FALLBACK_REVIEWS_EN;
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

  // Fallback arrays for static rendering when translations aren't ready
  const stepsFallback = lang === "pl" ? [
    { n: "1", title: "Wpisujesz zadanie", desc: "Dowolne — esej, projekt, e-mail. Nie musisz wiedzieć jak to zrobić.", color: "#FFE500" },
    { n: "2", title: "AI rozbija na kroki", desc: "W 3 sekundy dostajesz 3-6 małych kroków po 10-25 minut każdy.", color: "#00D4FF" },
    { n: "3", title: "Robisz JEDEN krok", desc: "Widzisz tylko jeden. Reszta znika. Klikasz Zrobione i dostajesz XP.", color: "#B8FF57" },
    { n: "4", title: "Budujesz streak", desc: "Każdy dzień z zadaniem to +1 do passy. Poziomy, odznaki, confetti.", color: "#FF6B6B" },
  ] : [
    { n: "1", title: "You enter a task", desc: "Any — essay, project, email. You don't need to know how to do it.", color: "#FFE500" },
    { n: "2", title: "AI breaks it down", desc: "In 3 seconds you get 3-6 small steps, 10-25 minutes each.", color: "#00D4FF" },
    { n: "3", title: "Do ONE step", desc: "You see only one. The rest disappears. Click Done and get XP.", color: "#B8FF57" },
    { n: "4", title: "Build your streak", desc: "Each day with a task is +1 to your streak. Levels, badges, confetti.", color: "#FF6B6B" },
  ];

  const comparisonWithoutFallback = lang === "pl" ? [
    "Otwierasz Todoist → widzisz 47 zadań → zamykasz",
    "Spędzasz 2h organizując zamiast robić",
    "\"Zrobię jutro\" od 3 tygodni",
    "Sesja + projekt + email + telefon naraz",
    "Zero nagrody za małe kroki → brak motywacji",
  ] : [
    "Open Todoist → see 47 tasks → close it",
    "Spend 2h organizing instead of doing",
    "\"I'll do it tomorrow\" for 3 weeks",
    "Session + project + email + phone at once",
    "Zero reward for small steps → no motivation",
  ];

  const comparisonWithFallback = lang === "pl" ? [
    "Widzisz JEDEN krok. Robisz go. Koniec.",
    "AI rozbija zadanie w 3 sekundy",
    "Tryb Kryzysowy gdy freeze — plan gotowy",
    "Pomodoro timer z XP za fokus",
    "Streak, poziomy, confetti — dopamina działa",
  ] : [
    "You see ONE step. Do it. Done.",
    "AI breaks down tasks in 3 seconds",
    "Crisis Mode when frozen — plan ready",
    "Pomodoro timer with XP for focus",
    "Streak, levels, confetti — dopamine works",
  ];

  const pricingFreeFallback = lang === "pl" ?
    ["5 aktywnych zadań", "AI dekompozycja (3× dziennie)", "XP, streaki, poziomy", "Pomodoro timer", "Daily check-in"] :
    ["5 active tasks", "AI decomposition (3× daily)", "XP, streaks, levels", "Pomodoro timer", "Daily check-in"];

  const pricingBasicFallback = lang === "pl" ?
    ["25 aktywnych zadań", "AI dekompozycja (20× dziennie)", "Wszystko z Free", "Anuluj kiedy chcesz"] :
    ["25 active tasks", "AI decomposition (20× daily)", "Everything from Free", "Cancel anytime"];

  const pricingPremiumFallback = lang === "pl" ?
    ["Nielimitowane zadania", "Nielimitowane AI", "Wszystko z Free", "Anuluj kiedy chcesz"] :
    ["Unlimited tasks", "Unlimited AI", "Everything from Free", "Cancel anytime"];

  const demoExamplesFallback = lang === "pl" ?
    ["Napisać raport do szefa", "Posprzątać mieszkanie", "Nauczyć się do egzaminu", "Zrobić zakupy"] :
    ["Write report for boss", "Clean apartment", "Study for exam", "Do shopping"];

  const featuresFallback = lang === "pl" ? [
    { icon: "Brain", title: "Jeden Krok", desc: "Zero listy. Widzisz TYLKO jedno zadanie naraz.", color: "#FFE500" },
    { icon: "Sparkles", title: "AI Dekompozycja", desc: "Groq AI rozbija zadanie na 3-6 kroków w 3 sekundy.", color: "#00D4FF" },
    { icon: "Trophy", title: "XP i Poziomy", desc: "Zewnętrzna dopamina gdy brakuje wewnętrznej.", color: "#B8FF57" },
    { icon: "Timer", title: "Pomodoro Timer", desc: "10/15/25/50 min z animacją kółka i dźwiękiem.", color: "#FF6B6B" },
    { icon: "AlertCircle", title: "Tryb Kryzysowy", desc: "3 pytania → plan awaryjny na 2h od AI.", color: "#FFE500" },
    { icon: "Zap", title: "Pamięć AI", desc: "AI pamięta Twoje projekty. Nie tłumaczysz od nowa.", color: "#00D4FF" },
  ] : [
    { icon: "Brain", title: "One Step", desc: "Zero lists. You see ONLY one task at a time.", color: "#FFE500" },
    { icon: "Sparkles", title: "AI Decomposition", desc: "Groq AI breaks tasks into 3-6 steps in 3 seconds.", color: "#00D4FF" },
    { icon: "Trophy", title: "XP & Levels", desc: "External dopamine when internal is missing.", color: "#B8FF57" },
    { icon: "Timer", title: "Pomodoro Timer", desc: "10/15/25/50 min with circle animation and sound.", color: "#FF6B6B" },
    { icon: "AlertCircle", title: "Crisis Mode", desc: "3 questions → AI emergency plan for 2h.", color: "#FFE500" },
    { icon: "Zap", title: "AI Memory", desc: "AI remembers your projects. No need to explain again.", color: "#00D4FF" },
  ];

  const faqsFallback = (t("faq.items") as unknown as Array<{ q: string; a: string }>) || [];

  const steps = (t("howItWorks.steps") as unknown as Array<{ n: string; title: string; desc: string; color: string }>) || stepsFallback;
  const faqs = faqsFallback.length > 0 ? faqsFallback : [];
  const features = (t("features.items") as unknown as Array<{ icon: string; title: string; desc: string; color: string }>) || featuresFallback;
  const comparisonWithout = (t("comparison.without.items") as unknown as string[]) || comparisonWithoutFallback;
  const comparisonWith = (t("comparison.with.items") as unknown as string[]) || comparisonWithFallback;
  const pricingFreeFeatures = (t("pricing.free.features") as unknown as string[]) || pricingFreeFallback;
  const pricingBasicFeatures = (t("pricing.basic.features") as unknown as string[]) || pricingBasicFallback;
  const pricingPremiumFeatures = (t("pricing.premium.features") as unknown as string[]) || pricingPremiumFallback;
  const demoExamples = (t("interactiveDemo.examples") as unknown as string[]) || demoExamplesFallback;

  const iconMap: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
    Brain, Zap, Trophy, Timer, AlertCircle, Sparkles
  };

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
            <Link href="#faq" className="hidden sm:block font-bold text-sm" style={{ color: "#555" }}>{getText("nav.faq")}</Link>
            <Link href="#cennik" className="hidden sm:block font-bold text-sm" style={{ color: "#555" }}>{getText("nav.pricing")}</Link>
            <LanguageSwitcher variant="nav" />
            {status === "authenticated" ? (
              <Link href="/app" className="nb-btn nb-btn-primary" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
                {getText("nav.toApp")}
              </Link>
            ) : (
              <>
                <Link href="/login" className="nb-btn nb-btn-ghost" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
                  {getText("nav.login")}
                </Link>
                <Link href="/register" className="nb-btn nb-btn-primary" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
                  {getText("nav.startFree")}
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
              {getText("hero.badge")}
            </div>
            <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-6" style={{ letterSpacing: "-0.03em" }}>
              {getText("hero.title1")}
              <br />
              <span
                className="px-2"
                style={{ backgroundColor: "#FFE500", border: "3px solid #000", display: "inline-block", transform: "rotate(-1.5deg)" }}
              >
                {getText("hero.title2")}
              </span>
            </h1>
            <p className="text-xl font-medium mb-8" style={{ color: "#333", lineHeight: "1.7" }}>
              {getText("hero.subtitle").replace("**", "").replace("**", "")}
            </p>
            <div className="flex flex-wrap gap-4 mb-4">
              <Link href="/register" className="nb-btn nb-btn-primary text-lg" style={{ padding: "14px 32px" }}>
                {getText("hero.ctaPrimary")} <ArrowRight size={20} />
              </Link>
              <Link href="#jak-dziala" className="nb-btn nb-btn-ghost text-lg" style={{ padding: "14px 32px" }}>
                {getText("hero.ctaSecondary")}
              </Link>
            </div>
            <p className="text-sm font-medium" style={{ color: "#555" }}>{getText("hero.noCreditCard")}</p>

            {/* Floating stats */}
            <div className="flex flex-wrap gap-3 mt-8">
              {[
                { label: getText("hero.badgeXp"), bg: "#FFE500" },
                { label: getText("hero.badgeAi"), bg: "#B8FF57" },
                { label: getText("hero.badgeStreak"), bg: "#00D4FF" },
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
                    {getText("demoMockup.step")} {current.step} {lang === "pl" ? "z" : "of"} {current.total}
                  </span>
                  <span className="nb-badge" style={{ backgroundColor: "#B8FF57", fontSize: "0.75rem" }}>
                    +{current.xp} {getText("demoMockup.xp")}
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
                    <CheckCircle2 size={16} /> {getText("demoMockup.done")}
                  </button>
                  <button className="nb-btn nb-btn-ghost" style={{ padding: "10px", fontSize: "0.82rem" }}>
                    {getText("demoMockup.tooHard")}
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
                  {getText("demoMockup.xpEarned").replace("{xp}", current.xp.toString())}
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
          <span>{getText("socialBar.designedForAdhd")}</span>
          <span style={{ color: "#555" }}>|</span>
          <span>{getText("socialBar.aiDecomposition")}</span>
          <span style={{ color: "#555" }}>|</span>
          <span>{getText("socialBar.freeForever")}</span>
          <span style={{ color: "#555" }}>|</span>
          <span>{getText("socialBar.pwa")}</span>
          {activeToday && activeToday > 2 && (
            <>
              <span style={{ color: "#555" }}>|</span>
              <span>{getText("socialBar.activeToday").replace("{count}", activeToday.toString())}</span>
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
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#00D4FF" }}>{getText("howItWorks.badge")}</div>
            <h2 className="text-4xl font-black">{getText("howItWorks.title")}</h2>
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
              <h3 className="text-2xl font-black mb-6">{getText("comparison.without.title")}</h3>
              {comparisonWithout.map((item) => (
                <div key={item} className="flex items-start gap-2 mb-3">
                  <span className="font-black mt-0.5 flex-shrink-0">×</span>
                  <p className="font-medium text-sm">{item}</p>
                </div>
              ))}
            </div>
            {/* Solution */}
            <div className="nb-card p-8" style={{ backgroundColor: "#B8FF57" }}>
              <h3 className="text-2xl font-black mb-6">{getText("comparison.with.title")}</h3>
              {comparisonWith.map((item) => (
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
            {reviewsLoaded && reviews.length > 0 ? getText("testimonials.badgeReal") : getText("testimonials.badgeDemo")}
          </div>
          <h2 className="text-4xl font-black">
            {reviewsLoaded && reviews.length > 0 ? getText("testimonials.titleReal") : getText("testimonials.titleDemo")}
          </h2>
          <p className="font-medium mt-2" style={{ color: "#555" }}>
            {reviewsLoaded && reviews.length > 0 ? getText("testimonials.subtitleReal") : getText("testimonials.subtitleDemo")}
          </p>
          {(!reviewsLoaded || reviews.length === 0) && (
            <p className="text-xs font-medium mt-2" style={{ color: "#888" }}>
              {getText("testimonials.note")}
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
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#B8FF57" }}>{getText("features.badge")}</div>
            <h2 className="text-4xl font-black">{getText("features.title")}</h2>
          </div>
          <div
            ref={featReveal.ref as React.RefObject<HTMLDivElement>}
            className={`reveal grid sm:grid-cols-2 lg:grid-cols-3 gap-4 ${featReveal.visible ? "visible" : ""}`}
          >
            {features.map((f, i) => {
              const Icon = iconMap[f.icon];
              return (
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
                    {Icon && <Icon size={20} strokeWidth={2.5} />}
                  </div>
                  <div>
                    <h3 className="font-black mb-1">{f.title}</h3>
                    <p className="text-sm font-medium" style={{ color: "#555" }}>{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="cennik" style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#FF6B6B" }}>{getText("pricing.badge")}</div>
            <h2 className="text-4xl font-black">{getText("pricing.title")}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Free Tier */}
            <div className="nb-card p-8">
              <h3 className="text-2xl font-black mb-1">{getText("pricing.free.name")}</h3>
              <p className="text-5xl font-black mb-1">{getText("pricing.free.price")}</p>
              <p className="font-medium mb-6" style={{ color: "#555" }}>{getText("pricing.free.period")}</p>
              <ul className="space-y-3 mb-8">
                {pricingFreeFeatures.map((item) => (
                  <li key={item} className="flex items-center gap-2 font-medium text-sm">
                    <CheckCircle2 size={16} strokeWidth={2.5} style={{ color: "#B8FF57", flexShrink: 0 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="nb-btn nb-btn-ghost w-full justify-center">
                {getText("pricing.free.cta")}
              </Link>
            </div>

            {/* Basic Membership $2 */}
            <div className="nb-card p-8 relative" style={{ backgroundColor: "#00D4FF" }}>
              <div className="nb-badge mb-3" style={{ backgroundColor: "#000", color: "#00D4FF" }}>{getText("pricing.basic.badge")}</div>
              <h3 className="text-2xl font-black mb-1">{getText("pricing.basic.name")}</h3>
              <p className="text-5xl font-black mb-1">{getText("pricing.basic.price")}</p>
              <p className="font-medium mb-4" style={{ color: "#333" }}>{getText("pricing.basic.period")}</p>
              <ul className="space-y-3 mb-6">
                {pricingBasicFeatures.map((item) => (
                  <li key={item} className="flex items-center gap-2 font-bold text-sm">
                    <CheckCircle2 size={16} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <a
                href={`${process.env.NEXT_PUBLIC_KOFI_URL ?? "https://ko-fi.com"}/membership?ref=questly-basic-landing`}
                target="_blank"
                rel="noopener noreferrer"
                className="nb-btn nb-btn-dark w-full justify-center"
              >
                {getText("pricing.basic.cta")}
              </a>
            </div>

            {/* Premium Membership $5 */}
            <div className="nb-card p-8 relative" style={{ backgroundColor: "#FFE500" }}>
              <div className="nb-badge mb-3" style={{ backgroundColor: "#FF5E5B", color: "#fff" }}>{getText("pricing.premium.badge")}</div>
              <h3 className="text-2xl font-black mb-1">{getText("pricing.premium.name")}</h3>
              <p className="text-5xl font-black mb-1">{getText("pricing.premium.price")}</p>
              <p className="font-medium mb-4" style={{ color: "#333" }}>{getText("pricing.premium.period")}</p>
              <ul className="space-y-3 mb-6">
                {pricingPremiumFeatures.map((item) => (
                  <li key={item} className="flex items-center gap-2 font-bold text-sm">
                    <CheckCircle2 size={16} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <a
                href={`${process.env.NEXT_PUBLIC_KOFI_URL ?? "https://ko-fi.com"}/membership?ref=questly-premium-landing`}
                target="_blank"
                rel="noopener noreferrer"
                className="nb-btn nb-btn-dark w-full justify-center"
              >
                {getText("pricing.premium.cta")}
              </a>
            </div>
          </div>

          {/* One-time donation note */}
          <div className="mt-8 text-center">
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {getText("pricing.donation.text")}{" "}
              <a
                href={`${process.env.NEXT_PUBLIC_KOFI_URL ?? "https://ko-fi.com"}?ref=questly-onetime-landing`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline"
                style={{ color: "#FF5E5B" }}
              >
                {getText("pricing.donation.link")}
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* INTERACTIVE DEMO */}
      <section id="demo" style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
        <div className="max-w-2xl mx-auto px-6">
          <div className="text-center mb-10">
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#B8FF57" }}>{getText("interactiveDemo.badge")}</div>
            <h2 className="text-4xl font-black mb-3">{getText("interactiveDemo.title")}</h2>
            <p className="font-medium" style={{ color: "#555" }}>{getText("interactiveDemo.subtitle")}</p>
          </div>

          <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
            <div className="flex gap-3 mb-4">
              <input
                className="nb-input flex-1"
                placeholder={getText("interactiveDemo.placeholder")}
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
                      .catch(() => { setDemoLoading(false); setDemoError(getText("interactiveDemo.error")); });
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
                    .catch(() => { setDemoLoading(false); setDemoError(getText("interactiveDemo.error")); });
                }}
              >
                {demoLoading ? getText("interactiveDemo.buttonLoading") : getText("interactiveDemo.button")}
              </button>
            </div>

            {demoError && (
              <div className="p-3 rounded-lg font-bold text-sm mb-3" style={{ backgroundColor: "#FF6B6B", border: "2px solid #000" }}>
                {demoError}
              </div>
            )}

            {demoResult && (
              <div>
                <p className="text-xs font-black mb-3" style={{ color: "#555", letterSpacing: "0.08em" }}>{getText("interactiveDemo.resultTitle").replace("{count}", demoResult.length.toString())}</p>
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
                  <p className="font-black mb-2">{getText("interactiveDemo.ctaTitle")}</p>
                  <a href="/register" className="nb-btn nb-btn-dark inline-flex" style={{ padding: "10px 24px" }}>
                    {getText("interactiveDemo.ctaButton")}
                  </a>
                </div>
              </div>
            )}

            {!demoResult && !demoLoading && !demoError && (
              <div className="flex flex-wrap gap-2">
                {demoExamples.map((ex) => (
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
          <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#00D4FF" }}>{getText("faq.badge")}</div>
          <h2 className="text-4xl font-black">{getText("faq.title")}</h2>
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
            {getText("ctaFinal.title")}
          </h2>
          <p className="text-lg font-medium mb-8" style={{ color: "#aaa" }}>
            {getText("ctaFinal.subtitle")}
          </p>
          <Link href="/register" className="nb-btn nb-btn-primary text-xl" style={{ padding: "18px 48px" }}>
            {getText("ctaFinal.button")} <ArrowRight size={22} />
          </Link>
          <p className="mt-4 text-sm font-medium" style={{ color: "#666" }}>
            {userCount && userCount > 5
              ? <>{getText("ctaFinal.socialProof").replace("{count}", userCount.toLocaleString(lang === "pl" ? "pl-PL" : "en-US"))}</>
              : <>{getText("ctaFinal.socialProofShort")}</>}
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
              <Link href="/login">{getText("footer.login")}</Link>
              <Link href="/register">{getText("footer.register")}</Link>
              <Link href="#faq">{getText("footer.faq")}</Link>
              <Link href="#cennik">{getText("footer.pricing")}</Link>
              <Link href="/co-nowego">{getText("footer.changelog")}</Link>
            </div>
          </div>
          <div style={{ borderTop: "2px solid #e0e0e0", color: "#888" }} className="mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm font-medium">
            <p>{getText("footer.copyright")}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
