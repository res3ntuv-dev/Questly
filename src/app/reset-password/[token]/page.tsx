"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock } from "lucide-react";

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError("Hasła nie są identyczne"); return; }
    if (password.length < 8) { setError("Hasło musi mieć min. 8 znaków"); return; }

    setLoading(true);
    setError(null);

    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    setLoading(false);

    if (res.ok) {
      setDone(true);
      setTimeout(() => router.push("/login"), 2500);
    } else {
      const d = await res.json();
      setError(d.error ?? "Coś poszło nie tak");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="w-full max-w-md">
        <Link href="/login" className="nb-btn nb-btn-ghost mb-6 inline-flex" style={{ padding: "6px 12px" }}>
          <ArrowLeft size={16} /> Wróć do logowania
        </Link>

        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          <h1 className="text-2xl font-black mb-2">Nowe hasło</h1>
          <p className="text-sm font-medium mb-6" style={{ color: "#555" }}>
            Ustaw nowe hasło dla swojego konta.
          </p>

          {done ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">✅</div>
              <h2 className="text-xl font-black mb-2">Hasło zmienione!</h2>
              <p className="text-sm font-medium" style={{ color: "#555" }}>
                Za chwilę zostaniesz przekierowany do logowania…
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-bold block mb-1">Nowe hasło</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="min. 8 znaków"
                  required
                  className="nb-input w-full"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm font-bold block mb-1">Powtórz hasło</label>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="powtórz nowe hasło"
                  required
                  className="nb-input w-full"
                />
              </div>

              {error && (
                <p className="text-sm font-bold" style={{ color: "#FF6B6B" }}>{error}</p>
              )}

              <button
                type="submit"
                className="nb-btn nb-btn-primary w-full justify-center"
                disabled={loading}
                style={{ padding: "12px" }}
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Lock size={18} />}
                {loading ? "Zapisywanie…" : "Ustaw nowe hasło"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
