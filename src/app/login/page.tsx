"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    const html = document.documentElement;
    const prev = Array.from(html.classList).filter((c) => c.startsWith("theme-"));
    prev.forEach((c) => html.classList.remove(c));
    return () => { prev.forEach((c) => html.classList.add(c)); };
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.status === 429) {
      setError("Zbyt wiele prób logowania. Poczekaj 15 minut i spróbuj ponownie.");
    } else if (result?.error) {
      setError("Nieprawidłowy email lub hasło.");
    } else {
      const profileRes = await fetch("/api/user/profile");
      const profile = await profileRes.json();
      if (!profile?.aiContext) {
        router.push("/onboarding");
      } else {
        router.push("/app");
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "#FFFEF0" }}>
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
          <h1 className="text-3xl font-black mb-2">Witaj z powrotem!</h1>
          <p className="font-medium mb-8" style={{ color: "#555" }}>Zaloguj się i wróć do swoich zadań.</p>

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
            Zaloguj przez Google
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div style={{ flex: 1, height: "2px", backgroundColor: "#e0e0e0" }} />
            <span className="text-xs font-bold" style={{ color: "#aaa" }}>lub emailem</span>
            <div style={{ flex: 1, height: "2px", backgroundColor: "#e0e0e0" }} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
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
                  placeholder="••••••••"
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
            </div>

            <div className="text-right -mt-2">
              <Link href="/forgot-password" className="text-sm font-bold underline" style={{ color: "#555" }}>
                Nie pamiętasz hasła?
              </Link>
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
                <>Zaloguj się <ArrowRight size={20} /></>
              )}
            </button>
          </form>
        </div>

        <p className="text-center font-medium mt-6" style={{ color: "#555" }}>
          Nie masz konta?{" "}
          <Link href="/register" className="font-black underline" style={{ color: "#000" }}>
            Zarejestruj się za darmo
          </Link>
        </p>
      </div>
    </div>
  );
}
