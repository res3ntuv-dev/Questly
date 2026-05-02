"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail, RefreshCw } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { QuestlyLogo } from "@/components/QuestlyLogo";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;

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
      setError(getText("forgotPassword.error"));
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center mb-8">
          <QuestlyLogo size="lg" />
        </div>

        <Link href="/login" className="nb-btn nb-btn-ghost mb-6 inline-flex" style={{ padding: "6px 12px" }}>
          <ArrowLeft size={16} /> {getText("forgotPassword.backToLogin")}
        </Link>

        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          <h1 className="text-2xl font-black mb-2">{getText("forgotPassword.title")}</h1>
          <p className="text-sm font-medium mb-6" style={{ color: "#555" }}>
            {getText("forgotPassword.subtitle")}
          </p>

          {sent ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">📬</div>
              <h2 className="text-xl font-black mb-2">{getText("forgotPassword.successTitle")}</h2>
              <p className="text-sm font-medium mb-5" style={{ color: "#555" }}>
                {getText("forgotPassword.successMessage")} <strong>{email}</strong>.
                <br />{getText("forgotPassword.successExpiry")}
              </p>
              <p className="text-xs font-medium mb-2" style={{ color: "#aaa" }}>{getText("forgotPassword.resendNote")}</p>
              <button
                onClick={() => { setSent(false); }}
                className="nb-btn nb-btn-ghost justify-center"
                style={{ padding: "8px 16px", fontSize: "0.85rem" }}
              >
                <RefreshCw size={14} /> {getText("forgotPassword.resend")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-bold block mb-1">{getText("forgotPassword.emailLabel")}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={getText("forgotPassword.emailPlaceholder")}
                  required
                  className="nb-input w-full"
                  autoFocus
                  autoComplete="email"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-4 rounded-lg font-bold text-sm"
                  style={{ backgroundColor: "#FF6B6B", border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="nb-btn nb-btn-primary w-full justify-center"
                disabled={loading}
                style={{ padding: "12px" }}
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
                {loading ? getText("forgotPassword.submitting") : getText("forgotPassword.submit")}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
