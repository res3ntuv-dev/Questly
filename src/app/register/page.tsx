"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Hasło musi mieć co najmniej 8 znaków.");
      return;
    }

    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Coś poszło nie tak.");
    } else {
      router.push("/login?registered=1");
    }
  }

  const passwordStrength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const strengthColors = ["#f0f0f0", "#FF6B6B", "#FFE500", "#B8FF57"];
  const strengthLabels = ["", "Za krótkie", "Średnie", "Silne"];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center font-black text-xl"
            style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}
          >
            Q
          </div>
          <span className="font-black text-2xl">Questly</span>
        </div>

        {/* Card */}
        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          <h1 className="text-3xl font-black mb-2">Zacznij za darmo</h1>
          <p className="font-medium mb-8" style={{ color: "#555" }}>Jeden krok na raz. Twój mózg ci podziękuje.</p>

          {error && (
            <div
              className="mb-6 p-4 rounded-lg font-bold text-sm"
              style={{ backgroundColor: "#FF6B6B", border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-bold mb-2 text-sm">Imię (opcjonalne)</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jan"
                className="nb-input"
              />
            </div>

            <div>
              <label className="block font-bold mb-2 text-sm">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ty@przyklad.pl"
                required
                className="nb-input"
              />
            </div>

            <div>
              <label className="block font-bold mb-2 text-sm">Hasło</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="min. 8 znaków"
                  required
                  className="nb-input"
                  style={{ paddingRight: "48px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: "#555" }}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3].map((level) => (
                      <div
                        key={level}
                        className="h-2 flex-1 rounded-full"
                        style={{
                          backgroundColor: passwordStrength >= level ? strengthColors[passwordStrength] : "#e0e0e0",
                          border: "1.5px solid #000",
                          transition: "background-color 200ms",
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-xs font-bold" style={{ color: strengthColors[passwordStrength] === "#f0f0f0" ? "#555" : "#000" }}>
                    {strengthLabels[passwordStrength]}
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="nb-btn nb-btn-primary w-full justify-center text-lg"
              style={{ padding: "14px" }}
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>Załóż konto <ArrowRight size={20} /></>
              )}
            </button>
          </form>

          {/* Perks */}
          <div className="mt-6 pt-6" style={{ borderTop: "2px solid #eee" }}>
            {["Bez karty kredytowej", "Free forever plan", "Anuluj kiedy chcesz"].map((perk) => (
              <div key={perk} className="flex items-center gap-2 mb-2">
                <CheckCircle2 size={16} strokeWidth={2.5} style={{ color: "#B8FF57", flexShrink: 0 }} />
                <span className="text-sm font-medium" style={{ color: "#555" }}>{perk}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center font-medium mt-6" style={{ color: "#555" }}>
          Masz już konto?{" "}
          <Link href="/login" className="font-black underline" style={{ color: "#000" }}>
            Zaloguj się
          </Link>
        </p>
      </div>
    </div>
  );
}
