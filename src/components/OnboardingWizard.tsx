"use client";

import { useState } from "react";
import { ArrowRight, Zap, CheckCircle2, Trophy, Sparkles } from "lucide-react";

interface Props {
  userName: string;
  onComplete: (firstTaskTitle?: string) => void;
}

const STEPS = [
  {
    id: "welcome",
    emoji: "👋",
    bg: "#FFE500",
    title: (name: string) => `Hej, ${name}!`,
    subtitle: "Questly to nie kolejna todo-lista. To narzędzie które rozumie jak działa ADHD.",
    body: null,
  },
  {
    id: "how",
    emoji: "⚡",
    bg: "#B8FF57",
    title: () => "Jak to działa?",
    subtitle: "Masz jedno zadanie. AI rozbija je na małe kroki. Robisz jeden krok na raz.",
    body: [
      { icon: <Sparkles size={18} />, text: "Wpisujesz zadanie — AI dzieli je na 3–6 kroków" },
      { icon: <CheckCircle2 size={18} />, text: "Widzisz JEDEN krok. Nie przytłaczasz się listą" },
      { icon: <Trophy size={18} />, text: "Za każdy krok dostajesz XP i budujesz passę" },
    ],
  },
  {
    id: "first",
    emoji: "🚀",
    bg: "#00D4FF",
    title: () => "Pierwsze zadanie",
    subtitle: "Wpisz coś co masz do zrobienia. Może być cokolwiek.",
    body: "input",
  },
];

export function OnboardingWizard({ userName, onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [taskInput, setTaskInput] = useState("");
  const [exiting, setExiting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  function next() {
    if (isLast) {
      finish();
      return;
    }
    setStep((s) => s + 1);
  }

  async function finish() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setExiting(true);
    try {
      const res = await fetch("/api/user/onboarding", { method: "POST" });
      if (!res.ok) throw new Error("Failed to save onboarding state");
    } catch (err) {
      console.error("Onboarding save failed:", err);
      // Still close modal even if API fails - don't block the user
    }
    // Always close modal and call onComplete
    setTimeout(() => onComplete(taskInput.trim() || undefined), 400);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{
        backgroundColor: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        opacity: exiting ? 0 : 1,
        transition: "opacity 0.4s ease",
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          border: "3px solid #000",
          boxShadow: "8px 8px 0px #000",
          transform: exiting ? "scale(0.95)" : "scale(1)",
          transition: "transform 0.4s ease",
        }}
      >
        {/* Top — kolorowy */}
        <div
          className="px-8 pt-10 pb-8 text-center"
          style={{ backgroundColor: current.bg }}
        >
          <div className="text-6xl mb-4">{current.emoji}</div>
          <h2 className="text-2xl font-black mb-2">{current.title(userName)}</h2>
          <p className="font-medium" style={{ color: "#333", lineHeight: 1.5 }}>
            {current.subtitle}
          </p>
        </div>

        {/* Bottom — białe */}
        <div className="bg-white px-8 py-6">
          {/* Body: lista kroków */}
          {Array.isArray(current.body) && (
            <div className="space-y-3 mb-6">
              {current.body.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: current.bg, border: "2px solid #000" }}
                  >
                    {item.icon}
                  </div>
                  <span className="font-medium text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Body: input */}
          {current.body === "input" && (
            <div className="mb-6">
              <input
                autoFocus
                type="text"
                placeholder="np. Napisać raport na poniedziałek"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && taskInput.trim() && finish()}
                className="w-full font-medium text-base rounded-xl px-4 py-3"
                style={{
                  border: "2px solid #000",
                  boxShadow: "3px 3px 0 #000",
                  outline: "none",
                  backgroundColor: "#FFFEF0",
                }}
              />
              <p className="text-xs font-medium mt-2" style={{ color: "#888" }}>
                AI rozbije to na kroki po kliknięciu Dalej
              </p>
            </div>
          )}

          {/* Stepper dots */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: i === step ? "20px" : "8px",
                    height: "8px",
                    borderRadius: "4px",
                    backgroundColor: i === step ? "#000" : "#ddd",
                    transition: "all 0.3s ease",
                  }}
                />
              ))}
            </div>

            <div className="flex gap-2">
              {isLast && (
                <button
                  onClick={finish}
                  disabled={isSubmitting}
                  className="font-black text-sm px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ border: "2px solid #ccc", color: "#888", background: "none" }}
                >
                  Pomiń
                </button>
              )}
              <button
                onClick={isLast ? finish : next}
                disabled={isSubmitting || (isLast && !taskInput.trim() && false)}
                className="flex items-center gap-2 font-black px-5 py-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: "#000",
                  color: "#FFE500",
                  border: "2px solid #000",
                  boxShadow: isSubmitting ? "none" : "3px 3px 0 #555",
                }}
              >
                {isLast ? "Zaczynamy!" : "Dalej"}
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
