"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, FolderOpen, Plus, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import Link from "next/link";

type Project = {
  id: string;
  name: string;
  color: string;
  taskCount?: number;
  doneCount?: number;
};

const COLOR_PRESETS = [
  "#FFE500", "#B8FF57", "#00D4FF", "#FF6B6B",
  "#FF9F43", "#A29BFE", "#FD79A8", "#55EFC4",
];

export default function ProjectsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState("#FFE500");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/projects")
      .then((r) => r.json())
      .then((d) => { setProjects(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [status]);

  async function handleCreate() {
    if (!newName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim(), color: newColor }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message ?? data.error ?? "Błąd"); return; }
      setProjects((prev) => [data, ...prev]);
      setNewName("");
      setNewColor("#FFE500");
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Usunąć projekt? Zadania pozostaną.")) return;
    setDeletingId(id);
    try {
      await fetch(`/api/projects/${id}`, { method: "DELETE" });
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "8px" }}>
              <ArrowLeft size={18} />
            </Link>
            <div className="flex items-center gap-2">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "3px 3px 0 #000" }}
              >
                <FolderOpen size={20} strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-2xl font-black">Projekty</h1>
                <p className="text-xs font-bold" style={{ color: "#888" }}>
                  {projects.length} {projects.length === 1 ? "projekt" : "projektów"}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="nb-btn nb-btn-primary flex items-center gap-2"
            style={{ padding: "10px 16px" }}
          >
            <Plus size={16} /> Nowy
          </button>
        </div>

        {/* New project form */}
        {showForm && (
          <div
            className="nb-card p-5 mb-6"
            style={{ backgroundColor: "#fff", border: "3px solid #000", boxShadow: "4px 4px 0 #000" }}
          >
            <h3 className="font-black text-base mb-4">Nowy projekt</h3>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Nazwa projektu…"
              maxLength={80}
              autoFocus
              className="w-full rounded-xl px-4 py-3 font-medium text-sm mb-4"
              style={{
                backgroundColor: "#FFFEF0",
                border: "2px solid #e0e0e0",
                outline: "none",
                fontFamily: "inherit",
              }}
            />
            <div className="mb-4">
              <p className="font-black text-xs mb-2" style={{ color: "#555" }}>Kolor</p>
              <div className="flex gap-2 flex-wrap">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewColor(c)}
                    style={{
                      width: "32px", height: "32px",
                      borderRadius: "8px",
                      backgroundColor: c,
                      border: newColor === c ? "3px solid #000" : "2px solid #ccc",
                      boxShadow: newColor === c ? "2px 2px 0 #000" : "none",
                      cursor: "pointer",
                    }}
                  />
                ))}
              </div>
            </div>
            {error && (
              <p className="text-sm font-bold mb-3" style={{ color: "#FF6B6B" }}>{error}</p>
            )}
            <div className="flex gap-3">
              <button
                onClick={handleCreate}
                disabled={saving || !newName.trim()}
                className="nb-btn nb-btn-primary flex-1 justify-center flex items-center gap-2"
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                Utwórz projekt
              </button>
              <button
                onClick={() => { setShowForm(false); setError(null); }}
                className="nb-btn nb-btn-ghost"
              >
                Anuluj
              </button>
            </div>
          </div>
        )}

        {/* Projects list */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={32} className="animate-spin" style={{ color: "#bbb" }} />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📁</div>
            <p className="font-black text-lg mb-2">Brak projektów</p>
            <p className="font-medium text-sm mb-6" style={{ color: "#888" }}>
              Projekty pomagają grupować powiązane zadania.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="nb-btn nb-btn-primary"
              style={{ padding: "12px 24px" }}
            >
              <Plus size={16} /> Utwórz pierwszy projekt
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {projects.map((project) => (
              <div
                key={project.id}
                className="nb-card p-4 flex items-center gap-4"
                style={{ backgroundColor: "#fff" }}
              >
                {/* Color dot */}
                <div
                  className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                  style={{
                    backgroundColor: project.color,
                    border: "2px solid #000",
                    boxShadow: "2px 2px 0 #000",
                  }}
                >
                  <FolderOpen size={18} strokeWidth={2.5} />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-black text-base truncate">{project.name}</h3>
                  {project.taskCount !== undefined && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-medium" style={{ color: "#888" }}>
                        <CheckCircle2 size={11} className="inline mr-0.5" />
                        {project.doneCount ?? 0}/{project.taskCount} zadań
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/all-tasks?projectId=${project.id}`}
                    className="font-black text-xs rounded-lg flex items-center gap-1"
                    style={{
                      padding: "6px 12px",
                      backgroundColor: "#e0e0e0",
                      border: "2px solid #000",
                      color: "#000",
                      textDecoration: "none",
                    }}
                  >
                    Zadania
                  </Link>
                  <button
                    onClick={() => handleDelete(project.id)}
                    disabled={deletingId === project.id}
                    className="rounded-lg"
                    style={{
                      padding: "6px 8px",
                      backgroundColor: "#FFE0E0",
                      border: "2px solid #000",
                      cursor: "pointer",
                    }}
                  >
                    {deletingId === project.id
                      ? <Loader2 size={14} className="animate-spin" />
                      : <Trash2 size={14} style={{ color: "#FF6B6B" }} />}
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
