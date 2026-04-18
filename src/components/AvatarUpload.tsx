"use client";

import { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";

const EMOJI_PRESETS = ["🦊", "🐼", "🦁", "🐸", "🐙", "🦄", "🐺", "🤖", "👾", "🧠", "🔥", "⚡"];

interface AvatarUploadProps {
  current: string | null;
  name: string;
  onSave: (avatarBase64: string | null) => void;
}

export function AvatarUpload({ current, name, onSave }: AvatarUploadProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const initials = name?.slice(0, 2).toUpperCase() ?? "?";

  async function uploadBase64(base64: string) {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/user/avatar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatarBase64: base64 }),
    });
    setSaving(false);
    if (!res.ok) {
      const d = await res.json();
      setError(d.error ?? "Błąd zapisu");
      return;
    }
    onSave(base64);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500_000) { setError("Plik za duży (max 500KB)"); return; }
    const reader = new FileReader();
    reader.onload = () => uploadBase64(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleDelete() {
    setSaving(true);
    await fetch("/api/user/avatar", { method: "DELETE" });
    setSaving(false);
    onSave(null);
  }

  return (
    <div>
      {/* Preview */}
      <div className="flex items-center gap-4 mb-4">
        <div
          className="flex items-center justify-center font-black text-2xl flex-shrink-0"
          style={{
            width: 72, height: 72,
            borderRadius: "50%",
            border: "3px solid #000",
            boxShadow: "3px 3px 0px #000",
            backgroundColor: "#FFE500",
            overflow: "hidden",
          }}
        >
          {current
            ? <img src={current} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : initials
          }
        </div>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => fileRef.current?.click()}
            className="nb-btn nb-btn-ghost"
            style={{ padding: "6px 14px", fontSize: "0.85rem" }}
            disabled={saving}
          >
            <Upload size={15} /> Wgraj zdjęcie
          </button>
          {current && (
            <button
              onClick={handleDelete}
              className="nb-btn"
              style={{ padding: "6px 14px", fontSize: "0.85rem", backgroundColor: "#fff", border: "2px solid #ccc" }}
              disabled={saving}
            >
              <Trash2 size={15} /> Usuń
            </button>
          )}
        </div>
        {saving && <Loader2 size={18} className="animate-spin" style={{ color: "#888" }} />}
      </div>

      {/* Emoji presets */}
      <p className="text-xs font-bold mb-2" style={{ color: "#555" }}>Lub wybierz emoji:</p>
      <div className="flex flex-wrap gap-2 mb-3">
        {EMOJI_PRESETS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => uploadBase64(`emoji:${emoji}`)}
            className="nb-btn"
            style={{
              width: 40, height: 40, padding: 0,
              fontSize: "1.3rem",
              backgroundColor: current === `emoji:${emoji}` ? "#FFE500" : "#f5f5f5",
              border: current === `emoji:${emoji}` ? "2px solid #000" : "2px solid #ccc",
              boxShadow: current === `emoji:${emoji}` ? "2px 2px 0px #000" : "none",
            }}
            disabled={saving}
          >
            {emoji}
          </button>
        ))}
      </div>

      {error && <p className="text-xs font-bold" style={{ color: "#FF6B6B" }}>{error}</p>}

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}
