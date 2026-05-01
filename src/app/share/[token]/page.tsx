import { Trophy, Flame, Zap, CheckCircle2, Clock } from "lucide-react";
import { getXPForNextLevel, getXPInCurrentLevel } from "@/lib/levels";
import { translations } from "@/lib/translations";

const t = translations.pl;

const STATUS_COLORS: Record<string, string> = {
  DONE: "#B8FF57",
  PENDING: "#FFE500",
  IN_PROGRESS: "#00D4FF",
  SKIPPED: "#e0e0e0",
};

const STATUS_LABELS: Record<string, string> = {
  DONE: t.share.statusDone,
  PENDING: t.share.statusPending,
  IN_PROGRESS: t.share.statusInProgress,
  SKIPPED: t.share.statusSkipped,
};

type Task = {
  id: string;
  title: string;
  status: string;
  updatedAt: string;
  totalSteps: number;
  doneSteps: number;
};

type ShareData = {
  name: string;
  totalXP: number;
  level: number;
  levelTitle: string;
  streakDays: number;
  recentTasks: Task[];
};

async function getShareData(token: string): Promise<ShareData | null> {
  try {
    const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/share/${token}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function SharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const data = await getShareData(token);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="nb-card p-10 text-center max-w-sm">
          <div className="text-5xl mb-4">😵</div>
          <h1 className="text-2xl font-black mb-2">{t.share.expired}</h1>
          <p className="font-medium" style={{ color: "#555" }}>
            {t.share.expiredMessage}
          </p>
        </div>
      </div>
    );
  }

  const xpForNext = getXPForNextLevel(data.level);
  const xpInLevel = getXPInCurrentLevel(data.totalXP);
  const xpProgress = xpInLevel;

  return (
    <div className="min-h-screen bg-background">
      {/* HEADER */}
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFE500" }} className="py-4">
        <div className="max-w-2xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-lg"
              style={{ backgroundColor: "#000", color: "#FFE500", border: "3px solid #000" }}
            >
              Q
            </div>
            <span className="font-black">Questly</span>
          </div>
          <span className="nb-badge" style={{ backgroundColor: "#000", color: "#FFE500" }}>
            {t.share.publicView}
          </span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* USER CARD */}
        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black"
              style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}
            >
              {data.name[0]?.toUpperCase() ?? "?"}
            </div>
            <div>
              <h1 className="text-2xl font-black">{data.name}</h1>
              <p className="font-bold" style={{ color: "#555" }}>{t.share.level} {data.level} — {data.levelTitle}</p>
            </div>
          </div>

          {/* XP Bar */}
          <div className="mb-2 flex justify-between">
            <span className="text-sm font-bold">{t.share.progressToLevel.replace("{level}", String(data.level + 1))}</span>
            <span className="text-sm font-bold">{xpInLevel}/{xpForNext} XP</span>
          </div>
          <div className="w-full rounded-full" style={{ height: "14px", backgroundColor: "#e0e0e0", border: "3px solid #000", boxShadow: "2px 2px 0px #000" }}>
            <div
              className="h-full rounded-full"
              style={{ width: `${xpProgress}%`, backgroundColor: "#B8FF57", transition: "width 0.5s ease" }}
            />
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Zap, label: t.share.totalXP, value: data.totalXP, color: "#FFE500" },
            { icon: Flame, label: t.share.streak, value: `${data.streakDays}d`, color: "#FF6B6B" },
            { icon: Trophy, label: t.share.levelLabel, value: data.level, color: "#B8FF57" },
          ].map((stat) => (
            <div key={stat.label} className="nb-card p-4 text-center" style={{ backgroundColor: stat.color }}>
              <stat.icon size={20} strokeWidth={2.5} className="mx-auto mb-1" />
              <p className="text-2xl font-black">{stat.value}</p>
              <p className="text-xs font-bold" style={{ color: "#333" }}>{stat.label}</p>
            </div>
          ))}
        </div>

        {/* RECENT TASKS */}
        {data.recentTasks.length > 0 && (
          <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
            <h2 className="text-lg font-black mb-4">{t.share.recentActivity}</h2>
            <div className="space-y-3">
              {data.recentTasks.map((task) => (
                <div key={task.id} className="p-4 rounded-xl" style={{ backgroundColor: "#f9f8e8", border: "2px solid #000" }}>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <p className="font-bold text-sm leading-tight flex-1">{task.title}</p>
                    <span
                      className="nb-badge flex-shrink-0"
                      style={{ backgroundColor: STATUS_COLORS[task.status] ?? "#e0e0e0", fontSize: "0.7rem" }}
                    >
                      {STATUS_LABELS[task.status] ?? task.status}
                    </span>
                  </div>
                  {task.totalSteps > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 rounded-full" style={{ height: "6px", backgroundColor: "#e0e0e0", border: "1.5px solid #000" }}>
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(task.doneSteps / task.totalSteps) * 100}%`, backgroundColor: "#B8FF57" }}
                        />
                      </div>
                      <span className="text-xs font-bold" style={{ color: "#555" }}>
                        {task.doneSteps}/{task.totalSteps}
                      </span>
                    </div>
                  )}
                  <p className="text-xs font-medium mt-2 flex items-center gap-1" style={{ color: "#aaa" }}>
                    <Clock size={11} />
                    {new Date(task.updatedAt).toLocaleDateString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="nb-card p-6 text-center" style={{ backgroundColor: "#000" }}>
          <p className="font-black text-lg mb-1" style={{ color: "#FFE500" }}>{t.share.ctaTitle}</p>
          <p className="text-sm font-medium mb-4" style={{ color: "#aaa" }}>
            {t.share.ctaSubtitle}
          </p>
          <a
            href="/register"
            className="nb-btn nb-btn-primary"
            style={{ display: "inline-flex" }}
          >
            {t.share.ctaButton} <CheckCircle2 size={16} />
          </a>
        </div>
      </main>
    </div>
  );
}
