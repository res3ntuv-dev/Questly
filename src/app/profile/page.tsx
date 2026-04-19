"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Trophy, Flame, Zap, CheckCircle2,
  Sparkles, Save, Loader2, LogOut, Share2, Copy, Trash2, RefreshCw, BarChart2
} from "lucide-react";
import { ACHIEVEMENTS, RARITY_COLORS, type Achievement } from "@/lib/achievements";
import { applyTheme } from "@/components/ThemeProvider";
import Link from "next/link";
import { PushNotifications } from "@/components/PushNotifications";
import { getLevel, getLevelTitle, getXPForNextLevel, getXPProgress, getXPInCurrentLevel } from "@/lib/levels";
import { ShareStreak } from "@/components/ShareStreak";
import { AvatarUpload } from "@/components/AvatarUpload";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

type Task = {
  id: string;
  title: string;
  status: string;
  priority: string;
  createdAt: string;
};

type ProfileData = {
  user: { name: string | null; email: string; createdAt: string };
  stats: { totalXP: number; streakDays: number };
  aiContext: string;
  completedTasks: number;
  recentTasks: Task[];
};

const STATUS_COLORS: Record<string, string> = {
  DONE: "#B8FF57",
  PENDING: "#FFE500",
  IN_PROGRESS: "#00D4FF",
  SKIPPED: "#e0e0e0",
};

const STATUS_LABELS: Record<string, string> = {
  DONE: "Zrobione",
  PENDING: "Do zrobienia",
  IN_PROGRESS: "W toku",
  SKIPPED: "Pominięte",
};

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<ProfileData | null>(null);
  const [aiContext, setAiContext] = useState("");
  const [savingContext, setSavingContext] = useState(false);
  const [contextSaved, setContextSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [currentTheme, setCurrentTheme] = useState("default");
  const [savingTheme, setSavingTheme] = useState(false);
  const [avatarBase64, setAvatarBase64] = useState<string | null>(null);
  const [showAvatarEditor, setShowAvatarEditor] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/user/profile")
        .then((r) => r.json())
        .then((d) => {
          setData(d);
          setAiContext(d.aiContext ?? "");
          setLoading(false);
        });
      fetch("/api/user/share")
        .then((r) => r.json())
        .then((d) => setShareToken(d.token ?? null));
      fetch("/api/user/achievements")
        .then((r) => r.ok ? r.json() : { achievements: [] })
        .then((d) => {
          const list = (d.achievements ?? []) as (Achievement & { unlocked: boolean })[];
          setUnlockedIds(list.filter((a) => a.unlocked).map((a) => a.id));
        })
        .catch(() => {});
      fetch("/api/user/theme")
        .then((r) => r.json())
        .then((d) => setCurrentTheme(d.theme ?? "default"))
        .catch(() => {});
      fetch("/api/user/profile")
        .then((r) => r.json())
        .then((d) => setAvatarBase64(d.user?.avatarBase64 ?? null))
        .catch(() => {});
    }
  }, [status]);

  async function generateShareLink() {
    setShareLoading(true);
    const res = await fetch("/api/user/share", { method: "POST" });
    const d = await res.json();
    setShareToken(d.token);
    setShareLoading(false);
  }

  async function revokeShareLink() {
    await fetch("/api/user/share", { method: "DELETE" });
    setShareToken(null);
  }

  async function copyLink() {
    const url = `${window.location.origin}/share/${shareToken}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleThemeChange(theme: string) {
    setSavingTheme(true);
    applyTheme(theme);
    setCurrentTheme(theme);
    await fetch("/api/user/theme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme }),
    });
    setSavingTheme(false);
  }

  async function saveContext() {
    setSavingContext(true);
    await fetch("/api/user/ai-context", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ context: aiContext }),
    });
    setSavingContext(false);
    setContextSaved(true);
    setTimeout(() => setContextSaved(false), 2000);
  }

  if (loading || !data || !data.user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  const level = getLevel(data.stats.totalXP);
  const xpForNext = getXPForNextLevel(level);
  const xpInLevel = getXPInCurrentLevel(data.stats.totalXP);
  const xpProgress = xpInLevel;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      {/* HEADER */}
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px" }}>
            <ArrowLeft size={18} /> Wróć
          </Link>
          <span className="font-black text-lg">Profil</span>
          <div className="flex items-center gap-2">
            <Link href="/stats" className="nb-btn nb-btn-ghost" style={{ padding: "6px 10px" }} title="Statystyki">
              <BarChart2 size={16} />
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="nb-btn nb-btn-ghost"
              style={{ padding: "6px 10px" }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* USER CARD */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => setShowAvatarEditor((v) => !v)}
              className="flex-shrink-0 flex items-center justify-center text-2xl font-black"
              title="Zmień avatar"
              style={{
                width: 64, height: 64, borderRadius: "16px",
                backgroundColor: "#FFE500", border: "3px solid #000",
                boxShadow: "3px 3px 0px #000", cursor: "pointer", overflow: "hidden",
              }}
            >
              {avatarBase64?.startsWith("emoji:") ? (
                <span>{avatarBase64.slice(6)}</span>
              ) : avatarBase64 ? (
                <img src={avatarBase64} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                data.user.name?.[0]?.toUpperCase() ?? data.user.email[0].toUpperCase()
              )}
            </button>
            <div>
              <h2 className="text-xl font-black">{data.user.name ?? "Anonim"}</h2>
              <p className="text-sm font-medium" style={{ color: "#555" }}>{data.user.email}</p>
              <p className="text-xs font-medium mt-1" style={{ color: "#aaa" }}>
                Dołączył/a {new Date(data.user.createdAt).toLocaleDateString("pl-PL")}
              </p>
            </div>
          </div>

          {showAvatarEditor && (
            <div className="mb-4 p-4" style={{ backgroundColor: "#f9f8e8", border: "2px solid #000", borderRadius: "8px" }}>
              <AvatarUpload
                current={avatarBase64}
                name={data.user.name ?? data.user.email}
                onSave={(v) => { setAvatarBase64(v); setShowAvatarEditor(false); }}
              />
            </div>
          )}

          {/* Level bar */}
          <div className="mb-2 flex justify-between items-center">
            <span className="font-black">Poziom {level} — {getLevelTitle(level)}</span>
            <span className="text-sm font-bold" style={{ color: "#555" }}>{xpInLevel}/{xpForNext} XP</span>
          </div>
          <div className="w-full rounded-full" style={{ height: "12px", backgroundColor: "#e0e0e0", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${xpProgress}%`, backgroundColor: "#B8FF57" }}
            />
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Zap, label: "Łączne XP", value: data.stats.totalXP, color: "#FFE500" },
            { icon: Flame, label: "Streak", value: `${data.stats.streakDays} dni`, color: "#FF6B6B" },
            { icon: CheckCircle2, label: "Ukończone", value: data.completedTasks, color: "#B8FF57" },
          ].map((stat) => (
            <div key={stat.label} className="nb-card p-4 text-center" style={{ backgroundColor: stat.color }}>
              <stat.icon size={20} strokeWidth={2.5} className="mx-auto mb-1" />
              <p className="text-2xl font-black">{stat.value}</p>
              <p className="text-xs font-bold" style={{ color: "#333" }}>{stat.label}</p>
            </div>
          ))}
        </div>

        {/* SHARE STREAK */}
        {data.stats.streakDays > 0 && (
          <div className="nb-card p-4" style={{ backgroundColor: "#fff" }}>
            <ShareStreak
              streakDays={data.stats.streakDays}
              totalXP={data.stats.totalXP}
              level={level}
              levelTitle={getLevelTitle(level)}
              name={data.user.name ?? data.user.email.split("@")[0]}
            />
          </div>
        )}

        {/* MOTYWY */}
        {(() => {
          const THEMES = [
            { id: "default", name: "Klasyczny", emoji: "☀️", preview: ["#FFFEF0", "#FFE500", "#000"], requiredLevel: 1 },
            { id: "warm",    name: "Warm",     emoji: "🍂", preview: ["#fdf6ec", "#f59e0b", "#c17f3a"], requiredLevel: 5 },
            { id: "midnight",name: "Midnight", emoji: "🌙", preview: ["#0f0f1a", "#7c6af7", "#ff6b9d"], requiredLevel: 10 },
            { id: "forest",  name: "Forest",  emoji: "🌲", preview: ["#0d1f0d", "#4ade80", "#facc15"], requiredLevel: 15 },
            { id: "neon",    name: "Neon",    emoji: "⚡", preview: ["#050510", "#00ffcc", "#ff00ff"], requiredLevel: 20 },
          ];
          return (
            <div className="nb-card p-6" style={{ backgroundColor: "var(--card)" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "var(--yellow)", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}>
                  <span style={{ fontSize: "14px" }}>🎨</span>
                </div>
                <h3 className="text-lg font-black">Motyw</h3>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {THEMES.map((t) => {
                  const isUnlocked = level >= t.requiredLevel;
                  const isActive = currentTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => isUnlocked && handleThemeChange(t.id)}
                      disabled={!isUnlocked || savingTheme}
                      title={isUnlocked ? t.name : `Odblokuj na poziomie ${t.requiredLevel}`}
                      style={{
                        border: isActive ? "3px solid #000" : "2px solid #000",
                        borderRadius: "12px",
                        padding: "8px 4px",
                        cursor: isUnlocked ? "pointer" : "default",
                        opacity: isUnlocked ? 1 : 0.45,
                        boxShadow: isActive ? "3px 3px 0px #000" : "none",
                        transform: isActive ? "translate(-1px,-1px)" : "none",
                        background: "none",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <div style={{ display: "flex", gap: "2px" }}>
                        {t.preview.map((c, i) => (
                          <div key={i} style={{ width: "10px", height: "20px", backgroundColor: c, borderRadius: "3px", border: "1px solid #00000033" }} />
                        ))}
                      </div>
                      <span style={{ fontSize: "1rem" }}>{isUnlocked ? t.emoji : "🔒"}</span>
                      <span className="font-black" style={{ fontSize: "0.55rem", lineHeight: 1.2, textAlign: "center", color: "var(--foreground)" }}>
                        {isUnlocked ? t.name : `Lv.${t.requiredLevel}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* ROZMIAR CZCIONKI */}
        {(() => {
          const FONT_SIZES = [
            { id: "small", name: "Mały", scale: "0.9", emoji: "🅰️" },
            { id: "normal", name: "Normalny", scale: "1", emoji: "🅰️" },
            { id: "large", name: "Duży", scale: "1.15", emoji: "🅰️" },
            { id: "xl", name: "XL", scale: "1.3", emoji: "🅰️" },
          ];
          const [currentSize, setCurrentSize] = useState("normal");

          useEffect(() => {
            const saved = localStorage.getItem("font-size") ?? "normal";
            setCurrentSize(saved);
            applyFontSize(saved);
          }, []);

          function applyFontSize(size: string) {
            const scale = FONT_SIZES.find((s) => s.id === size)?.scale ?? "1";
            document.documentElement.style.setProperty("--font-scale", scale);
          }

          function handleSizeChange(size: string) {
            setCurrentSize(size);
            localStorage.setItem("font-size", size);
            applyFontSize(size);
          }

          return (
            <div className="nb-card p-6 mb-6" style={{ backgroundColor: "#fff" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#B8FF57", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}>
                  <span style={{ fontSize: "14px" }}>🅰️</span>
                </div>
                <h3 className="text-lg font-black">Rozmiar czcionki</h3>
              </div>
              <div className="flex gap-2">
                {FONT_SIZES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSizeChange(s.id)}
                    className="flex-1 nb-btn"
                    style={{
                      padding: "12px 8px",
                      backgroundColor: currentSize === s.id ? "#FFE500" : "#f0f0f0",
                      border: currentSize === s.id ? "3px solid #000" : "2px solid #ccc",
                      boxShadow: currentSize === s.id ? "3px 3px 0px #000" : "none",
                      transform: currentSize === s.id ? "translate(-1px,-1px)" : "none",
                    }}
                  >
                    <span style={{ fontSize: s.id === "small" ? "0.9rem" : s.id === "large" ? "1.15rem" : s.id === "xl" ? "1.3rem" : "1rem" }}>
                      {s.emoji}
                    </span>
                    <span className="font-black block mt-1" style={{ fontSize: "0.75rem" }}>{s.name}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs font-medium mt-3" style={{ color: "#666" }}>
                Dostępność: powiększ tekst dla lepszej czytelności. Ustawienie zapisuje się automatycznie.
              </p>
            </div>
          );
        })()}

        {/* JĘZYK */}
        <LanguageSwitcher />

        {/* ACHIEVEMENTY */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#FFE500", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
              >
                <Trophy size={16} strokeWidth={2.5} />
              </div>
              <h3 className="text-lg font-black">Odznaki</h3>
            </div>
            <span className="nb-badge" style={{ backgroundColor: unlockedIds.length === ACHIEVEMENTS.length ? "#B8FF57" : "#FFE500" }}>
              {unlockedIds.length}/{ACHIEVEMENTS.length}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {ACHIEVEMENTS.map((a) => {
              const isUnlocked = unlockedIds.includes(a.id);
              return (
                <div
                  key={a.id}
                  title={isUnlocked ? `${a.title} — ${a.description}` : "Zablokowane"}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl transition-all"
                  style={{
                    border: `2px solid ${isUnlocked ? "#000" : RARITY_COLORS[a.rarity]}`,
                    backgroundColor: isUnlocked ? a.color : "#f5f5f5",
                    boxShadow: isUnlocked ? "3px 3px 0px #000" : `2px 2px 0px ${RARITY_COLORS[a.rarity]}`,
                    opacity: isUnlocked ? 1 : 0.75,
                    transform: isUnlocked ? "translate(-1px,-1px)" : "none",
                  }}
                >
                  <span style={{ fontSize: "1.5rem" }}>{isUnlocked ? a.emoji : "🔒"}</span>
                  <span className="text-center font-black" style={{ fontSize: "0.65rem", lineHeight: 1.2 }}>
                    {isUnlocked ? a.title : "???"}
                  </span>
                  <span
                    className="font-black uppercase px-1 rounded"
                    style={{
                      fontSize: "0.6rem",
                      backgroundColor: RARITY_COLORS[a.rarity],
                      color: a.rarity === "legendary" ? "#000" : "#000",
                      border: "1px solid #000",
                      letterSpacing: "0.03em",
                    }}
                  >
                    {a.rarity}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI CONTEXT */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "#00D4FF", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              <Sparkles size={16} strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-black">Kontekst AI</h3>
          </div>
          <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>
            AI zapamięta te informacje i użyje ich przy każdej dekompozycji zadań.
            Napisz o swoich projektach, terminach, nawykach.
          </p>
          <textarea
            value={aiContext}
            onChange={(e) => setAiContext(e.target.value)}
            placeholder="np. Jestem w 3 klasie technikum. Mam projekt z Pythona do oddania w piątek. Uczę się najlepiej wieczorami. Mam problem z zaczynaniem dużych zadań..."
            rows={5}
            className="nb-input mb-4"
            style={{ resize: "vertical", fontFamily: "inherit" }}
          />
          <button
            onClick={saveContext}
            disabled={savingContext}
            className={`nb-btn w-full justify-center ${contextSaved ? "nb-btn-lime" : "nb-btn-primary"}`}
            style={{ padding: "12px" }}
          >
            {savingContext ? (
              <Loader2 size={18} className="animate-spin" />
            ) : contextSaved ? (
              <><CheckCircle2 size={18} /> Zapisano!</>
            ) : (
              <><Save size={18} /> Zapisz kontekst</>
            )}
          </button>
        </div>

        {/* RECENT TASKS */}
        {data.recentTasks.length > 0 && (
          <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
            <h3 className="text-lg font-black mb-4">Ostatnie zadania</h3>
            <div className="space-y-2">
              {data.recentTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 rounded-xl"
                  style={{ backgroundColor: "#f9f8e8", border: "2px solid #000" }}
                >
                  <span className="font-medium text-sm truncate flex-1 mr-3">{task.title}</span>
                  <span
                    className="nb-badge flex-shrink-0"
                    style={{ backgroundColor: STATUS_COLORS[task.status] ?? "#e0e0e0", fontSize: "0.7rem" }}
                  >
                    {STATUS_LABELS[task.status] ?? task.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PUSH NOTIFICATIONS */}
        <PushNotifications />

        {/* SHARE */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "#B8FF57", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
            >
              <Share2 size={16} strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-black">Udostępnij postępy</h3>
          </div>
          <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>
            Wygeneruj link dla rodzica lub nauczyciela. Widzą Twoje postępy, ale nic nie mogą zmieniać.
          </p>
          {shareToken ? (
            <>
              <div
                className="flex items-center gap-2 p-3 rounded-xl mb-3"
                style={{ backgroundColor: "#f9f8e8", border: "2px solid #000", fontSize: "0.8rem", fontFamily: "monospace", wordBreak: "break-all" }}
              >
                <span className="flex-1">{typeof window !== "undefined" ? `${window.location.origin}/share/${shareToken}` : `/share/${shareToken}`}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={copyLink} className={`nb-btn flex-1 justify-center ${copied ? "nb-btn-lime" : "nb-btn-primary"}`} style={{ padding: "10px" }}>
                  {copied ? <><CheckCircle2 size={16} /> Skopiowano!</> : <><Copy size={16} /> Kopiuj link</>}
                </button>
                <button onClick={generateShareLink} className="nb-btn nb-btn-ghost" style={{ padding: "10px" }} title="Generuj nowy link">
                  <RefreshCw size={16} />
                </button>
                <button onClick={revokeShareLink} className="nb-btn nb-btn-ghost" style={{ padding: "10px" }} title="Usuń link">
                  <Trash2 size={16} />
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={generateShareLink}
              disabled={shareLoading}
              className="nb-btn nb-btn-primary w-full justify-center"
              style={{ padding: "12px" }}
            >
              {shareLoading ? <Loader2 size={18} className="animate-spin" /> : <><Share2 size={18} /> Generuj link</>}
            </button>
          )}
        </div>

        {/* IMPORT / EXPORT */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <h3 className="text-lg font-black mb-1">Import / Export danych</h3>
          <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>
            Eksportuj wszystkie swoje zadania jako JSON lub zaimportuj z pliku.
          </p>
          <div className="flex gap-3 flex-wrap mb-3">
            <a
              href="/api/user/export"
              download
              className="nb-btn nb-btn-primary flex-1 justify-center"
              style={{ padding: "10px", fontSize: "0.9rem" }}
            >
              ⬇ Eksportuj JSON
            </a>
            <a
              href="/api/user/export-pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="nb-btn nb-btn-ghost flex-1 justify-center"
              style={{ padding: "10px", fontSize: "0.9rem" }}
            >
              📄 Eksportuj PDF
            </a>
            <label
              className="nb-btn nb-btn-ghost flex-1 justify-center cursor-pointer"
              style={{ padding: "10px", fontSize: "0.9rem" }}
            >
              ⬆ Importuj JSON
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setImporting(true);
                  setImportResult(null);
                  try {
                    const text = await file.text();
                    const json = JSON.parse(text);
                    const res = await fetch("/api/user/import", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(json),
                    });
                    const d = await res.json();
                    setImportResult(d.error ? `Błąd: ${d.error}` : `✓ Zaimportowano ${d.imported} zadań`);
                  } catch {
                    setImportResult("Błąd parsowania pliku JSON.");
                  } finally {
                    setImporting(false);
                    e.target.value = "";
                  }
                }}
              />
              {importing && <span style={{ marginLeft: 6 }}>…</span>}
            </label>
          </div>
          {importResult && (
            <p className="text-sm font-black" style={{ color: importResult.startsWith("✓") ? "#22c55e" : "#FF6B6B" }}>
              {importResult}
            </p>
          )}
        </div>

        <div className="nb-card p-6" style={{ backgroundColor: "#fff", borderColor: "#FF6B6B" }}>
          <h3 className="text-lg font-black mb-1" style={{ color: "#FF6B6B" }}>Strefa zagrożenia</h3>
          <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>
            Usunięcie konta jest <strong>nieodwracalne</strong>. Wszystkie dane zostaną trwale usunięte.
          </p>
          {!deleteConfirm ? (
            <button
              onClick={() => setDeleteConfirm(true)}
              className="nb-btn w-full justify-center"
              style={{ padding: "10px", backgroundColor: "#fff", border: "2px solid #FF6B6B", color: "#FF6B6B", fontWeight: 900 }}
            >
              <Trash2 size={16} /> Usuń konto
            </button>
          ) : (
            <div
              className="p-4 rounded-xl"
              style={{ backgroundColor: "#fff0f0", border: "2px solid #FF6B6B" }}
            >
              <p className="text-sm font-black mb-3" style={{ color: "#FF6B6B" }}>
                Na pewno? Tej operacji nie można cofnąć!
              </p>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    setDeleteLoading(true);
                    await fetch("/api/user/delete", { method: "DELETE" });
                    signOut({ callbackUrl: "/" });
                  }}
                  disabled={deleteLoading}
                  className="nb-btn flex-1 justify-center"
                  style={{ backgroundColor: "#FF6B6B", border: "2px solid #000", color: "#fff", fontWeight: 900, padding: "10px" }}
                >
                  {deleteLoading ? <Loader2 size={16} className="animate-spin" /> : <>🔴 Tak, usuń konto</>}
                </button>
                <button
                  onClick={() => setDeleteConfirm(false)}
                  className="nb-btn nb-btn-ghost"
                  style={{ padding: "10px" }}
                >
                  Anuluj
                </button>
              </div>
            </div>
          )}
        </div>

        {/* TROPHY */}
        <div className="nb-card p-6 text-center" style={{ backgroundColor: "#FFE500" }}>
          <Trophy size={32} strokeWidth={2.5} className="mx-auto mb-2" />
          <p className="font-black text-lg">Poziom {level}</p>
          <p className="font-medium" style={{ color: "#333" }}>{getLevelTitle(level)}</p>
          <p className="text-sm font-medium mt-2" style={{ color: "#555" }}>
            Jeszcze {xpForNext - xpInLevel} XP do następnego poziomu
          </p>
        </div>
      </main>
    </div>
  );
}
