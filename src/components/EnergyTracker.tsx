"use client";

import { useState, useEffect, useCallback } from "react";
import { Zap, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface EnergyEntry {
  id: string;
  level: number;
  note: string | null;
  createdAt: string;
}

const ENERGY_LABELS: Record<number, { label: string; emoji: string; color: string }> = {
  1: { label: "Wycieńczony", emoji: "😵", color: "#FF6B6B" },
  2: { label: "Niska", emoji: "😔", color: "#FFB347" },
  3: { label: "Średnia", emoji: "😐", color: "#FFE500" },
  4: { label: "Dobra", emoji: "😊", color: "#B8FF57" },
  5: { label: "Pełna", emoji: "🔥", color: "#00D4FF" },
};

export function EnergyTracker() {
  const [entries, setEntries] = useState<EnergyEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState("");

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/energy");
      if (res.ok) {
        const data = await res.json();
        setEntries(data);
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
    // Refresh every 5 minutes
    const interval = setInterval(fetchEntries, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchEntries]);

  async function logEnergy(level: number) {
    if (submitting) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/energy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, note: note || undefined }),
      });

      if (res.ok) {
        const entry = await res.json();
        setEntries((prev) => [entry, ...prev]);
        setNote("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const latestEntry = entries[0];
  const latestLevel = latestEntry?.level;

  return (
    <div className="nb-card p-4 mb-4" style={{ backgroundColor: "#fff" }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#00D4FF", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
          >
            <Zap size={16} strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="font-black text-sm">Poziom energii</h3>
            {latestLevel && (
              <p className="text-xs font-medium" style={{ color: ENERGY_LABELS[latestLevel].color }}>
                Ostatni: {ENERGY_LABELS[latestLevel].emoji} {ENERGY_LABELS[latestLevel].label}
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
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <button
            key={level}
            onClick={() => logEnergy(level)}
            disabled={submitting}
            className="flex-1 nb-btn"
            style={{
              padding: "8px 4px",
              backgroundColor: latestLevel === level ? ENERGY_LABELS[level].color : "#f0f0f0",
              border: latestLevel === level ? "2px solid #000" : "2px solid #ccc",
              boxShadow: latestLevel === level ? "2px 2px 0px #000" : "none",
              transform: latestLevel === level ? "translate(-1px,-1px)" : "none",
              fontSize: "0.7rem",
            }}
            title={ENERGY_LABELS[level].label}
          >
            <span className="text-lg">{ENERGY_LABELS[level].emoji}</span>
            <span className="font-bold block">{level}</span>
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
              placeholder="Co wpływa na Twój poziom energii? (opcjonalne)"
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
                const info = ENERGY_LABELS[entry.level];
                const time = new Date(entry.createdAt).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
                return (
                  <div
                    key={entry.id}
                    className="flex items-center gap-2 p-2 rounded-lg"
                    style={{ backgroundColor: "#f9f8e8", border: "1px solid #e0e0e0" }}
                  >
                    <span style={{ fontSize: "1.2rem" }}>{info.emoji}</span>
                    <span className="text-sm font-bold">{info.label}</span>
                    <span className="text-xs font-medium ml-auto" style={{ color: "#888" }}>{time}</span>
                    {entry.note && (
                      <span className="text-xs truncate max-w-[120px]" style={{ color: "#666" }}>— {entry.note}</span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs font-medium text-center" style={{ color: "#888" }}>
              Brak wpisów dzisiaj. Zaloguj swój pierwszy poziom energii!
            </p>
          )}

          {/* Tip */}
          <div
            className="mt-3 p-3 rounded-lg text-xs font-medium"
            style={{ backgroundColor: "#E8F4FD", border: "1px solid #B8E0F7", color: "#0066CC" }}
          >
            💡 <strong>Tip:</strong> Loguj poziom energii 3-4 razy dziś. AI użyje tego by lepiej planować Twoje zadania.
          </div>
        </div>
      )}
    </div>
  );
}
