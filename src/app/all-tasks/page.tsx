"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, CheckCircle2, Trash2, Search, LayoutList, Columns3, GripVertical } from "lucide-react";
import { api, APIError } from "@/lib/api/client";
import type { Task } from "@/types/entities";
import { DndContext, useDraggable, useDroppable, type DragEndEvent, TouchSensor, MouseSensor, useSensor, useSensors } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { PRIORITY_COLORS, PRIORITY_LABELS } from "@/lib/constants";
const STATUS_LABELS: Record<string, string> = {
  PENDING: "Do zrobienia",
  IN_PROGRESS: "W toku",
  DONE: "Ukończone",
  SKIPPED: "Pominięte",
};

function TaskCard({ task, editingId, editTitle, setEditTitle, onStartEdit, onSaveEdit, onCancelEdit, onStatusChange, onDelete }: {
  task: Task;
  editingId: string | null;
  editTitle: string;
  setEditTitle: (v: string) => void;
  onStartEdit: (t: Task) => void;
  onSaveEdit: (id: string) => void;
  onCancelEdit: () => void;
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div
      className="nb-card p-4"
      style={{
        backgroundColor: "#fff",
        borderLeft: `5px solid ${PRIORITY_COLORS[task.priority]}`,
        opacity: task.status === "DONE" || task.status === "SKIPPED" ? 0.65 : 1,
      }}
    >
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          {editingId === task.id ? (
            <input
              autoFocus
              className="nb-input w-full font-black"
              style={{ fontSize: "1rem", padding: "4px 8px" }}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onSaveEdit(task.id);
                if (e.key === "Escape") onCancelEdit();
              }}
              onBlur={() => onSaveEdit(task.id)}
            />
          ) : (
            <button
              className="w-full text-left"
              style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
              onClick={() => onStartEdit(task)}
              title="Kliknij aby edytować"
            >
              <p className="font-black text-base truncate">{task.title}</p>
            </button>
          )}
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {task.tags?.[0] && <span className="text-xs font-bold" style={{ color: "#888" }}>#{task.tags[0]}</span>}
            {task.dueDate && (
              <span className="text-xs font-bold" style={{ color: "#888" }}>
                📅 {new Date(task.dueDate).toLocaleDateString("pl-PL", { day: "numeric", month: "short" })}
              </span>
            )}
            {task.recurringRule && <span className="text-xs font-bold" style={{ color: "#b57bee" }}>🔁 {task.recurringRule}</span>}
            {task.subtasks.length > 0 && (
              <span className="text-xs font-bold" style={{ color: "#555" }}>
                {task.subtasks.filter((s) => s.status === "DONE").length}/{task.subtasks.length} kroków
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value)}
            className="nb-input"
            style={{ fontSize: "0.75rem", padding: "4px 8px" }}
          >
            {Object.entries(STATUS_LABELS).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
          <button onClick={() => onDelete(task.id)} className="nb-btn nb-btn-ghost" style={{ padding: "6px", color: "#FF6B6B" }} title="Usuń zadanie">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

const KANBAN_COLUMNS = [
  { status: "PENDING",     label: "Do zrobienia", color: "#e0e0e0" },
  { status: "IN_PROGRESS", label: "W toku",        color: "#00D4FF" },
  { status: "DONE",        label: "Ukończone",     color: "#B8FF57" },
  { status: "SKIPPED",     label: "Pominięte",     color: "#FFB347" },
];

// Draggable Task Card for Kanban
function DraggableTaskCard({ task, onStatusChange, onDelete }: { task: Task; onStatusChange: (id: string, status: string) => void; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    cursor: "grab",
  };

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className="nb-card p-3"
      style={{
        ...style,
        backgroundColor: "#fff",
        borderLeft: `4px solid ${PRIORITY_COLORS[task.priority]}`,
      }}
    >
      <div className="flex items-start gap-2">
        <GripVertical size={14} style={{ color: "#ccc", marginTop: "2px", flexShrink: 0 }} />
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm mb-1 line-clamp-2">{task.title}</p>
          <div className="flex items-center justify-between gap-1 flex-wrap">
            <span className="nb-badge" style={{ backgroundColor: PRIORITY_COLORS[task.priority], fontSize: "0.6rem" }}>
              {PRIORITY_LABELS[task.priority]}
            </span>
            {task.dueDate && (
              <span className="text-xs font-bold" style={{ color: "#888" }}>
                📅 {new Date(task.dueDate).toLocaleDateString("pl-PL", { day: "numeric", month: "short" })}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#FF6B6B", padding: "2px" }}
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}

// Droppable Column for Kanban
function DroppableColumn({ col, tasks, onStatusChange, onDelete }: { col: typeof KANBAN_COLUMNS[0]; tasks: Task[]; onStatusChange: (id: string, status: string) => void; onDelete: (id: string) => void }) {
  const { setNodeRef, isOver } = useDroppable({
    id: col.status,
    data: { status: col.status },
  });

  return (
    <div
      className="flex-shrink-0 flex flex-col rounded-2xl"
      style={{
        width: "280px",
        backgroundColor: isOver ? "#e8e6d8" : "#f5f4e8",
        border: "2px solid #000",
        boxShadow: "3px 3px 0 #000",
        transition: "background-color 0.2s",
      }}
    >
      {/* Column header */}
      <div
        className="flex items-center justify-between px-4 py-3 rounded-t-xl"
        style={{ backgroundColor: col.color, borderBottom: "2px solid #000" }}
      >
        <span className="font-black text-sm">{col.label}</span>
        <span
          className="font-black text-xs rounded-full w-6 h-6 flex items-center justify-center"
          style={{ backgroundColor: "#000", color: col.color }}
        >
          {tasks.length}
        </span>
      </div>
      {/* Cards */}
      <div
        ref={setNodeRef}
        className="flex flex-col gap-2 p-3"
        style={{ minHeight: "200px" }}
      >
        {tasks.map((task) => (
          <DraggableTaskCard
            key={task.id}
            task={task}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
          />
        ))}
        {tasks.length === 0 && (
          <p className="text-xs font-medium text-center py-8" style={{ color: "#bbb" }}>
            {isOver ? "Upuść tutaj" : "Brak zadań"}
          </p>
        )}
      </div>
    </div>
  );
}

export default function AllTasksPage() {
  const { status } = useSession();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterStatus, setFilterStatus] = useState("active");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");

  // DnD sensors
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } })
  );

  // Handle drag end for Kanban
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as string;

    // Only update if status changed
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status !== newStatus) {
      handleStatusChange(taskId, newStatus);
    }
  }, [tasks, handleStatusChange]);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchTasks = useCallback(async () => {
    if (status !== "authenticated") return;
    setLoading(true);
    try {
      const data = await api.tasks.getAll();
      setTasks(data);
    } catch (err) {
      if (err instanceof APIError) {
        console.error("Failed to fetch tasks:", err.message);
      }
    }
    setLoading(false);
  }, [status]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  async function handleDelete(id: string) {
    try {
      await api.tasks.delete(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  }

  async function handleStatusChange(id: string, newStatus: string) {
    try {
      await api.tasks.update(id, { status: newStatus });
      await fetchTasks();
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setEditTitle(task.title);
  }

  async function saveEdit(id: string) {
    if (!editTitle.trim()) return;
    setSaving(true);
    try {
      await api.tasks.update(id, { title: editTitle.trim() });
      setTasks((prev) => prev.map((t) => t.id === id ? { ...t, title: editTitle.trim() } : t));
    } catch (err) {
      console.error("Failed to save edit:", err);
    }
    setEditingId(null);
    setSaving(false);
  }

  const filtered = tasks.filter((t) => {
    const matchSearch = !search.trim() || t.title.toLowerCase().includes(search.toLowerCase());
    const matchPriority = !filterPriority || t.priority === filterPriority;
    const matchStatus = filterStatus === "all"
      ? true
      : filterStatus === "active"
      ? t.status === "PENDING" || t.status === "IN_PROGRESS"
      : t.status === filterStatus;
    return matchSearch && matchPriority && matchStatus;
  });

  const grouped = filtered.reduce<Record<string, Task[]>>((acc, t) => {
    const key = t.priority;
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});

  const priorityOrder = ["URGENT", "HIGH", "NORMAL", "LOW"];

  // Kanban: always show all statuses, ignore filterStatus
  const kanbanFiltered = tasks.filter((t) => {
    const matchSearch = !search.trim() || t.title.toLowerCase().includes(search.toLowerCase());
    const matchPriority = !filterPriority || t.priority === filterPriority;
    return matchSearch && matchPriority;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "var(--background)" }} className="sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center gap-4">
          <a href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>
            <ArrowLeft size={16} /> Wróć
          </a>
          <h1 className="font-black text-xl flex-1">📋 Wszystkie zadania</h1>
          <span className="nb-badge" style={{ backgroundColor: "#FFE500" }}>{filtered.length} zadań</span>
          {/* View toggle */}
          <div className="flex rounded-xl overflow-hidden" style={{ border: "2px solid #000" }}>
            <button
              onClick={() => setViewMode("list")}
              title="Widok listy"
              style={{
                padding: "6px 10px",
                backgroundColor: viewMode === "list" ? "#FFE500" : "#fff",
                border: "none", cursor: "pointer",
              }}
            >
              <LayoutList size={16} />
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              title="Widok Kanban"
              style={{
                padding: "6px 10px",
                backgroundColor: viewMode === "kanban" ? "#FFE500" : "#fff",
                border: "none", borderLeft: "2px solid #000", cursor: "pointer",
              }}
            >
              <Columns3 size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className={viewMode === "kanban" ? "px-4 py-6" : "max-w-5xl mx-auto px-4 py-6"}>
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6 max-w-5xl mx-auto">
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#888" }} />
            <input
              className="nb-input pl-8"
              placeholder="Szukaj zadania…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ fontSize: "0.875rem" }}
            />
          </div>
          <select
            className="nb-input"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ fontSize: "0.875rem" }}
          >
            <option value="active">Aktywne</option>
            <option value="all">Wszystkie</option>
            <option value="PENDING">Do zrobienia</option>
            <option value="IN_PROGRESS">W toku</option>
            <option value="DONE">Ukończone</option>
            <option value="SKIPPED">Pominięte</option>
          </select>
          <select
            className="nb-input"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            style={{ fontSize: "0.875rem" }}
          >
            <option value="">Każdy priorytet</option>
            {priorityOrder.map((p) => (
              <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
            ))}
          </select>
        </div>

        {viewMode === "list" ? (
          filtered.length === 0 ? (
            <div className="nb-card p-12 text-center" style={{ backgroundColor: "#fff" }}>
              <p className="text-3xl mb-3">🎉</p>
              <p className="font-black text-xl">Brak pasujących zadań</p>
            </div>
          ) : (
            <div className="space-y-8">
              {priorityOrder.filter((p) => grouped[p]?.length).map((priority) => (
                <div key={priority}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="nb-badge" style={{ backgroundColor: PRIORITY_COLORS[priority], fontSize: "0.75rem" }}>
                      {PRIORITY_LABELS[priority]}
                    </span>
                    <span className="text-xs font-bold" style={{ color: "#888" }}>{grouped[priority].length} zadań</span>
                  </div>
                  <div className="flex flex-col gap-3">
                    {grouped[priority].map((task) => <TaskCard key={task.id} task={task} editingId={editingId} editTitle={editTitle} setEditTitle={setEditTitle} onStartEdit={startEdit} onSaveEdit={saveEdit} onCancelEdit={() => setEditingId(null)} onStatusChange={handleStatusChange} onDelete={handleDelete} />)}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* Kanban view with DnD */
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <div className="flex gap-4 overflow-x-auto pb-4" style={{ alignItems: "flex-start" }}>
              {KANBAN_COLUMNS.map((col) => {
                const colTasks = kanbanFiltered.filter((t) => t.status === col.status);
                return (
                  <DroppableColumn
                    key={col.status}
                    col={col}
                    tasks={colTasks}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDelete}
                  />
                );
              })}
            </div>
          </DndContext>
        )}
      </main>
    </div>
  );
}
