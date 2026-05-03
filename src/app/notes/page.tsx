"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, ChevronLeft, ChevronRight, Loader2, Bold, Italic, List, Heading2, Strikethrough, Minus, Undo, Redo } from "lucide-react";

function formatDate(d: Date) {
  return d.toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function toDateKey(d: Date) {
  return d.toISOString().split("T")[0];
}


export default function NotesPage() {
  const { status } = useSession();
  const router = useRouter();
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    return d;
  });
  const [content, setContent] = useState("");
  const [saved, setSaved] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef("");
  const editorRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef(date);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const loadNote = useCallback(async (d: Date) => {
    setLoading(true);
    const res = await fetch(`/api/notes?date=${toDateKey(d)}`);
    if (res.ok) {
      const data = await res.json();
      const val = data.content ?? "";
      setContent(val);
      lastSavedRef.current = val;
      if (editorRef.current) editorRef.current.innerHTML = val;
    }
    setLoading(false);
    setSaved(true);
  }, []);

  useEffect(() => {
    dateRef.current = date;
    loadNote(date);
  }, [date, loadNote]);

  const getEditorContent = useCallback(() => editorRef.current?.innerHTML ?? "", []);

  const saveNote = useCallback(async (text: string, d: Date) => {
    if (text === lastSavedRef.current) return;
    setSaving(true);
    const res = await fetch("/api/notes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text, date: toDateKey(d) }),
    });
    if (res.ok) {
      lastSavedRef.current = text;
      setSaved(true);
    }
    setSaving(false);
  }, []);

  const handleEditorInput = useCallback(() => {
    const html = getEditorContent();
    setContent(html);
    setSaved(false);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => saveNote(html, dateRef.current), 1500);
  }, [getEditorContent, saveNote]);

  function execCmd(cmd: string, value?: string) {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    handleEditorInput();
  }

  const handlePrevDay = () => {
    const d = new Date(date);
    d.setUTCDate(d.getUTCDate() - 1);
    setDate(d);
  };

  const handleNextDay = () => {
    const d = new Date(date);
    d.setUTCDate(d.getUTCDate() + 1);
    const todayKey = toDateKey(new Date());
    if (toDateKey(d) <= todayKey) setDate(d);
  };

  const isToday = toDateKey(date) === toDateKey(new Date());

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header
        className="sticky top-0 z-40"
        style={{ borderBottom: "3px solid #000", backgroundColor: "var(--background)" }}
      >
        <div className="max-w-2xl mx-auto px-6 py-3 flex items-center gap-4">
          <a href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>
            <ArrowLeft size={16} /> Wróć
          </a>
          <h1 className="font-black text-lg flex-1">📓 Notatki dzienne</h1>
          <div className="flex items-center gap-1">
            {saving ? (
              <span className="flex items-center gap-1 text-xs font-bold" style={{ color: "#888" }}>
                <Loader2 size={12} className="animate-spin" /> Zapisuje…
              </span>
            ) : saved ? (
              <span className="text-xs font-bold" style={{ color: "#B8FF57" }}>✓ Zapisano</span>
            ) : (
              <span className="text-xs font-bold" style={{ color: "#FFB347" }}>● Niezapisane</span>
            )}
          </div>
          <button
            onClick={() => saveNote(getEditorContent(), date)}
            disabled={saved || saving}
            className="nb-btn nb-btn-primary"
            style={{ padding: "6px 14px", fontSize: "0.85rem" }}
          >
            <Save size={14} /> Zapisz
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Date nav */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={handlePrevDay}
            className="nb-btn nb-btn-ghost"
            style={{ padding: "8px 12px" }}
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex-1 text-center">
            <p className="font-black text-lg capitalize">{formatDate(date)}</p>
            {isToday && (
              <span className="nb-badge" style={{ backgroundColor: "#FFE500", fontSize: "0.65rem" }}>
                Dzisiaj
              </span>
            )}
          </div>
          <button
            onClick={handleNextDay}
            disabled={isToday}
            className="nb-btn nb-btn-ghost"
            style={{ padding: "8px 12px", opacity: isToday ? 0.3 : 1 }}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Toolbar */}
        <div
          className="nb-card mb-2 flex flex-wrap gap-1"
          style={{ backgroundColor: "#fff", padding: "8px 12px" }}
        >
          {([
            { icon: <Undo size={15} />, cmd: "undo", title: "Cofnij" },
            { icon: <Redo size={15} />, cmd: "redo", title: "Ponów" },
          ] as const).map(({ icon, cmd, title }) => (
            <button key={cmd} title={title} onMouseDown={(e) => { e.preventDefault(); execCmd(cmd); }}
              className="nb-btn nb-btn-ghost" style={{ padding: "5px 7px" }}>{icon}</button>
          ))}
          <div style={{ width: "1px", backgroundColor: "#e0e0e0", margin: "0 4px" }} />
          <button title="Nagłówek" onMouseDown={(e) => { e.preventDefault(); execCmd("formatBlock", "<h2>"); }}
            className="nb-btn nb-btn-ghost" style={{ padding: "5px 7px" }}><Heading2 size={15} /></button>
          <button title="Bold" onMouseDown={(e) => { e.preventDefault(); execCmd("bold"); }}
            className="nb-btn nb-btn-ghost" style={{ padding: "5px 7px" }}><Bold size={15} /></button>
          <button title="Italic" onMouseDown={(e) => { e.preventDefault(); execCmd("italic"); }}
            className="nb-btn nb-btn-ghost" style={{ padding: "5px 7px" }}><Italic size={15} /></button>
          <button title="Przekreślenie" onMouseDown={(e) => { e.preventDefault(); execCmd("strikeThrough"); }}
            className="nb-btn nb-btn-ghost" style={{ padding: "5px 7px" }}><Strikethrough size={15} /></button>
          <div style={{ width: "1px", backgroundColor: "#e0e0e0", margin: "0 4px" }} />
          <button title="Lista punktowana" onMouseDown={(e) => { e.preventDefault(); execCmd("insertUnorderedList"); }}
            className="nb-btn nb-btn-ghost" style={{ padding: "5px 7px" }}><List size={15} /></button>
          <button title="Linia pozioma" onMouseDown={(e) => { e.preventDefault(); execCmd("insertHorizontalRule"); }}
            className="nb-btn nb-btn-ghost" style={{ padding: "5px 7px" }}><Minus size={15} /></button>
        </div>

        {/* Editor */}
        <div
          className="nb-card"
          style={{ backgroundColor: "#fff", minHeight: "60vh" }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={28} className="animate-spin" />
            </div>
          ) : (
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={handleEditorInput}
              data-placeholder={`Co masz na głowie ${isToday ? "dzisiaj" : "tego dnia"}? Zapisz myśli, plan, refleksje…`}
              className="w-full outline-none font-medium text-base notes-editor"
              style={{
                padding: "24px",
                minHeight: "60vh",
                lineHeight: "1.8",
                fontFamily: "inherit",
                color: "var(--foreground)",
              }}
            />
          )}
        </div>

        {/* Word count */}
        {content.trim().replace(/<[^>]+>/g, "").trim() && (
          <p className="text-xs font-bold mt-2 text-right" style={{ color: "#bbb" }}>
            {content.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length} słów
          </p>
        )}
      </main>
    </div>
  );
}
