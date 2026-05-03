"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { X, Sparkles, Loader2, Plus } from "lucide-react";

export function QuickAdd() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (session?.user) setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session]);

  useEffect(() => {
    if (open) {
      setTitle("");
      setDone(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || loading) return;
    setLoading(true);

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim() }),
    });

    setLoading(false);
    if (res.ok) {
      setDone(true);
      setTimeout(() => setOpen(false), 1000);
    }
  }

  // Prevent hydration mismatch by not rendering until client-side mounted
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!mounted || !session?.user || !open) return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-start justify-center pt-[20vh] px-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
      onClick={() => setOpen(false)}
      suppressHydrationWarning
    >
      <div
        className="nb-card w-full max-w-lg p-5"
        style={{ backgroundColor: "#fff" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles size={18} strokeWidth={2.5} style={{ color: "#555" }} />
            <span className="font-black">Szybkie dodanie zadania</span>
          </div>
          <div className="flex items-center gap-3">
            <kbd
              style={{
                padding: "2px 8px", borderRadius: "6px", fontSize: "0.72rem",
                fontFamily: "monospace", fontWeight: 900,
                backgroundColor: "#f0f0f0", border: "1.5px solid #ccc",
                boxShadow: "0 1px 0 #bbb", color: "#555",
              }}
            >
              Ctrl+K
            </kbd>
            <button onClick={() => setOpen(false)} className="nb-btn nb-btn-ghost" style={{ padding: "4px" }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {done ? (
          <div
            className="flex items-center justify-center gap-2 py-4 rounded-xl font-black text-lg"
            style={{ backgroundColor: "#B8FF57", border: "3px solid #000", boxShadow: "3px 3px 0 #000" }}
          >
            ✓ Zadanie dodane!
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              ref={inputRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Wpisz zadanie i naciśnij Enter…"
              className="nb-input flex-1"
              style={{ fontSize: "1rem" }}
            />
            <button
              type="submit"
              disabled={!title.trim() || loading}
              className="nb-btn nb-btn-primary"
              style={{ padding: "10px 16px" }}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
            </button>
          </form>
        )}

        <p className="text-xs font-medium mt-3" style={{ color: "#aaa" }}>
          Zadanie zostanie dodane bez AI. Wejdź do <a href="/app" style={{ color: "#555", fontWeight: 700 }}>Questly</a> żeby je rozbić.
        </p>
      </div>
    </div>
  );
}
