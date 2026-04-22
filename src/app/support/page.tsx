import { Metadata } from "next";
import { Zap, Coffee, Heart, CheckCircle2, ArrowRight, Gift, Sparkles } from "lucide-react";

const KOFI_URL = process.env.NEXT_PUBLIC_KOFI_URL ?? "https://ko-fi.com/questlypro";

export const metadata: Metadata = {
  title: "Wesprzyj Questly",
  description: "Wesprzyj rozwój Questly i odblokuj więcej funkcji. Od $2/miesiąc — nielimitowane możliwości.",
  openGraph: {
    title: "Wesprzyj Questly",
    description: "Wesprzyj rozwój Questly i odblokuj więcej funkcji. Od $2/miesiąc.",
    images: [{ url: "/icons/og-support.png", width: 1200, height: 630, alt: "Wesprzyj Questly" }],
  },
};

const basicFeatures = [
  "25 aktywnych zadań (zamiast 5)",
  "20 dekompozycji AI dziennie (zamiast 3)",
  "Wszystkie funkcje aplikacji",
  "Priorytetowe wsparcie",
];

const premiumFeatures = [
  "Nielimitowane aktywne zadania",
  "Nielimitowane dekompozycje AI",
  "Wszystkie funkcje aplikacji",
  "Priorytetowe wsparcie",
  "Wpływ na roadmapę produktu",
];

const oneTimeBenefits = [
  "Natychmiastowy dostęp do zwiększonych limitów na 30 dni",
  "Badge 'Supporter' w aplikacji",
  "Wieczna wdzięczność twórcy",
];

export default function SupportPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFCF0" }}>
      {/* Hero */}
      <section className="py-16 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm mb-6"
            style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}
          >
            <Heart size={16} fill="currentColor" />
            Wesprzyj projekt
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
            Pomóż nam pomagać
            <br />
            osobom z ADHD
          </h1>
          <p className="text-lg font-medium mb-6" style={{ color: "#555" }}>
            Questly jest tworzone przez jedną osobę z pasją do ADHD. Twoje wsparcie
            pozwala mi poświęcać więcej czasu na rozwijanie aplikacji.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm font-bold">
            <span className="flex items-center gap-1">
              <CheckCircle2 size={16} /> Brak płatności w aplikacji
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 size={16} /> Anuluj w dowolnym momencie
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 size={16} /> Bezpieczna płatność przez Ko-fi
            </span>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-20 px-6">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
          {/* Basic Tier */}
          <div
            className="rounded-3xl p-8 relative"
            style={{ backgroundColor: "#fff", border: "3px solid #000", boxShadow: "6px 6px 0 #000" }}
          >
            <div
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-bold text-xs mb-4"
              style={{ backgroundColor: "#00D4FF", border: "2px solid #000" }}
            >
              <Coffee size={12} />
              Najlepszy start
            </div>
            <h2 className="text-2xl font-black mb-2">Questly Basic</h2>
            <div className="flex items-baseline gap-1 mb-4">
              <span className="text-4xl font-black">$2</span>
              <span className="font-medium" style={{ color: "#555" }}>/miesiąc</span>
            </div>
            <p className="font-medium mb-6" style={{ color: "#555" }}>
              Dla tych, którzy potrzebują więcej przestrzeni na zadania.
            </p>
            <ul className="space-y-3 mb-8">
              {basicFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-3 font-bold text-sm">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: "#B8FF57", border: "2px solid #000" }}
                  >
                    <CheckCircle2 size={12} />
                  </div>
                  {feature}
                </li>
              ))}
            </ul>
            <a
              href={`${KOFI_URL}/tiers?ref=questly-basic-support`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-4 rounded-xl font-black text-sm transition-transform hover:translate-y-[-2px]"
              style={{ backgroundColor: "#00D4FF", border: "3px solid #000", boxShadow: "4px 4px 0 #000" }}
            >
              Wybierz Basic
              <ArrowRight size={16} />
            </a>
          </div>

          {/* Premium Tier */}
          <div
            className="rounded-3xl p-8 relative"
            style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "6px 6px 0 #000" }}
          >
            <div
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-bold text-xs mb-4"
              style={{ backgroundColor: "#FF5E5B", color: "#fff", border: "2px solid #000" }}
            >
              <Zap size={12} fill="currentColor" />
              Polecane
            </div>
            <h2 className="text-2xl font-black mb-2">Questly Unlimited</h2>
            <div className="flex items-baseline gap-1 mb-4">
              <span className="text-4xl font-black">$5</span>
              <span className="font-medium" style={{ color: "#555" }}>/miesiąc</span>
            </div>
            <p className="font-medium mb-6" style={{ color: "#555" }}>
              Dla power userów — zero limitów, pełna swoboda.
            </p>
            <ul className="space-y-3 mb-8">
              {premiumFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-3 font-bold text-sm">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: "#fff", border: "2px solid #000" }}
                  >
                    <Zap size={12} fill="currentColor" style={{ color: "#FF5E5B" }} />
                  </div>
                  {feature}
                </li>
              ))}
            </ul>
            <a
              href={`${KOFI_URL}/tiers?ref=questly-premium-support`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-4 rounded-xl font-black text-sm transition-transform hover:translate-y-[-2px]"
              style={{ backgroundColor: "#000", color: "#fff", border: "3px solid #000", boxShadow: "4px 4px 0 #666" }}
            >
              Wybierz Unlimited
              <Sparkles size={16} />
            </a>
          </div>
        </div>

        {/* One-time Support */}
        <div className="max-w-4xl mx-auto mt-6">
          <div
            className="rounded-3xl p-8 text-center"
            style={{ backgroundColor: "#FFF0D6", border: "3px solid #000", boxShadow: "6px 6px 0 #000" }}
          >
            <Gift size={32} className="mx-auto mb-4" style={{ color: "#FF8C42" }} />
            <h3 className="text-xl font-black mb-2">Wsparcie jednorazowe</h3>
            <p className="font-medium mb-6 max-w-md mx-auto" style={{ color: "#555" }}>
              Nie chcesz subskrypcji? Możesz wesprzeć projekt jednorazową kwotą.
              Otrzymasz 30 dni zwiększonych limitów jako podziękowanie.
            </p>
            <ul className="flex flex-wrap justify-center gap-4 mb-6 text-sm font-bold">
              {oneTimeBenefits.map((benefit) => (
                <span key={benefit} className="flex items-center gap-1">
                  <Heart size={14} fill="currentColor" style={{ color: "#FF5E5B" }} />
                  {benefit}
                </span>
              ))}
            </ul>
            <a
              href={`${KOFI_URL}?ref=questly-onetime-support`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-transform hover:translate-y-[-2px]"
              style={{ backgroundColor: "#FF8C42", border: "3px solid #000", boxShadow: "4px 4px 0 #000" }}
            >
              <Heart size={16} fill="currentColor" />
              Wesprzyj jednorazowo
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-6" style={{ backgroundColor: "#fff", borderTop: "3px solid #000" }}>
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-black text-center mb-10">Częste pytania</h2>
          <div className="space-y-4">
            {[
              {
                q: "Jak aktywuje się moje wsparcie?",
                a: "Automatycznie! Upewnij się, że email na Ko-fi jest taki sam jak w Questly. Po płatności limity zaktualizują się natychmiast.",
              },
              {
                q: "Czy mogę anulować w każdej chwili?",
                a: "Tak, subskrypcję zarządzasz bezpośrednio na Ko-fi. Po anulowaniu zachowasz dostęp do końca okresu zapłaconego.",
              },
              {
                q: "Co się stanie, gdy przekroczę limit darmowy?",
                a: "Widzisz przypomnienie o wsparciu z możliwością szybkiego dołączenia. Twoje stare zadania zostają — nie możesz tylko dodawać nowych.",
              },
              {
                q: "Czy moje wsparcie naprawdę pomaga?",
                a: "Każdy dolar pozwala mi poświęcać więcej czasu na Questly zamiast na freelancing. To bezpośredni wpływ na rozwój aplikacji.",
              },
            ].map((item) => (
              <div key={item.q} className="p-6 rounded-2xl" style={{ backgroundColor: "#f8f8f0", border: "2px solid #000" }}>
                <h3 className="font-black mb-2">{item.q}</h3>
                <p className="font-medium text-sm" style={{ color: "#555" }}>{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer note */}
      <section className="py-8 px-6 text-center">
        <p className="text-sm font-medium" style={{ color: "#888" }}>
          Masz pytania? Napisz na jakub@questly.app
        </p>
      </section>
    </div>
  );
}
