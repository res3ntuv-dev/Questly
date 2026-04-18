"use client";

import { X } from "lucide-react";
import { useState } from "react";

const MESSAGES = [
  { emoji: "💜", title: "Hej, wróciłeś!", body: "Przerwy są ok. Mózg z ADHD potrzebuje odpoczynku — nie ma tu żadnego wstydu." },
  { emoji: "🌱", title: "Od nowa, bez wyrzutów.", body: "Każdy dzień to nowy start. Zacznij od jednego małego kroku — to wystarczy." },
  { emoji: "🤗", title: "Miło Cię znowu widzieć!", body: "Nie musisz nadrabiać wszystkiego naraz. Jeden krok dziś to już sukces." },
  { emoji: "✨", title: "Jesteś tutaj — to się liczy.", body: "Samo otwarcie aplikacji to już działanie. Daj sobie za to punkty." },
];

type Props = {
  daysSince: number;
};

export function GuiltFreeBanner({ daysSince }: Props) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || daysSince < 3) return null;

  const msg = MESSAGES[Math.min(Math.floor(daysSince / 3), MESSAGES.length - 1)];
  const daysText = daysSince === 1 ? "1 dzień" : daysSince < 5 ? `${daysSince} dni` : `${daysSince} dni`;

  return (
    <div
      className="nb-card p-5 mb-6 relative"
      style={{ backgroundColor: "#b57bee", borderColor: "#000" }}
    >
      <button
        onClick={() => setDismissed(true)}
        style={{
          position: "absolute", top: "10px", right: "10px",
          background: "none", border: "none", cursor: "pointer", padding: "4px",
        }}
        aria-label="Zamknij"
      >
        <X size={18} strokeWidth={2.5} />
      </button>

      <div className="flex items-start gap-4 pr-6">
        <span style={{ fontSize: "2.5rem", lineHeight: 1 }}>{msg.emoji}</span>
        <div>
          <p className="text-xs font-black mb-1" style={{ color: "#2d004a", opacity: 0.7 }}>
            Nieaktywny przez {daysText}
          </p>
          <h3 className="text-xl font-black mb-1">{msg.title}</h3>
          <p className="font-medium" style={{ color: "#1a0030" }}>{msg.body}</p>
        </div>
      </div>
    </div>
  );
}
