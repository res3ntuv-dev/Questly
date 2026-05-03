"use client";

import { useState, useRef, useEffect } from "react";
import { X, Sparkles, Loader2, Send, Trash2 } from "lucide-react";
import { z } from "zod";

type Message = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "Od czego powinienem zacząć dziś?",
  "Jestem przytłoczony, pomóż mi.",
  "Ile mam jeszcze do zrobienia?",
  "Zmotywuj mnie!",
];

interface AIChatProps {
  onClose: () => void;
}

const STORAGE_KEY = "questly_ai_chat_history";
const MAX_STORED = 40;

const messageSchema = z.array(
  z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })
);

export function AIChat({ onClose }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = messageSchema.safeParse(JSON.parse(stored));
        if (parsed.success) setMessages(parsed.data);
      }
    } catch {}
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function clearHistory() {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  }

  async function send(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput("");

    const newMessages: Message[] = [...messages, { role: "user", content: msg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      const reply = data.reply ?? "Spróbuj ponownie.";
      const updated: Message[] = [...newMessages, { role: "assistant" as const, content: reply }];
      setMessages(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated.slice(-MAX_STORED)));
      } catch {}
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Błąd połączenia, spróbuj ponownie." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div
        className="nb-card w-full max-w-lg flex flex-col"
        style={{ backgroundColor: "#fff", height: "min(600px, 90vh)" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between p-4"
          style={{ borderBottom: "3px solid #000" }}
        >
          <div className="flex items-center gap-2">
            <Sparkles size={20} strokeWidth={2.5} />
            <h3 className="text-xl font-black">Asystent AI</h3>
          </div>
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                onClick={clearHistory}
                className="nb-btn nb-btn-ghost"
                style={{ padding: "6px" }}
                title="Wyczyść historię"
              >
                <Trash2 size={16} />
              </button>
            )}
            <button onClick={onClose} className="nb-btn nb-btn-ghost" style={{ padding: "6px" }}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div
          role="log"
          aria-live="polite"
          aria-label="Historia rozmowy z asystentem AI"
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-3"
        >
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div className="text-5xl">🤖</div>
              <p className="font-medium text-center" style={{ color: "#555" }}>
                Zapytaj mnie o swoje zadania, poproś o plan, lub po prostu pogadaj.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="nb-badge cursor-pointer"
                    style={{
                      backgroundColor: "#FFE500",
                      border: "2px solid #000",
                      boxShadow: "2px 2px 0px #000",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      padding: "6px 12px",
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className="max-w-[85%] px-4 py-3 rounded-xl font-medium text-sm"
                style={{
                  backgroundColor: m.role === "user" ? "#FFE500" : "#f0f0f0",
                  border: "2px solid #000",
                  boxShadow: "2px 2px 0px #000",
                  lineHeight: 1.5,
                  whiteSpace: "pre-wrap",
                }}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div
                className="px-4 py-3 rounded-xl flex items-center gap-2"
                style={{ backgroundColor: "#f0f0f0", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
              >
                <Loader2 size={16} className="animate-spin" />
                <span className="text-sm font-medium" style={{ color: "#555" }}>AI pisze…</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div
          className="flex gap-2 p-4"
          style={{ borderTop: "3px solid #000" }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
            placeholder="Wpisz wiadomość…"
            className="nb-input flex-1"
            style={{ fontSize: "0.95rem" }}
            disabled={loading}
          />
          <button
            onClick={() => send()}
            disabled={!input.trim() || loading}
            className="nb-btn nb-btn-primary"
            style={{ padding: "10px 14px" }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
