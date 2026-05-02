"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search, X, Plus, Zap, CalendarDays, BarChart2, Trophy,
  Flame, Inbox, LayoutList, History, Trash2, User, Sparkles,
  MessageSquare, Moon, AlertTriangle, Coffee, ChevronRight,
  FileText, FolderOpen, CheckSquare, Loader2, Target, NotebookPen, Users,
} from "lucide-react";

type SearchResult = {
  type: "task" | "note" | "project";
  id: string;
  title: string;
  subtitle: string;
  href: string;
  color?: string;
};

type CommandItem = {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  group: string;
  action: () => void;
  keywords?: string;
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onAddTask: () => void;
  onFocusMode: () => void;
  onDailyPlan: () => void;
  onAIChat: () => void;
  onCheckin: () => void;
  onShutdown: () => void;
  onCrisis: () => void;
  onBrainMode: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onAddTask,
  onFocusMode,
  onDailyPlan,
  onAIChat,
  onCheckin,
  onShutdown,
  onCrisis,
  onBrainMode,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands: CommandItem[] = [
    // Actions
    { id: "add-task", label: "Nowe zadanie", description: "Utwórz zadanie z AI", icon: <Plus size={16} />, group: "Akcje", action: () => { onAddTask(); onClose(); }, keywords: "dodaj zadanie nowe create" },
    { id: "focus", label: "Focus Mode", description: "Wejdź w tryb skupienia", icon: <Zap size={16} />, group: "Akcje", action: () => { onFocusMode(); onClose(); }, keywords: "fokus focus tryb" },
    { id: "daily-plan", label: "Plan dnia AI", description: "Zaplanuj dzień z AI", icon: <Sparkles size={16} />, group: "Akcje", action: () => { onDailyPlan(); onClose(); }, keywords: "plan ai dzien" },
    { id: "ai-chat", label: "AI Chat", description: "Porozmawiaj z asystentem", icon: <MessageSquare size={16} />, group: "Akcje", action: () => { onAIChat(); onClose(); }, keywords: "chat ai asystent rozmowa" },
    { id: "checkin", label: "Daily Check-in", description: "Sprawdź nastrój i dzień", icon: <Coffee size={16} />, group: "Akcje", action: () => { onCheckin(); onClose(); }, keywords: "checkin nastroj energia" },
    { id: "shutdown", label: "Shutdown Ritual", description: "Zakończ dzień pracy", icon: <Moon size={16} />, group: "Akcje", action: () => { onShutdown(); onClose(); }, keywords: "shutdown koniec dzien" },
    { id: "crisis", label: "Tryb Kryzysowy", description: "Masz za dużo naraz?", icon: <AlertTriangle size={16} />, group: "Akcje", action: () => { onCrisis(); onClose(); }, keywords: "kryzys stres za duzo" },
    { id: "brain-mode", label: "Brain Mode", description: "Tryb ADHD — jedno zadanie na raz", icon: <span style={{ fontSize: "14px" }}>🧠</span>, group: "Akcje", action: () => { onBrainMode(); onClose(); }, keywords: "brain adhd fokus uproszczony" },
    // Navigation
    { id: "nav-all-tasks", label: "Wszystkie zadania", icon: <LayoutList size={16} />, group: "Nawigacja", action: () => { router.push("/all-tasks"); onClose(); }, keywords: "lista zadania wszystkie" },
    { id: "nav-inbox", label: "Brain Dump / Inbox", icon: <Inbox size={16} />, group: "Nawigacja", action: () => { router.push("/inbox"); onClose(); }, keywords: "inbox skrzynka brain dump" },
    { id: "nav-history", label: "Historia zadań", icon: <History size={16} />, group: "Nawigacja", action: () => { router.push("/history"); onClose(); }, keywords: "historia ukonczone done" },
    { id: "nav-stats", label: "Statystyki", icon: <BarChart2 size={16} />, group: "Nawigacja", action: () => { router.push("/stats"); onClose(); }, keywords: "statystyki xp poziom" },
    { id: "nav-habits", label: "Nawyki", icon: <Flame size={16} />, group: "Nawigacja", action: () => { router.push("/habits"); onClose(); }, keywords: "nawyki habits streak" },
    { id: "nav-calendar", label: "Kalendarz", icon: <CalendarDays size={16} />, group: "Nawigacja", action: () => { router.push("/calendar"); onClose(); }, keywords: "kalendarz daty terminarz" },
    { id: "nav-leaderboard", label: "Ranking", icon: <Trophy size={16} />, group: "Nawigacja", action: () => { router.push("/leaderboard"); onClose(); }, keywords: "ranking gracze liderboard" },
    { id: "nav-profile", label: "Profil", icon: <User size={16} />, group: "Nawigacja", action: () => { router.push("/profile"); onClose(); }, keywords: "profil ustawienia konto" },
    { id: "nav-goals", label: "Cele / OKR", icon: <Target size={16} />, group: "Nawigacja", action: () => { router.push("/goals"); onClose(); }, keywords: "cele goals okr target" },
    { id: "nav-accountability", label: "Partner produktywności", icon: <Users size={16} />, group: "Nawigacja", action: () => { router.push("/accountability"); onClose(); }, keywords: "partner accountability para wspolpraca" },
    { id: "nav-notes", label: "Notatki", icon: <NotebookPen size={16} />, group: "Nawigacja", action: () => { router.push("/notes"); onClose(); }, keywords: "notatki notes dziennik" },
    { id: "nav-projects", label: "Projekty", icon: <FolderOpen size={16} />, group: "Nawigacja", action: () => { router.push("/projects"); onClose(); }, keywords: "projekty projects folder" },
    { id: "nav-trash", label: "Kosz zadań", icon: <Trash2 size={16} />, group: "Nawigacja", action: () => { router.push("/trash"); onClose(); }, keywords: "kosz usuniete trash" },
  ];

  // Debounced search via API
  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (query.trim().length < 2) { setSearchResults([]); return; }
    setSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        setSearchResults(data.results ?? []);
      } catch { setSearchResults([]); }
      finally { setSearching(false); }
    }, 250);
    return () => { if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current); };
  }, [query]);

  const filtered = query.trim()
    ? commands.filter((c) => {
        const q = query.toLowerCase();
        return (
          c.label.toLowerCase().includes(q) ||
          (c.description ?? "").toLowerCase().includes(q) ||
          (c.keywords ?? "").toLowerCase().includes(q)
        );
      })
    : commands;

  const searchResultItems: CommandItem[] = searchResults.map((r) => ({
    id: `search-${r.type}-${r.id}`,
    label: r.title,
    description: r.subtitle,
    icon: r.type === "task" ? <CheckSquare size={16} /> : r.type === "note" ? <FileText size={16} /> : <FolderOpen size={16} />,
    group: "Wyniki wyszukiwania",
    action: () => { router.push(r.href); onClose(); },
  }));

  // Merge search results + filtered commands
  const allItems = [...searchResultItems, ...filtered];

  // Group all items
  const groups = allItems.reduce<Record<string, CommandItem[]>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  const flatItems = Object.values(groups).flat();

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelected(0);
      setSearchResults([]);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => { setSelected(0); }, [query]);

  const handleKey = useCallback((e: KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Escape") { onClose(); return; }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, flatItems.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      flatItems[selected]?.action();
    }
  }, [open, flatItems, selected, onClose]);

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${selected}"]`) as HTMLElement | null;
    el?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  if (!open) return null;

  let flatIdx = 0;

  return (
    <div
      className="fixed inset-0 z-[500] flex items-start justify-center pt-[15vh] px-4"
      style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
      onClick={onClose}
    >
      <div
        className="w-full rounded-2xl overflow-hidden"
        style={{
          maxWidth: "560px",
          backgroundColor: "#fff",
          border: "3px solid #000",
          boxShadow: "8px 8px 0 #000",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: "2px solid #e0e0e0" }}>
          <Search size={18} style={{ color: "#888", flexShrink: 0 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Szukaj poleceń lub stron…"
            className="flex-1 font-medium text-sm bg-transparent outline-none"
            style={{ fontSize: "1rem" }}
          />
          {searching && <Loader2 size={16} className="animate-spin" style={{ color: "#aaa", flexShrink: 0 }} />}
          {query && !searching && (
            <button onClick={() => setQuery("")} style={{ background: "none", border: "none", cursor: "pointer" }}>
              <X size={16} style={{ color: "#aaa" }} />
            </button>
          )}
          <kbd
            className="font-black text-xs rounded"
            style={{ padding: "2px 6px", backgroundColor: "#f0f0f0", border: "1.5px solid #ccc", color: "#888" }}
          >
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: "380px", overflowY: "auto" }}>
          {flatItems.length === 0 ? (
            <div className="text-center py-10 font-medium" style={{ color: "#aaa" }}>
              Brak wyników dla „{query}"
            </div>
          ) : (
            Object.entries(groups).map(([group, items]) => (
              <div key={group}>
                <div
                  className="px-4 py-2 font-black text-xs uppercase tracking-widest"
                  style={{ color: "#bbb", backgroundColor: "#fafafa" }}
                >
                  {group}
                </div>
                {items.map((item) => {
                  const idx = flatIdx++;
                  const isSelected = idx === selected;
                  return (
                    <button
                      key={item.id}
                      data-idx={idx}
                      onClick={item.action}
                      onMouseEnter={() => setSelected(idx)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left"
                      style={{
                        backgroundColor: isSelected ? "#FFE500" : "transparent",
                        border: "none",
                        cursor: "pointer",
                        transition: "background 0.1s",
                      }}
                    >
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{
                          backgroundColor: isSelected ? "#000" : "#f0f0f0",
                          color: isSelected ? "#FFE500" : "#555",
                        }}
                      >
                        {item.icon}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="font-black text-sm block">{item.label}</span>
                        {item.description && (
                          <span className="font-medium text-xs block" style={{ color: isSelected ? "#333" : "#888" }}>
                            {item.description}
                          </span>
                        )}
                      </span>
                      <ChevronRight size={14} style={{ color: isSelected ? "#000" : "#ccc", flexShrink: 0 }} />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-4 py-2"
          style={{ borderTop: "2px solid #e0e0e0", backgroundColor: "#fafafa" }}
        >
          <div className="flex items-center gap-3">
            {[
              { key: "↑↓", label: "nawiguj" },
              { key: "↵", label: "wybierz" },
              { key: "ESC", label: "zamknij" },
            ].map(({ key, label }) => (
              <span key={key} className="flex items-center gap-1 text-xs font-medium" style={{ color: "#aaa" }}>
                <kbd
                  style={{ padding: "1px 5px", backgroundColor: "#eee", border: "1.5px solid #ccc", borderRadius: "4px", fontSize: "0.7rem", fontWeight: 900 }}
                >{key}</kbd>
                {label}
              </span>
            ))}
          </div>
          <span className="text-xs font-bold" style={{ color: "#ccc" }}>{flatItems.length} poleceń</span>
        </div>
      </div>
    </div>
  );
}
