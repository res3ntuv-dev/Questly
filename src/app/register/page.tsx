"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  useEffect(() => {
    const html = document.documentElement;
    const prev = Array.from(html.classList).filter((c) => c.startsWith("theme-"));
    prev.forEach((c) => html.classList.remove(c));
    return () => { prev.forEach((c) => html.classList.add(c)); };
  }, []);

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

          {/* Google OAuth */}
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/app" })}
            className="nb-btn w-full justify-center mb-4"
            style={{ backgroundColor: "#fff", border: "2px solid #000", padding: "12px", fontWeight: 700, gap: "10px" }}
          >
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
            Zarejestruj przez Google
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div style={{ flex: 1, height: "2px", backgroundColor: "#e0e0e0" }} />
            <span className="text-xs font-bold" style={{ color: "#aaa" }}>lub emailem</span>
            <div style={{ flex: 1, height: "2px", backgroundColor: "#e0e0e0" }} />
          </div>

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
