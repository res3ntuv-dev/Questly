"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Inbox, Plus, Trash2, CheckCircle2, Loader2, Zap } from "lucide-react";
import Link from "next/link";

type InboxItem = {
  id: string;
  content: string;
  processed: boolean;
  createdAt: string;
};

export default function InboxPage() {
  const { status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<InboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/inbox")
        .then((r) => r.json())
        .then((d) => { setItems(Array.isArray(d) ? d : []); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [status]);

  async function handleAdd() {
    const trimmed = input.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      const res = await fetch("/api/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      if (res.ok) {
        const item = await res.json();
        setItems((prev) => [item, ...prev]);
        setInput("");
        textareaRef.current?.focus();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleProcess(id: string) {
    setConvertingId(id);
    try {
      await fetch(`/api/inbox/${id}`, { method: "PATCH" });
      setItems((prev) => prev.filter((i) => i.id !== id));
    } finally {
      setConvertingId(null);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/inbox/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleConvertToTask(item: InboxItem) {
    setConvertingId(item.id);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: item.content, priority: "NORMAL" }),
      });
      if (res.ok) {
        await fetch(`/api/inbox/${item.id}`, { method: "PATCH" });
        setItems((prev) => prev.filter((i) => i.id !== item.id));
      }
    } finally {
      setConvertingId(null);
    }
  }

  const unprocessedCount = items.length;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "8px" }}>
            <ArrowLeft size={18} />
          </Link>
          <div className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "3px 3px 0 #000" }}
            >
              <Inbox size={20} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-2xl font-black">Brain Dump</h1>
              <p className="text-xs font-bold" style={{ color: "#888" }}>
                {unprocessedCount > 0 ? `${unprocessedCount} do przetworzenia` : "Czysto! 🎉"}
              </p>
            </div>
          </div>
        </div>

        {/* Quick capture input */}
        <div
          className="nb-card p-4 mb-6"
          style={{ backgroundColor: "#fff", border: "3px solid #000", boxShadow: "4px 4px 0 #000" }}
        >
          <p className="font-black text-sm mb-3" style={{ color: "#555" }}>
            💭 Co masz w głowie? Wrzuć wszystko — posortujemy później.
          </p>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleAdd();
            }}
            placeholder="Zadzwonić do X, kupić Y, sprawdzić Z, pomysł na..."
            rows={3}
            maxLength={1000}
            className="w-full rounded-xl px-4 py-3 font-medium text-sm mb-3"
            style={{
              backgroundColor: "#FFFEF0",
              border: "2px solid #e0e0e0",
              resize: "none",
              outline: "none",
              fontFamily: "inherit",
            }}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: "#bbb" }}>
              {input.length}/1000 · Ctrl+Enter = dodaj
            </span>
            <button
              onClick={handleAdd}
              disabled={saving || !input.trim()}
              className="flex items-center gap-2 font-black rounded-xl"
              style={{
                padding: "10px 20px",
                backgroundColor: input.trim() ? "#FFE500" : "#e0e0e0",
                color: "#000",
                border: "3px solid #000",
                boxShadow: input.trim() ? "3px 3px 0 #000" : "none",
                cursor: input.trim() ? "pointer" : "not-allowed",
                transition: "all 0.15s",
              }}
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              Dodaj
            </button>
          </div>
        </div>

        {/* Items list */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={32} className="animate-spin" style={{ color: "#bbb" }} />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🧠</div>
            <p className="font-black text-lg mb-2">Głowa czysta!</p>
            <p className="font-medium text-sm" style={{ color: "#888" }}>
              Wrzuć tu wszystko co masz w głowie — myśli, pomysły, zadania.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="nb-card p-4 flex items-start gap-3"
                style={{ backgroundColor: "#fff" }}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm leading-relaxed break-words">{item.content}</p>
                  <p className="text-xs mt-1 font-medium" style={{ color: "#bbb" }}>
                    {new Date(item.createdAt).toLocaleString("pl-PL", {
                      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                    })}
                  </p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleConvertToTask(item)}
                    disabled={convertingId === item.id}
                    title="Zamień w zadanie"
                    className="flex items-center gap-1 font-black text-xs rounded-lg"
                    style={{
                      padding: "6px 10px",
                      backgroundColor: "#B8FF57",
                      color: "#000",
                      border: "2px solid #000",
                      boxShadow: "2px 2px 0 #000",
                      cursor: "pointer",
                    }}
                  >
                    {convertingId === item.id
                      ? <Loader2 size={12} className="animate-spin" />
                      : <><Zap size={12} /> Zadanie</>}
                  </button>
                  <button
                    onClick={() => handleProcess(item.id)}
                    title="Oznacz jako przetworzone"
                    className="rounded-lg"
                    style={{
                      padding: "6px 8px",
                      backgroundColor: "#e0e0e0",
                      border: "2px solid #000",
                      cursor: "pointer",
                    }}
                  >
                    <CheckCircle2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    title="Usuń"
                    className="rounded-lg"
                    style={{
                      padding: "6px 8px",
                      backgroundColor: "#FFE0E0",
                      border: "2px solid #000",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={14} style={{ color: "#FF6B6B" }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
