"use client";

import { useState, useEffect, useCallback } from "react";
import { Clock, ChevronRight, Loader2, X, Calendar } from "lucide-react";

interface QueuedTask {
  id: string;
  title: string;
  priority: string;
  scheduledFor: string | null;
  createdAt: string;
}

export function TaskQueue() {
  const [queue, setQueue] = useState<QueuedTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activating, setActivating] = useState<string | null>(null);

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tasks/queue");
      if (res.ok) {
        const data = await res.json();
        setQueue(data);
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  async function activateTask(taskId: string) {
    setActivating(taskId);
    try {
      const res = await fetch(`/api/tasks/queue/${taskId}/activate`, { method: "POST" });
      if (res.ok) {
        setQueue((prev) => prev.filter((t) => t.id !== taskId));
      }
    } finally {
      setActivating(null);
    }
  }

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  const forToday = queue.filter((t) => !t.scheduledFor || t.scheduledFor === today);
  const forTomorrow = queue.filter((t) => t.scheduledFor === tomorrow);
  const forLater = queue.filter((t) => t.scheduledFor && t.scheduledFor > tomorrow);

  const count = queue.length;

  if (count === 0 && !expanded) return null;

  return (
    <div className="nb-card p-4 mb-4" style={{ backgroundColor: "#f9f8e8", border: "2px dashed #000" }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#FFB347", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
          >
            <Clock size={16} strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="font-black text-sm">Kolejka zadań</h3>
            <p className="text-xs font-medium" style={{ color: "#666" }}>
              {count} w kolejce
            </p>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="nb-btn nb-btn-ghost"
          style={{ padding: "4px" }}
        >
          {expanded ? <X size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      {expanded && (
        <>
          {loading ? (
            <div className="flex justify-center py-3">
              <Loader2 size={20} className="animate-spin" />
            </div>
          ) : count === 0 ? (
            <p className="text-sm font-medium text-center py-3" style={{ color: "#888" }}>
              Kolejka pusta. Dodaj zadanie "na później" z modalu dodawania.
            </p>
          ) : (
            <div className="space-y-3">
              {forToday.length > 0 && (
                <div>
                  <p className="text-xs font-black mb-2" style={{ color: "#FF6B6B" }}>⏰ NA DZIŚ</p>
                  {forToday.map((task) => (
                    <QueuedTaskItem key={task.id} task={task} activating={activating === task.id} onActivate={activateTask} />
                  ))}
                </div>
              )}

              {forTomorrow.length > 0 && (
                <div>
                  <p className="text-xs font-black mb-2" style={{ color: "#00D4FF" }}>🌅 JUTRO</p>
                  {forTomorrow.map((task) => (
                    <QueuedTaskItem key={task.id} task={task} activating={activating === task.id} onActivate={activateTask} />
                  ))}
                </div>
              )}

              {forLater.length > 0 && (
                <div>
                  <p className="text-xs font-black mb-2" style={{ color: "#c084fc" }}>📅 PÓŹNIEJ</p>
                  {forLater.map((task) => (
                    <QueuedTaskItem key={task.id} task={task} activating={activating === task.id} onActivate={activateTask} />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function QueuedTaskItem({
  task,
  activating,
  onActivate,
}: {
  task: QueuedTask;
  activating: boolean;
  onActivate: (id: string) => void;
}) {
  const priorityColors: Record<string, string> = {
    URGENT: "#FF6B6B",
    HIGH: "#FFB347",
    NORMAL: "#FFE500",
    LOW: "#e0e0e0",
  };

  return (
    <div
      className="flex items-center justify-between p-2 rounded-lg mb-1"
      style={{ backgroundColor: "#fff", border: "1px solid #ccc" }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-xs font-bold px-1 rounded" style={{ backgroundColor: priorityColors[task.priority] || "#e0e0e0" }}>
          {task.priority[0]}
        </span>
        <span className="text-sm font-medium truncate">{task.title}</span>
      </div>
      <button
        onClick={() => onActivate(task.id)}
        disabled={activating}
        className="nb-btn nb-btn-primary flex-shrink-0"
        style={{ padding: "4px 8px", fontSize: "0.7rem" }}
      >
        {activating ? <Loader2 size={12} className="animate-spin" /> : "Aktywuj"}
      </button>
    </div>
  );
}
