"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setLoading(false);
    if (res.ok) {
      setSent(true);
    } else {
      setError("Coś poszło nie tak. Spróbuj ponownie.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="w-full max-w-md">
        <Link href="/login" className="nb-btn nb-btn-ghost mb-6 inline-flex" style={{ padding: "6px 12px" }}>
          <ArrowLeft size={16} /> Wróć do logowania
        </Link>

        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          <h1 className="text-2xl font-black mb-2">Nie pamiętasz hasła?</h1>
          <p className="text-sm font-medium mb-6" style={{ color: "#555" }}>
            Podaj swój email — wyślemy link do resetowania hasła.
          </p>

          {sent ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">📬</div>
              <h2 className="text-xl font-black mb-2">Sprawdź skrzynkę!</h2>
              <p className="text-sm font-medium" style={{ color: "#555" }}>
                Jeśli konto istnieje, wysłaliśmy link resetujący na <strong>{email}</strong>.
                <br />Link ważny przez 1 godzinę.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-bold block mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="twoj@email.com"
                  required
                  className="nb-input w-full"
                  autoFocus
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
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
                {loading ? "Wysyłanie…" : "Wyślij link resetujący"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
