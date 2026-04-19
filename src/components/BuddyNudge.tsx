"use client";

import { useState } from "react";
import { Users, Send, Loader2 } from "lucide-react";

export function BuddyNudge() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<"ok" | "error" | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSend() {
    if (!email.trim()) return;
    setLoading(true);
    setResult(null);
    const res = await fetch("/api/buddy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetEmail: email, message }),
    });
    const d = await res.json();
    setLoading(false);
    if (res.ok) {
      setResult("ok");
      setEmail("");
      setMessage("");
      setTimeout(() => { setResult(null); setOpen(false); }, 2500);
    } else {
      setResult("error");
      setErrorMsg(d.error ?? "Coś poszło nie tak");
    }
  }

  return (
    <div className="nb-card p-5 mb-6" style={{ backgroundColor: "#fff" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 w-full text-left"
      >
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "#00D4FF", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}>
          <Users size={16} strokeWidth={2.5} />
        </div>
        <div className="flex-1">
          <p className="font-black text-sm">Buddy system</p>
          <p className="text-xs font-medium" style={{ color: "#888" }}>Wyślij motywacyjny nudge znajomemu</p>
        </div>
        <span className="font-black text-lg" style={{ color: "#aaa" }}>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-3">
          {result === "ok" && (
            <div className="p-3 rounded-xl font-black text-sm" style={{ backgroundColor: "#B8FF57", border: "2px solid #000" }}>
              ✓ Nudge wysłany!
            </div>
          )}
          {result === "error" && (
            <div className="p-3 rounded-xl font-bold text-sm" style={{ backgroundColor: "#FF6B6B", border: "2px solid #000" }}>
              {errorMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-black mb-1" style={{ color: "#555" }}>EMAIL ZNAJOMEGO</label>
            <input
              type="email"
              className="nb-input"
              placeholder="znajomy@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-black mb-1" style={{ color: "#555" }}>WIADOMOŚĆ (opcjonalnie)</label>
            <input
              type="text"
              className="nb-input"
              placeholder="Hej, ogarnij to zadanie! 💪"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={100}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={loading || !email.trim()}
            className="nb-btn nb-btn-dark w-full justify-center"
            style={{ padding: "10px" }}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <><Send size={16} /> Wyślij nudge</>}
          </button>
        </div>
      )}
    </div>
  );
}
