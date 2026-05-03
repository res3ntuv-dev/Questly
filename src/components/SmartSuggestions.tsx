"use client";

import { useState, useEffect } from "react";
import { Sparkles, X, ArrowRight, Loader2 } from "lucide-react";

type Suggestion = {
  id: string;
  text: string;
  action: string;
  actionLabel: string;
  taskId?: string;
};

interface SmartSuggestionsProps {
  tasksCount: number;
  streakDays: number;
  stepsToday: number;
  onAddTask: () => void;
  onDailyPlan: () => void;
  onFocusMode: () => void;
  onCheckin: () => void;
}

function getLocalSuggestions(props: SmartSuggestionsProps): Suggestion[] {
  const hour = new Date().getHours();
  const { tasksCount, streakDays, stepsToday } = props;
  const suggestions: Suggestion[] = [];

  // Time-based
  if (hour >= 7 && hour < 10) {
    suggestions.push({
      id: "morning-plan",
      text: "Rano to najlepszy czas na planowanie. Wygeneruj plan dnia AI.",
      action: "daily-plan",
      actionLabel: "Plan dnia",
    });
  }
  if (hour >= 14 && hour < 16) {
    suggestions.push({
      id: "afternoon-focus",
      text: "Popołudniowy dip energii? Spróbuj krótkiej sesji Focus Mode.",
      action: "focus",
      actionLabel: "Focus Mode",
    });
  }
  if (hour >= 18 && hour < 21) {
    suggestions.push({
      id: "evening-review",
      text: "Czas na Shutdown Ritual — zamknij dzień pracy świadomie.",
      action: "checkin",
      actionLabel: "Check-in",
    });
  }

  // Task count
  if (tasksCount === 0) {
    suggestions.push({
      id: "no-tasks",
      text: "Nie masz żadnych zadań. Zacznij od małego — dodaj jedno.",
      action: "add-task",
      actionLabel: "+ Nowe zadanie",
    });
  }
  if (tasksCount > 8) {
    suggestions.push({
      id: "too-many",
      text: `Masz ${tasksCount} zadań. Tryb Brain Mode pomoże skupić się na jednym.`,
      action: "focus",
      actionLabel: "Focus Mode",
    });
  }

  // Streak
  if (streakDays >= 3 && stepsToday === 0) {
    suggestions.push({
      id: "streak-risk",
      text: `Masz ${streakDays}-dniową passę! Zrób chociaż jeden krok dziś.`,
      action: "focus",
      actionLabel: "Zacznij teraz",
    });
  }

  // Progress
  if (stepsToday >= 5) {
    suggestions.push({
      id: "great-progress",
      text: `${stepsToday} kroków dzisiaj — świetna robota! Sprawdź check-in.`,
      action: "checkin",
      actionLabel: "Check-in",
    });
  }

  return suggestions.slice(0, 2);
}

export function SmartSuggestions({
  tasksCount,
  streakDays,
  stepsToday,
  onAddTask,
  onDailyPlan,
  onFocusMode,
  onCheckin,
}: SmartSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const local = getLocalSuggestions({ tasksCount, streakDays, stepsToday, onAddTask, onDailyPlan, onFocusMode, onCheckin });
    setSuggestions(local);
  }, [tasksCount, streakDays, stepsToday]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = suggestions.filter((s) => !dismissed.has(s.id));

  if (visible.length === 0) return null;

  function handleAction(action: string) {
    if (action === "add-task") onAddTask();
    else if (action === "daily-plan") onDailyPlan();
    else if (action === "focus") onFocusMode();
    else if (action === "checkin") onCheckin();
  }

  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles size={14} strokeWidth={2.5} style={{ color: "#888" }} />
        <span className="font-black text-xs uppercase tracking-widest" style={{ color: "#888" }}>
          Sugestie
        </span>
        {loading && <Loader2 size={12} className="animate-spin" style={{ color: "#bbb" }} />}
      </div>
      <div className="flex flex-col gap-2">
        {visible.map((s) => (
          <div
            key={s.id}
            className="flex items-center gap-3 rounded-2xl px-4 py-3"
            style={{
              backgroundColor: "#fff",
              border: "2px solid #e0e0e0",
              boxShadow: "2px 2px 0 #e0e0e0",
            }}
          >
            <p className="flex-1 font-medium text-sm leading-snug" style={{ color: "#333" }}>
              {s.text}
            </p>
            <button
              onClick={() => handleAction(s.action)}
              className="flex items-center gap-1 font-black text-xs rounded-xl flex-shrink-0"
              style={{
                padding: "6px 10px",
                backgroundColor: "#FFE500",
                border: "2px solid #000",
                boxShadow: "2px 2px 0 #000",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {s.actionLabel} <ArrowRight size={11} />
            </button>
            <button
              onClick={() => setDismissed((prev) => new Set([...prev, s.id]))}
              style={{ background: "none", border: "none", cursor: "pointer", padding: "2px", flexShrink: 0, color: "#bbb" }}
              title="Odrzuć"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
