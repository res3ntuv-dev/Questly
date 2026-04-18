import Link from "next/link";
import { Brain, Zap, Trophy, Timer, AlertCircle, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Jeden Krok",
    desc: "Widzisz TYLKO jedno zadanie naraz. Zero listy, zero paraliżu decyzyjnego.",
    color: "#FFE500",
  },
  {
    icon: Sparkles,
    title: "AI Dekompozycja",
    desc: "Wpisujesz zadanie, AI rozbija je na kroki po 15-25 minut każdy. Jasny koniec każdego kroku.",
    color: "#00D4FF",
  },
  {
    icon: Trophy,
    title: "System Dopaminy",
    desc: "XP, streaki, poziomy, odznaki. Zewnętrzna nagroda gdy brakuje wewnętrznej motywacji.",
    color: "#B8FF57",
  },
  {
    icon: Timer,
    title: "Pomodoro Timer",
    desc: "Wbudowany timer 10/15/25 min. Po skończeniu — animacja, XP i gratulacje.",
    color: "#FF6B6B",
  },
  {
    icon: AlertCircle,
    title: "Tryb Kryzysowy",
    desc: "Wszystko się wali? Jeden przycisk. AI pyta 3 pytania i generuje plan na 2h.",
    color: "#FFE500",
  },
  {
    icon: Zap,
    title: "Kontekst AI",
    desc: "AI pamięta Twoje projekty, terminy i priorytety. Nie tłumaczysz od nowa przy każdym zapytaniu.",
    color: "#00D4FF",
  },
];

const problems = [
  "Długie listy zadań → paraliż decyzyjny",
  "Brak zewnętrznej struktury → prokrastynacja",
  "Zero nagrody za małe kroki → brak motywacji",
  "\"Przypomnij mi jutro\" → jutro też się nie zrobi",
];

export default function Home() {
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
            <Link href="/login" className="nb-btn nb-btn-ghost" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
              Zaloguj
            </Link>
            <Link href="/register" className="nb-btn nb-btn-primary" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
              Zacznij za darmo
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div
              className="nb-badge mb-6 inline-flex"
              style={{ backgroundColor: "#B8FF57" }}
            >
              🧠 Zaprojektowane dla ADHD
            </div>
            <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-6" style={{ letterSpacing: "-0.03em" }}>
              Jeden krok.
              <br />
              <span
                className="px-2"
                style={{ backgroundColor: "#FFE500", border: "3px solid #000", display: "inline-block", transform: "rotate(-1deg)" }}
              >
                Teraz.
              </span>
            </h1>
            <p className="text-xl font-medium mb-8" style={{ color: "#333", lineHeight: "1.7" }}>
              Nie kolejne todo-lista. Narzędzie które rozumie jak działa ADHD
              i walczy z tym <strong>razem z Tobą</strong>.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/register" className="nb-btn nb-btn-primary text-lg" style={{ padding: "14px 32px" }}>
                Zacznij za darmo <ArrowRight size={20} />
              </Link>
              <Link href="#jak-dziala" className="nb-btn nb-btn-ghost text-lg" style={{ padding: "14px 32px" }}>
                Jak to działa?
              </Link>
            </div>
            <p className="mt-4 text-sm font-medium" style={{ color: "#555" }}>Bez karty kredytowej. Free forever.</p>
          </div>

          {/* MOCK karta zadania */}
          <div className="flex justify-center">
            <div className="nb-card p-6 w-full max-w-sm" style={{ backgroundColor: "#fff" }}>
              <div className="flex items-center justify-between mb-4">
                <span className="nb-badge" style={{ backgroundColor: "#FFE500" }}>Zadanie 1 z 4</span>
                <span className="nb-badge" style={{ backgroundColor: "#B8FF57" }}>🔥 5 dni streak</span>
              </div>
              <h3 className="text-xl font-black mb-2">Napisz wstęp do eseju</h3>
              <p className="text-sm font-medium mb-6" style={{ color: "#555" }}>⏱ ok. 20 minut</p>
              <div className="w-full rounded-full mb-6" style={{ height: "12px", backgroundColor: "#f0f0f0", border: "2px solid #000" }}>
                <div className="rounded-full h-full" style={{ width: "25%", backgroundColor: "#00D4FF", border: "1px solid #000" }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button className="nb-btn nb-btn-primary" style={{ padding: "12px" }}>
                  <CheckCircle2 size={18} /> Zrobione!
                </button>
                <button className="nb-btn nb-btn-ghost" style={{ padding: "12px", fontSize: "0.85rem" }}>
                  Za trudne 🔨
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section style={{ borderTop: "3px solid #000", borderBottom: "3px solid #000", backgroundColor: "#FF6B6B" }} className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-black mb-2 text-center">Klasyczne narzędzia nie działają dla ADHD</h2>
          <p className="text-center font-medium mb-10" style={{ color: "#1a1a1a" }}>Todoist, Notion, Trello — zaprojektowane dla neurotypowych</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {problems.map((p, i) => (
              <div key={i} className="nb-card p-4" style={{ backgroundColor: "#FFFEF0" }}>
                <p className="font-bold text-sm">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="jak-dziala" className="py-20 max-w-6xl mx-auto px-6">
        <h2 className="text-4xl font-black text-center mb-2">Co robi Questly?</h2>
        <p className="text-center font-medium mb-12" style={{ color: "#555" }}>6 funkcji zaprojektowanych pod mózg z ADHD</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="nb-card p-6">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ backgroundColor: f.color, border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}
              >
                <f.icon size={24} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-black mb-2">{f.title}</h3>
              <p className="font-medium" style={{ color: "#444", lineHeight: "1.6" }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-4xl font-black text-center mb-12">Cennik</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* FREE */}
            <div className="nb-card p-8">
              <h3 className="text-2xl font-black mb-1">Free</h3>
              <p className="text-4xl font-black mb-6">0 zł<span className="text-lg font-medium">/mies</span></p>
              <ul className="space-y-3 mb-8">
                {["Max 5 aktywnych zadań","Dekompozycja AI (3x dziennie)","XP i streaki","Pomodoro timer"].map(item => (
                  <li key={item} className="flex items-center gap-2 font-medium">
                    <CheckCircle2 size={18} strokeWidth={2.5} style={{ color: "#B8FF57", flexShrink: 0 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="nb-btn nb-btn-ghost w-full justify-center">
                Zacznij za darmo
              </Link>
            </div>
            {/* PRO */}
            <div className="nb-card p-8" style={{ backgroundColor: "#FFE500" }}>
              <div className="nb-badge mb-3" style={{ backgroundColor: "#000", color: "#FFE500" }}>Polecane</div>
              <h3 className="text-2xl font-black mb-1">Pro</h3>
              <p className="text-4xl font-black mb-6">19 zł<span className="text-lg font-medium">/mies</span></p>
              <ul className="space-y-3 mb-8">
                {["Nieograniczone zadania","Pełny kontekst AI (pamięć)","Analiza wzorców produktywności","Tryb Kryzysowy","Priorytet wsparcia"].map(item => (
                  <li key={item} className="flex items-center gap-2 font-bold">
                    <CheckCircle2 size={18} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="nb-btn nb-btn-dark w-full justify-center">
                Zacznij Pro <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ borderTop: "3px solid #000", backgroundColor: "#000" }} className="py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-black mb-4" style={{ color: "#FFE500" }}>Gotowy żeby ogarnąć chaos?</h2>
          <p className="text-lg font-medium mb-8" style={{ color: "#ccc" }}>Dołącz za darmo. Bez karty kredytowej.</p>
          <Link href="/register" className="nb-btn nb-btn-primary text-lg" style={{ padding: "16px 40px" }}>
            Zacznij teraz <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-black"
              style={{ backgroundColor: "#FFE500", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              Q
            </div>
            <span className="font-black">Questly</span>
          </div>
          <p className="text-sm font-medium" style={{ color: "#555" }}>
            Zbudowany przez kogoś kto też ma ADHD 🧠
          </p>
        </div>
      </footer>
    </div>
  );
}
