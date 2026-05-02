"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Plus, Zap, Flame, Menu, Timer, CheckCircle2, LogOut, Trophy, TrendingUp, CalendarDays, Users, Send, Bell, Trash2, Star, Sparkles, MessageSquare, LayoutList, Inbox, FolderOpen, NotebookPen, Medal, Target } from "lucide-react";
import { QuestlyLogo } from "@/components/QuestlyLogo";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";
import type { UserStatsState } from "@/hooks/useUserStats";
import { TimerDisplay } from "./TimerDisplay";
import type { TimerState } from "@/hooks/useTimer";
import { useLanguage } from "@/lib/i18n";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

interface HeaderProps {
  session: Session | null;
  stats: UserStatsState;
  timer: TimerState;
  showTimer: boolean;
  currentStepExists: boolean;
  onAddTask: () => void;
  onFocusMode: () => void;
  onUltraFocus: () => void;
  onToggleTimer: () => void;
  onCheckin: () => void;
  onDailyPlan: () => void;
  onBodyDouble: () => void;
  onBuddyNudge: () => void;
  onAIChat: () => void;
  onReview: () => void;
  onShortcuts: () => void;
  onFeedback: () => void;
  onShutdown: () => void;
  onBrainMode: () => void;
  onFreeze: () => void;
  timerActions: {
    setPreset: (min: number) => void;
    toggle: () => void;
    pause: () => void;
    close: () => void;
  };
}

const NAV_ITEMS_BASE = [
  { key: "navAllTasks" as const, href: "/all-tasks", icon: LayoutList },
  { key: "navInbox" as const, href: "/inbox", icon: Inbox },
  { key: "navNotes" as const, href: "/notes", icon: NotebookPen },
  { key: "navProjects" as const, href: "/projects", icon: FolderOpen },
  { key: "navHistory" as const, href: "/history", icon: CheckCircle2 },
  { key: "navStats" as const, href: "/stats", icon: TrendingUp },
  { key: "navLeaderboard" as const, href: "/leaderboard", icon: Trophy },
  { key: "navAchievements" as const, href: "/achievements", icon: Medal },
  { key: "navGoals" as const, href: "/goals", icon: Target },
  { key: "navAccountability" as const, href: "/accountability", icon: Users },
  { key: "navCalendar" as const, href: "/calendar", icon: CalendarDays },
  { key: "navHabits" as const, href: "/habits", icon: Flame },
  { key: "navWeeklyReport" as const, href: "/weekly-report", icon: Sparkles },
  { key: "navTrash" as const, href: "/trash", icon: Trash2 },
];

export function Header({
  session,
  stats,
  timer,
  showTimer,
  currentStepExists,
  onAddTask,
  onFocusMode,
  onUltraFocus,
  onToggleTimer,
  onCheckin,
  onDailyPlan,
  onBodyDouble,
  onBuddyNudge,
  onAIChat,
  onReview,
  onShortcuts,
  onFeedback,
  onShutdown,
  onBrainMode,
  onFreeze,
  timerActions,
}: HeaderProps) {
  const { t } = useLanguage();
  const navItems = NAV_ITEMS_BASE.map((item) => ({ ...item, label: t[item.key] }));
  return (
    <header
      style={{ borderBottom: "3px solid #000", backgroundColor: "var(--background)" }}
      className="sticky top-0 z-40"
    >
      <div className="w-full px-6 py-3 flex items-center gap-4">
        {/* Logo */}
        <a href="/" aria-label="Strona główna Questly" className="flex-1" style={{ textDecoration: "none", color: "inherit" }}>
          <QuestlyLogo size="md" />
        </a>

        {/* Stats — center */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 nb-badge" style={{ backgroundColor: "#FFE500" }}>
            <Zap size={14} strokeWidth={2.5} />
            <span>{stats.totalXP} XP</span>
          </div>

          <TimerDisplay
            timer={timer}
            visible={showTimer}
            onSelectPreset={timerActions.setPreset}
            onToggle={timerActions.toggle}
            onPause={timerActions.pause}
            onClose={timerActions.close}
          />

          <div className="flex items-center gap-1 nb-badge" style={{ backgroundColor: "#FF6B6B" }}>
            <Flame size={14} strokeWidth={2.5} />
            <span>{stats.streakDays}d</span>
          </div>

          {stats.streakDays > 0 && (
            <button
              onClick={() => !stats.freezeActive && stats.totalXP >= 50 && onFreeze()}
              disabled={stats.freezeActive || stats.totalXP < 50}
              title={stats.freezeActive ? "Freeze aktywny!" : stats.totalXP < 50 ? "Za mało XP (50 XP)" : "Wydaj 50 XP — chroń passę"}
              className="nb-badge"
              style={{
                backgroundColor: stats.freezeActive ? "#b57bee" : "#e0e0e0",
                cursor: stats.freezeActive || stats.totalXP < 50 ? "default" : "pointer",
                opacity: stats.totalXP < 50 && !stats.freezeActive ? 0.5 : 1,
                border: "2px solid #000",
                gap: "4px",
              }}
            >
              <span style={{ fontSize: "13px" }}>🛡️</span>
              <span style={{ fontSize: "11px", fontWeight: 900 }}>{stats.freezeActive ? "ON" : "50 XP"}</span>
            </button>
          )}
        </div>

        {/* Nav — right */}
        <div className="flex items-center gap-1 flex-1 justify-end">
          {/* Primary actions */}
          <HeaderButton icon={<Plus size={20} />} label={t.newTask} onClick={onAddTask} highlight />
          <HeaderButton
            icon={<Zap size={18} />}
            label="Focus Mode"
            onClick={onFocusMode}
            disabled={!currentStepExists}
          />
          <HeaderButton
            icon={<span style={{ fontSize: "16px" }}>🎯</span>}
            label="Ultra Focus"
            onClick={onUltraFocus}
            disabled={!currentStepExists}
          />
          <HeaderButton
            icon={<Timer size={18} />}
            label="Timer"
            onClick={onToggleTimer}
            active={showTimer}
          />
          <HeaderButton icon={<CheckCircle2 size={18} />} label="Check-in" onClick={onCheckin} />

          {/* Theme Switcher */}
          <ThemeSwitcher />

          {/* Separator */}
          <div style={{ width: "1px", height: "24px", backgroundColor: "#00000022", margin: "0 4px" }} />

          {/* Profile */}
          <a
            href="/profile"
            title="Profil"
            className="flex items-center justify-center rounded-lg font-black"
            style={{
              width: "36px",
              height: "36px",
              backgroundColor: "#000",
              color: "#FFE500",
              border: "2px solid #000",
              boxShadow: "2px 2px 0 #000",
              fontSize: "15px",
              flexShrink: 0,
              textDecoration: "none",
            }}
          >
            {session?.user?.name?.[0]?.toUpperCase() ?? session?.user?.email?.[0]?.toUpperCase() ?? "?"}
          </a>

          {/* Menu */}
          <HeaderMenu
            t={t}
            navItems={navItems}
            onDailyPlan={onDailyPlan}
            onBodyDouble={onBodyDouble}
            onBuddyNudge={onBuddyNudge}
            onAIChat={onAIChat}
            onReview={onReview}
            onShortcuts={onShortcuts}
            onFeedback={onFeedback}
            onShutdown={onShutdown}
            onBrainMode={onBrainMode}
          />
        </div>
      </div>
    </header>
  );
}

function HeaderButton({
  icon,
  label,
  onClick,
  highlight,
  disabled,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  highlight?: boolean;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="flex items-center justify-center rounded-lg"
      style={{
        width: "36px",
        height: "36px",
        flexShrink: 0,
        backgroundColor: highlight ? "#FFE500" : active ? "#00D4FF" : "transparent",
        border: highlight ? "2px solid #000" : "2px solid transparent",
        boxShadow: highlight ? "2px 2px 0 #000" : "none",
        opacity: disabled ? 0.35 : 1,
        cursor: disabled ? "default" : "pointer",
        color: "var(--foreground)",
      }}
    >
      {icon}
    </button>
  );
}

function HeaderMenu({
  t,
  navItems,
  onDailyPlan,
  onBodyDouble,
  onBuddyNudge,
  onAIChat,
  onReview,
  onShortcuts,
  onFeedback,
  onShutdown,
  onBrainMode,
}: {
  t: ReturnType<typeof useLanguage>["t"];
  navItems: { key: string; href: string; icon: React.ElementType; label: string }[];
  onDailyPlan: () => void;
  onBodyDouble: () => void;
  onBuddyNudge: () => void;
  onAIChat: () => void;
  onReview: () => void;
  onShortcuts: () => void;
  onFeedback: () => void;
  onShutdown: () => void;
  onBrainMode: () => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  // Close on outside click or focus leaving the menu
  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent | FocusEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("focusin", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
    };
  }, [open]);

  // Keyboard navigation inside the menu
  function handleMenuKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const items = Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")
      ?? []);
      if (!items.length) return;
      const current = document.activeElement as HTMLElement;
      const idx = items.indexOf(current);
      const next = e.key === "ArrowDown"
        ? items[(idx + 1) % items.length]
        : items[(idx - 1 + items.length) % items.length];
      next?.focus();
    }
    if (e.key === "Home") {
      e.preventDefault();
      const first = menuRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])");
      first?.focus();
    }
    if (e.key === "End") {
      e.preventDefault();
      const all = menuRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      all?.[all.length - 1]?.focus();
    }
  }

  // Focus first item when menu opens
  useEffect(() => {
    if (open) {
      const first = menuRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])");
      first?.focus();
    }
  }, [open]);

  function handleItemClick(fn: () => void) {
    fn();
    close();
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        title={t.menuMore}
        aria-label={t.menuMore}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="header-menu"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-center rounded-lg"
        style={{
          width: "36px",
          height: "36px",
          border: open ? "2px solid #000" : "2px solid transparent",
          backgroundColor: open ? "var(--muted, #f5f4e0)" : "transparent",
          color: "var(--foreground)",
          cursor: "pointer",
        }}
      >
        <Menu size={20} aria-hidden="true" />
      </button>

      {open && (
        <div
          id="header-menu"
          ref={menuRef}
          role="menu"
          aria-label="Główne menu nawigacji"
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 top-full mt-2 z-50 rounded-xl py-1"
          style={{
            backgroundColor: "var(--card, #fff)",
            border: "2px solid #000",
            boxShadow: "4px 4px 0 #000",
            minWidth: "180px",
          }}
        >
          <MenuItem role="menuitem" icon={<Zap size={16} aria-hidden="true" />} label={t.menuDailyPlan} onClick={() => handleItemClick(onDailyPlan)} />
          <MenuItem role="menuitem" icon={<Users size={16} aria-hidden="true" />} label={t.menuWorkTogether} onClick={() => handleItemClick(onBodyDouble)} />
          <MenuItem role="menuitem" icon={<Bell size={16} aria-hidden="true" />} label="Buddy Nudge" onClick={() => handleItemClick(onBuddyNudge)} />
          <MenuItem role="menuitem" icon={<Send size={16} aria-hidden="true" />} label={t.menuAIChat} onClick={() => handleItemClick(onAIChat)} />
          <MenuItem role="menuitem" icon={<span aria-hidden="true" style={{ fontSize: "14px" }}>🧠</span>} label="Brain Mode" onClick={() => handleItemClick(onBrainMode)} />
          <MenuItem role="menuitem" icon={<span aria-hidden="true" style={{ fontSize: "14px" }}>🌙</span>} label={t.menuShutdown} onClick={() => handleItemClick(onShutdown)} />

          <div role="separator" style={{ borderTop: "1px solid #eee", margin: "4px 0" }} />

          {navItems.map((item) => (
            <MenuItem key={item.key} role="menuitem" icon={<item.icon size={16} aria-hidden="true" />} label={item.label} href={item.href} />
          ))}

          <div role="separator" style={{ borderTop: "1px solid #eee", margin: "4px 0" }} />

          <MenuItem role="menuitem" icon={<Star size={16} aria-hidden="true" />} label={t.menuReview} onClick={() => handleItemClick(onReview)} />
          <MenuItem role="menuitem" icon={<MessageSquare size={16} aria-hidden="true" />} label={t.menuFeedback} onClick={() => handleItemClick(onFeedback)} />
          <MenuItem role="menuitem" icon={<span aria-hidden="true" style={{ fontSize: "14px", fontWeight: 900 }}>?</span>} label={t.menuShortcuts} onClick={() => handleItemClick(onShortcuts)} />
          <MenuItem role="menuitem" icon={<LogOut size={16} aria-hidden="true" />} label={t.logout} danger onClick={() => signOut({ callbackUrl: "/" })} />
        </div>
      )}
    </div>
  );
}

function MenuItem({
  icon,
  label,
  href,
  onClick,
  danger,
  role,
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
  role?: string;
}) {
  const style: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "8px 16px",
    width: "100%",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 700,
    color: danger ? "#FF6B6B" : "var(--foreground, #000)",
    textDecoration: "none",
  };

  if (href) {
    return (
      <a href={href} role={role} style={style}>
        {icon}
        {label}
      </a>
    );
  }

  return (
    <button onClick={onClick} role={role} style={style}>
      {icon}
      {label}
    </button>
  );
}
