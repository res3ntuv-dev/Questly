import Link from "next/link";
import { Brain, Zap, Trophy, Timer, AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import { QuestlyLogo } from "@/components/QuestlyLogo";
import { translations } from "@/lib/translations";
import { LandingNav } from "@/components/landing/LandingNav";
import { AnimatedHeroMock } from "@/components/landing/AnimatedHeroMock";
import { SocialProofBar } from "@/components/landing/SocialProofBar";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { InteractiveDemo } from "@/components/landing/InteractiveDemo";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { CtaFinalSection } from "@/components/landing/CtaFinalSection";
import { ScrollRevealInit } from "@/components/landing/ScrollRevealInit";

const KOFI_URL = process.env.NEXT_PUBLIC_KOFI_URL ?? "https://ko-fi.com";

// Static PL data baked in at build time — no client JS needed for this content
const t = translations.pl;

const iconMap: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  Brain, Zap, Trophy, Timer, AlertCircle, Sparkles,
};

export default function Home() {
  const steps = t.howItWorks.steps;
  const features = t.features.items;
  const comparisonWithout = t.comparison.without.items;
  const comparisonWith = t.comparison.with.items;
  const pricingFreeFeatures = t.pricing.free.features;
  const pricingBasicFeatures = t.pricing.basic.features;
  const pricingPremiumFeatures = t.pricing.premium.features;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <ScrollRevealInit />
      {/* NAV — client island (needs useSession + useLanguage) */}
      <LandingNav />

      {/* HERO */}
      <div className="reveal">
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-16 overflow-hidden">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* LEFT — static SSR content */}
          <div>
            <div className="nb-badge mb-6 inline-flex" style={{ backgroundColor: "#B8FF57" }}>
              {t.hero.badge}
            </div>
            <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-6" style={{ letterSpacing: "-0.03em" }}>
              {t.hero.title1}
              <br />
              <span
                className="px-2"
                style={{ backgroundColor: "#FFE500", border: "3px solid #000", display: "inline-block", transform: "rotate(-1.5deg)" }}
              >
                {t.hero.title2}
              </span>
            </h1>
            <p className="text-xl font-medium mb-8" style={{ color: "#333", lineHeight: "1.7" }}>
              {t.hero.subtitle.split("**").map((part, i) =>
                i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>
              )}
            </p>
            <div className="flex flex-wrap gap-4 mb-4">
              <Link href="/register" className="nb-btn nb-btn-primary text-lg" style={{ padding: "14px 32px" }}>
                {t.hero.ctaPrimary}
              </Link>
              <Link href="#jak-dziala" className="nb-btn nb-btn-ghost text-lg" style={{ padding: "14px 32px" }}>
                {t.hero.ctaSecondary}
              </Link>
            </div>
            <p className="text-sm font-medium" style={{ color: "#555" }}>{t.hero.noCreditCard}</p>
            <div className="flex flex-wrap gap-3 mt-8">
              {[
                { label: t.hero.badgeXp, bg: "#FFE500" },
                { label: t.hero.badgeAi, bg: "#B8FF57" },
                { label: t.hero.badgeStreak, bg: "#00D4FF" },
              ].map((s) => (
                <div key={s.label} className="nb-badge" style={{ backgroundColor: s.bg, fontSize: "0.8rem" }}>
                  {s.label}
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT — animated mockup (client island) */}
          <AnimatedHeroMock />
        </div>
      </section>
      </div>

      {/* SOCIAL PROOF BAR — client island (fetches activeToday) */}
      <SocialProofBar />

      {/* HOW IT WORKS — static SSR */}
      <div className="reveal">
      <section id="jak-dziala" className="py-20 max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#00D4FF" }}>{t.howItWorks.badge}</div>
          <h2 className="text-4xl font-black">{t.howItWorks.title}</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s) => (
            <div key={s.n} className="nb-card p-6 text-center">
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
      </section>
      </div>

      {/* PROBLEM vs SOLUTION — static SSR */}
      <div className="reveal">
      <section style={{ borderTop: "3px solid #000", borderBottom: "3px solid #000" }} className="py-16 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-0 md:gap-8">
            <div className="nb-card p-8 mb-6 md:mb-0" style={{ backgroundColor: "#FF6B6B" }}>
              <h3 className="text-2xl font-black mb-6">{t.comparison.without.title}</h3>
              {comparisonWithout.map((item) => (
                <div key={item} className="flex items-start gap-2 mb-3">
                  <span className="font-black mt-0.5 flex-shrink-0">×</span>
                  <p className="font-medium text-sm">{item}</p>
                </div>
              ))}
            </div>
            <div className="nb-card p-8" style={{ backgroundColor: "#B8FF57" }}>
              <h3 className="text-2xl font-black mb-6">{t.comparison.with.title}</h3>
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
      </div>

      {/* TESTIMONIALS — client island (fetches reviews) */}
      <div className="reveal">
      <TestimonialsSection />
      <div className="text-center mt-4 mb-8">
        <Link href="/submit-review" className="text-sm font-bold" style={{ color: "#555" }}>
          {t.footer.leaveReview} →
        </Link>
      </div>
      </div>

      {/* PERSONAS — static SSR */}
      <div className="reveal">
      <section style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#FFE500" }}>{t.personas.badge}</div>
            <h2 className="text-4xl font-black">{t.personas.title}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.personas.items.map((p) => (
              <div key={p.label} className="nb-card p-6 text-center">
                <div className="text-4xl mb-3">{p.emoji}</div>
                <h3 className="text-lg font-black mb-2">{p.label}</h3>
                <p className="text-sm font-medium" style={{ color: "#555", lineHeight: "1.6" }}>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      </div>

      {/* FEATURES GRID — static SSR */}
      <div className="reveal">
      <section style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#B8FF57" }}>{t.features.badge}</div>
            <h2 className="text-4xl font-black">{t.features.title}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => {
              const Icon = iconMap[f.icon];
              return (
                <div key={f.title} className="nb-card p-5 flex items-start gap-4">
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
      </div>

      {/* PRICING — static SSR */}
      <div className="reveal">
      <section id="cennik" style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#FF6B6B" }}>{t.pricing.badge}</div>
            <h2 className="text-4xl font-black">{t.pricing.title}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="nb-card p-8">
              <h3 className="text-2xl font-black mb-1">{t.pricing.free.name}</h3>
              <p className="text-5xl font-black mb-1">{t.pricing.free.price}</p>
              <p className="font-medium mb-6" style={{ color: "#555" }}>{t.pricing.free.period}</p>
              <ul className="space-y-3 mb-8">
                {pricingFreeFeatures.map((item) => (
                  <li key={item} className="flex items-center gap-2 font-medium text-sm">
                    <CheckCircle2 size={16} strokeWidth={2.5} style={{ color: "#B8FF57", flexShrink: 0 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="nb-btn nb-btn-ghost w-full justify-center">
                {t.pricing.free.cta}
              </Link>
            </div>

            <div className="nb-card p-8 relative" style={{ backgroundColor: "#00D4FF" }}>
              <div className="nb-badge mb-3" style={{ backgroundColor: "#000", color: "#00D4FF" }}>{t.pricing.basic.badge}</div>
              <h3 className="text-2xl font-black mb-1">{t.pricing.basic.name}</h3>
              <p className="text-5xl font-black mb-1">{t.pricing.basic.price}</p>
              <p className="font-medium mb-4" style={{ color: "#333" }}>{t.pricing.basic.period}</p>
              <ul className="space-y-3 mb-6">
                {pricingBasicFeatures.map((item) => (
                  <li key={item} className="flex items-center gap-2 font-bold text-sm">
                    <CheckCircle2 size={16} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <a
                href={`${KOFI_URL}/tiers?ref=questly-basic-landing`}
                target="_blank"
                rel="noopener noreferrer"
                className="nb-btn nb-btn-dark w-full justify-center"
              >
                {t.pricing.basic.cta}
              </a>
            </div>

            <div className="nb-card p-8 relative" style={{ backgroundColor: "#FFE500" }}>
              <div className="nb-badge mb-3" style={{ backgroundColor: "#FF5E5B", color: "#fff" }}>{t.pricing.premium.badge}</div>
              <h3 className="text-2xl font-black mb-1">{t.pricing.premium.name}</h3>
              <p className="text-5xl font-black mb-1">{t.pricing.premium.price}</p>
              <p className="font-medium mb-4" style={{ color: "#333" }}>{t.pricing.premium.period}</p>
              <ul className="space-y-3 mb-6">
                {pricingPremiumFeatures.map((item) => (
                  <li key={item} className="flex items-center gap-2 font-bold text-sm">
                    <CheckCircle2 size={16} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                    {item}
                  </li>
                ))}
              </ul>
              <a
                href={`${KOFI_URL}/tiers?ref=questly-premium-landing`}
                target="_blank"
                rel="noopener noreferrer"
                className="nb-btn nb-btn-dark w-full justify-center"
              >
                {t.pricing.premium.cta}
              </a>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="font-medium text-sm" style={{ color: "#555" }}>
              {t.pricing.donation.text}{" "}
              <a
                href={`${KOFI_URL}?ref=questly-onetime-landing`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline"
                style={{ color: "#FF5E5B" }}
              >
                {t.pricing.donation.link}
              </a>
            </p>
          </div>

          {/* Comparison table */}
          <div className="mt-12">
            <h3 className="text-xl font-black text-center mb-6">{t.pricing.comparisonTitle}</h3>
            <div className="nb-card overflow-hidden" style={{ backgroundColor: "#fff" }}>
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "3px solid #000" }}>
                    <th className="text-left font-black p-3" style={{ width: "40%" }}></th>
                    <th className="font-black p-3 text-center">Free</th>
                    <th className="font-black p-3 text-center" style={{ backgroundColor: "#00D4FF" }}>Basic</th>
                    <th className="font-black p-3 text-center" style={{ backgroundColor: "#FFE500" }}>Unlimited</th>
                  </tr>
                </thead>
                <tbody>
                  {t.pricing.comparisonRows.map((row, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #e0e0e0" }}>
                      <td className="p-3 font-bold" style={{ color: "#333" }}>{row.feature}</td>
                      <td className="p-3 text-center font-bold">{row.free}</td>
                      <td className="p-3 text-center font-bold">{row.basic}</td>
                      <td className="p-3 text-center font-bold">{row.premium}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      </div>

      {/* INTERACTIVE DEMO — client island (fetches /api/demo/decompose) */}
      <InteractiveDemo />

      {/* FAQ — client island (useState for accordion) */}
      <FaqAccordion />

      {/* CTA FINAL — client island (fetches userCount) */}
      <CtaFinalSection />

      {/* FOOTER — static SSR */}
      <footer style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-8 mb-10">
            {/* Brand column */}
            <div className="sm:col-span-1 flex flex-col gap-3">
              <Link href="/" aria-label="Strona główna Questly" style={{ textDecoration: "none", color: "inherit" }}>
                <QuestlyLogo size="md" />
              </Link>
              <p className="text-sm font-medium" style={{ color: "#666" }}>{t.footer.tagline}</p>
              {/* Social */}
              <div className="flex gap-3 mt-1">
                <a href="https://twitter.com/QuestlyApp" target="_blank" rel="noopener noreferrer" aria-label="Twitter / X" className="nb-btn nb-btn-ghost" style={{ padding: "6px 10px", fontSize: "0.85rem", fontWeight: 900 }}>𝕏</a>
                <a href="https://github.com/QuestlyApp" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="nb-btn nb-btn-ghost" style={{ padding: "6px 10px", fontSize: "0.85rem" }}>GH</a>
              </div>
            </div>

            {/* Produkt */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: "#aaa" }}>{t.footer.product}</p>
              <Link href="/app" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.app}</Link>
              <Link href="#jak-dziala" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.howItWorks}</Link>
              <Link href="#cennik" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.pricing}</Link>
              <Link href="/co-nowego" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.changelog}</Link>
            </div>

            {/* Konto */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: "#aaa" }}>{t.footer.account}</p>
              <Link href="/login" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.login}</Link>
              <Link href="/register" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.register}</Link>
              <Link href="#faq" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.faq}</Link>
            </div>

            {/* Prawne */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: "#aaa" }}>{t.footer.legal}</p>
              <Link href="/privacy" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.privacy}</Link>
              <Link href="/terms" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.terms}</Link>
              <Link href="/support" className="text-sm font-bold" style={{ color: "#555", textDecoration: "none" }}>{t.footer.support}</Link>
            </div>
          </div>

          <div style={{ borderTop: "2px solid #e0e0e0", color: "#888" }} className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm font-medium">
            <p>{t.footer.copyright}</p>
            <div className="flex items-center gap-4">
              <Link href="/privacy" className="text-xs font-bold" style={{ color: "#aaa", textDecoration: "none" }}>{t.footer.privacy}</Link>
              <Link href="/terms" className="text-xs font-bold" style={{ color: "#aaa", textDecoration: "none" }}>{t.footer.terms}</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
