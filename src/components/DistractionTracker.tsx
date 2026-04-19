"use client";

import { useState, useEffect, useCallback } from "react";
import { AlertCircle, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface DistractionEntry {
  id: string;
  type: string;
  note: string | null;
  duration: number | null;
  createdAt: string;
}

const DISTRACTION_TYPES: Record<string, { emoji: string; label: string; color: string }> = {
  phone: { emoji: "📱", label: "Telefon", color: "#FF6B6B" },
  social: { emoji: "💬", label: "Social media", color: "#c084fc" },
  notification: { emoji: "🔔", label: "Powiadomienie", color: "#FFB347" },
  person: { emoji: "👤", label: "Inna osoba", color: "#00D4FF" },
  thought: { emoji: "💭", label: "Myśl", color: "#FFE500" },
  other: { emoji: "❓", label: "Inne", color: "#e0e0e0" },
};

export function DistractionTracker() {
  const [entries, setEntries] = useState<DistractionEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState("");

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/distraction");
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  async function logDistraction(type: string) {
    if (submitting) return;
    setSubmitting(type);

    try {
      const res = await fetch("/api/distraction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, note: note || undefined }),
      });

      if (res.ok) {
        const entry = await res.json();
        setEntries((prev) => [entry, ...prev]);
        setNote("");
      }
    } finally {
      setSubmitting(null);
    }
  }

  const count = entries.length;

  return (
    <div className="nb-card p-4 mb-4" style={{ backgroundColor: "#fff" }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#FF6B6B", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
          >
            <AlertCircle size={16} strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="font-black text-sm">Co Cię rozproszyło?</h3>
            {count > 0 && (
              <p className="text-xs font-medium" style={{ color: "#FF6B6B" }}>
                Dzisiaj: {count} {count === 1 ? "raz" : "razy"}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="nb-btn nb-btn-ghost"
          style={{ padding: "4px" }}
        >
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {/* Quick log buttons */}
      <div className="grid grid-cols-3 gap-1">
        {Object.entries(DISTRACTION_TYPES).map(([key, info]) => (
          <button
            key={key}
            onClick={() => logDistraction(key)}
            disabled={submitting === key}
            className="nb-btn"
            style={{
              padding: "6px 4px",
              backgroundColor: "#f0f0f0",
              border: "2px solid #ccc",
              fontSize: "0.65rem",
            }}
            title={info.label}
          >
            {submitting === key ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <>
                <span className="text-base">{info.emoji}</span>
                <span className="font-bold block truncate">{info.label}</span>
              </>
            )}
          </button>
        ))}
      </div>

      {/* Expanded section */}
      {expanded && (
        <div className="mt-4 pt-4" style={{ borderTop: "1px dashed #e0e0e0" }}>
          {/* Note input */}
          <div className="mb-3">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Szczegóły (opcjonalne)"
              className="nb-input w-full text-sm"
              style={{ padding: "8px 12px" }}
              maxLength={200}
            />
          </div>

          {/* History */}
          {loading ? (
            <div className="flex justify-center py-3">
              <Loader2 size={20} className="animate-spin" />
            </div>
          ) : entries.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-bold" style={{ color: "#666" }}>Dzisiaj:</p>
              {entries.slice(0, 5).map((entry) => {
                const info = DISTRACTION_TYPES[entry.type] || DISTRACTION_TYPES.other;
                const time = new Date(entry.createdAt).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
                return (
                  <div
                    key={entry.id}
                    className="flex items-center gap-2 p-2 rounded-lg"
                    style={{ backgroundColor: "#fff5f5", border: "1px solid #ffcccc" }}
                  >
                    <span>{info.emoji}</span>
                    <span className="text-xs font-bold">{info.label}</span>
                    <span className="text-xs font-medium ml-auto" style={{ color: "#888" }}>{time}</span>
                    {entry.note && (
                      <span className="text-xs truncate max-w-[100px]" style={{ color: "#666" }}>— {entry.note}</span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs font-medium text-center" style={{ color: "#888" }}>
              Brak wpisów. Świetnie!
            </p>
          )}
        </div>
      )}

      {/* Insight */}
      {count >= 5 && (
        <div
          className="mt-3 p-2 rounded-lg text-xs font-medium"
          style={{ backgroundColor: "#FFF9E6", border: "1px solid #FFE500", color: "#886600" }}
        >
          ⚠️ {count} rozproszeń dzisiaj. Spróbuj Trybu Fokus lub wycisz powiadomienia.
        </div>
      )}
    </div>
  );
}
