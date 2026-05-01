"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { QuestlyLogo } from "@/components/QuestlyLogo";

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError(getText("register.errorPasswordShort"));
      return;
    }

    if (password !== confirmPassword) {
      setError(getText("register.errorPasswordMismatch"));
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
  const strengthLabels = [getText("register.strengthEmpty"), getText("register.strengthShort"), getText("register.strengthMedium"), getText("register.strengthStrong")];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <QuestlyLogo size="lg" />
        </div>

        {/* Card */}
        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          <h1 className="text-3xl font-black mb-2">{getText("register.title")}</h1>
          <p className="font-medium mb-8" style={{ color: "#555" }}>{getText("register.subtitle")}</p>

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
            {getText("register.google")}
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div style={{ flex: 1, height: "2px", backgroundColor: "#e0e0e0" }} />
            <span className="text-xs font-bold" style={{ color: "#aaa" }}>{getText("register.orEmail")}</span>
            <div style={{ flex: 1, height: "2px", backgroundColor: "#e0e0e0" }} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-bold mb-2 text-sm">{getText("register.name")}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={getText("register.namePlaceholder")}
                required
                className="nb-input"
              />
            </div>

            <div>
              <label className="block font-bold mb-2 text-sm">{getText("register.email")}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={getText("register.emailPlaceholder")}
                required
                className="nb-input"
              />
            </div>

            <div>
              <label className="block font-bold mb-2 text-sm">{getText("register.password")}</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={getText("register.passwordPlaceholder")}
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

            <div>
              <label className="block font-bold mb-2 text-sm">{getText("register.confirmPassword")}</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={getText("register.confirmPasswordPlaceholder")}
                  required
                  className="nb-input"
                  style={{ paddingRight: "48px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: "#555" }}
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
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
                <>{getText("register.submit")} <ArrowRight size={20} /></>
              )}
            </button>
          </form>

          <p className="text-xs font-medium mt-3 text-center" style={{ color: "#888" }}>
            {getText("register.tosPrefix")}{" "}
            <Link href="/terms" className="underline font-bold" style={{ color: "#555" }}>{getText("register.tosLink")}</Link>
            {" "}{getText("register.tosAnd")}{" "}
            <Link href="/privacy" className="underline font-bold" style={{ color: "#555" }}>{getText("register.privacyLink")}</Link>.
          </p>

          {/* Perks */}
          <div className="mt-6 pt-6" style={{ borderTop: "2px solid #eee" }}>
            {[
              getText("register.perkNoCreditCard"),
              getText("register.perkFreeForever"),
              getText("register.perkCancelAnytime"),
            ].map((perk) => (
              <div key={perk} className="flex items-center gap-2 mb-2">
                <CheckCircle2 size={16} strokeWidth={2.5} style={{ color: "#B8FF57", flexShrink: 0 }} />
                <span className="text-sm font-medium" style={{ color: "#555" }}>{perk}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center font-medium mt-6" style={{ color: "#555" }}>
          {getText("register.hasAccount")}{" "}
          <Link href="/login" className="font-black underline" style={{ color: "#000" }}>
            {getText("register.login")}
          </Link>
        </p>
      </div>
    </div>
  );
}
