"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import * as Sentry from "@sentry/nextjs";
import { Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { QuestlyLogo } from "@/components/QuestlyLogo";
import { GoogleIcon } from "@/components/GoogleIcon";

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
      setError(data.error || getText("register.errorGeneric"));
    } else {
      router.push("/login?registered=1");
    }
  }

  function calcPasswordStrength(pw: string): number {
    if (pw.length === 0) return 0;
    if (pw.length < 8) return 1;
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score >= 4 ? 3 : score >= 3 ? 2 : 1;
  }
  const passwordStrength = calcPasswordStrength(password);
  const strengthColors = ["#f0f0f0", "#FF6B6B", "#FFE500", "#B8FF57"];
  const strengthLabels = [getText("register.strengthEmpty"), getText("register.strengthShort"), getText("register.strengthMedium"), getText("register.strengthStrong")];
  const confirmMatch = confirmPassword.length > 0 && confirmPassword === password;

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
              role="alert"
              className="mb-6 p-4 rounded-lg font-bold text-sm"
              style={{ backgroundColor: "#FF6B6B", border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}
            >
              {error}
            </div>
          )}

          {/* Google OAuth */}
          <button
            type="button"
            onClick={async () => {
              const result = await signIn("google", { redirect: false, callbackUrl: "/app" });
              if (result && !result.error) {
                try {
                  const profileRes = await fetch("/api/user/profile");
                  if (profileRes.ok) {
                    const profile = await profileRes.json();
                    router.push(!profile?.aiContext ? "/onboarding" : "/app");
                    return;
                  }
                } catch (err) { Sentry.captureException(err); }
                router.push("/app");
              }
            }}
            className="nb-btn w-full justify-center mb-4"
            style={{ backgroundColor: "#fff", border: "2px solid #000", padding: "12px", fontWeight: 700, gap: "10px" }}
            aria-label={getText("register.google")}
          >
            <GoogleIcon />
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
                autoFocus
                autoComplete="name"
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
                autoComplete="email"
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
                  autoComplete="new-password"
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
                  autoComplete="new-password"
                  className="nb-input"
                  style={{ paddingRight: "48px", borderColor: confirmPassword.length > 0 ? (confirmMatch ? "#B8FF57" : "#FF6B6B") : undefined }}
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
            {confirmPassword.length > 0 && (
              <p className="text-xs font-bold -mt-3" style={{ color: confirmMatch ? "#5a9e00" : "#cc0000" }}>
                {confirmMatch ? getText("register.passwordMatch") : getText("register.passwordMismatch")}
              </p>
            )}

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
