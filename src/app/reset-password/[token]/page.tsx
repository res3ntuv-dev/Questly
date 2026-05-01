"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock, Eye, EyeOff } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { QuestlyLogo } from "@/components/QuestlyLogo";

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const passwordStrength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const strengthColors = ["#f0f0f0", "#FF6B6B", "#FFE500", "#B8FF57"];
  const strengthLabels = [
    getText("register.strengthEmpty"),
    getText("register.strengthShort"),
    getText("register.strengthMedium"),
    getText("register.strengthStrong"),
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError(getText("resetPassword.errorMismatch")); return; }
    if (password.length < 8) { setError(getText("resetPassword.errorTooShort")); return; }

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
      setError(d.error ?? getText("resetPassword.errorGeneric"));
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center mb-8">
          <QuestlyLogo size="lg" />
        </div>

        <Link href="/login" className="nb-btn nb-btn-ghost mb-6 inline-flex" style={{ padding: "6px 12px" }}>
          <ArrowLeft size={16} /> {getText("resetPassword.backToLogin")}
        </Link>

        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          <h1 className="text-2xl font-black mb-2">{getText("resetPassword.title")}</h1>
          <p className="text-sm font-medium mb-6" style={{ color: "#555" }}>
            {getText("resetPassword.subtitle")}
          </p>

          {done ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">✅</div>
              <h2 className="text-xl font-black mb-2">{getText("resetPassword.successTitle")}</h2>
              <p className="text-sm font-medium" style={{ color: "#555" }}>
                {getText("resetPassword.successMessage")}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-bold block mb-1">{getText("resetPassword.newPassword")}</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={getText("resetPassword.newPasswordPlaceholder")}
                    required
                    className="nb-input w-full"
                    style={{ paddingRight: "48px" }}
                    autoFocus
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
                <label className="text-sm font-bold block mb-1">{getText("resetPassword.confirmPassword")}</label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder={getText("resetPassword.confirmPasswordPlaceholder")}
                    required
                    className="nb-input w-full"
                    style={{ paddingRight: "48px" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: "#555" }}
                  >
                    {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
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
                {loading ? getText("resetPassword.submitting") : getText("resetPassword.submit")}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
