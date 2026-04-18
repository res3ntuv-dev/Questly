"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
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
