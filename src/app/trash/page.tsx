"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, RotateCcw, Trash2, Loader2 } from "lucide-react";
import Link from "next/link";

type Task = { id: string; title: string; deletedAt: string; priority: string; subtasks: { id: string }[] };

export default function TrashPage() {
  const { status } = useSession();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);
  const [emptyConfirm, setEmptyConfirm] = useState(false);
  const [emptying, setEmptying] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/tasks/trash")
      .then((r) => r.json())
      .then(setTasks)
      .catch((error) => {
        console.error("Failed to fetch trash tasks:", error);
        setTasks([]);
      })
      .finally(() => setLoading(false));
  }, [status]);

  async function restore(taskId: string) {
    setActing(taskId);
    await fetch("/api/tasks/restore", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId }),
    });
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setActing(null);
  }

  async function destroy(taskId: string) {
    setActing(taskId);
    await fetch("/api/tasks/trash", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId }),
    });
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setActing(null);
  }

  async function emptyTrash() {
    setEmptying(true);
    await fetch("/api/tasks/trash", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
    setTasks([]);
    setEmptyConfirm(false);
    setEmptying(false);
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "8px" }}>
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl font-black flex-1">Kosz zadań</h1>
          <span className="nb-badge" style={{ backgroundColor: "#FF6B6B" }}>{tasks.length}</span>
          {tasks.length > 0 && (
            emptyConfirm ? (
              <div className="flex gap-2 items-center">
                <span className="text-xs font-bold" style={{ color: "#555" }}>Na pewno?</span>
                <button
                  onClick={emptyTrash}
                  disabled={emptying}
                  className="nb-btn"
                  style={{ padding: "5px 10px", fontSize: "0.8rem", backgroundColor: "#FF6B6B", border: "2px solid #000", fontWeight: 900 }}
                >
                  {emptying ? <Loader2 size={12} className="animate-spin" /> : "Tak, opróżnij"}
                </button>
                <button onClick={() => setEmptyConfirm(false)} className="nb-btn nb-btn-ghost" style={{ padding: "5px 8px", fontSize: "0.8rem" }}>Anuluj</button>
              </div>
            ) : (
              <button
                onClick={() => setEmptyConfirm(true)}
                className="nb-btn nb-btn-ghost"
                style={{ padding: "6px 10px", fontSize: "0.8rem", color: "#FF6B6B" }}
              >
                <Trash2 size={14} /> Opróżnij kosz
              </button>
            )
          )}
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-8">

        {loading && (
          <div className="text-center py-16">
            <Loader2 size={32} className="animate-spin mx-auto" style={{ color: "#888" }} />
          </div>
        )}

        {!loading && tasks.length === 0 && (
          <div className="nb-card p-10 text-center" style={{ backgroundColor: "#fff" }}>
            <div className="text-5xl mb-3">🗑️</div>
            <p className="font-black text-lg mb-1">Kosz jest pusty</p>
            <p className="text-sm font-medium" style={{ color: "#888" }}>Usunięte zadania pojawiają się tutaj przez 30 dni.</p>
          </div>
        )}

        <div className="space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="nb-card p-4" style={{ backgroundColor: "#fff" }}>
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <p className="font-black">{task.title}</p>
                  <p className="text-xs font-medium mt-1" style={{ color: "#888" }}>
                    Usunięto {new Date(task.deletedAt).toLocaleDateString("pl-PL")} · {task.subtasks.length} kroków
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => restore(task.id)}
                    disabled={acting === task.id}
                    className="nb-btn nb-btn-ghost"
                    style={{ padding: "6px 10px", fontSize: "0.8rem" }}
                    title="Przywróć"
                  >
                    {acting === task.id ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
                  </button>
                  <button
                    onClick={() => destroy(task.id)}
                    disabled={acting === task.id}
                    className="nb-btn"
                    style={{ padding: "6px 10px", fontSize: "0.8rem", backgroundColor: "#FF6B6B", border: "2px solid #000" }}
                    title="Usuń na zawsze"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {tasks.length > 0 && (
          <p className="text-xs font-medium mt-6 text-center" style={{ color: "#aaa" }}>
            Zadania w koszu są automatycznie usuwane po 30 dniach.
          </p>
        )}
      </div>
    </div>
  );
}
