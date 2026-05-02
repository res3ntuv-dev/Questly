"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import * as Sentry from "@sentry/nextjs";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { QuestlyLogo } from "@/components/QuestlyLogo";
import { GoogleIcon } from "@/components/GoogleIcon";

export default function LoginClient() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam) {
      setError(getText("login.errorInvalid"));
    }
    if (searchParams.get("registered") === "1") {
      setRegisteredSuccess(true);
    }
  }, [searchParams, getText]);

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

    if (result?.error === "RateLimitError" || result?.error === "TooManyRequests") {
      setError(getText("login.error429"));
    } else if (result?.error) {
      setError(getText("login.errorInvalid"));
    } else {
      try {
        const profileRes = await fetch("/api/user/profile");
        if (!profileRes.ok) throw new Error("profile fetch failed");
        const profile = await profileRes.json();
        if (!profile?.aiContext) {
          router.push("/onboarding");
        } else {
          router.push("/app");
        }
      } catch (err) {
        Sentry.captureException(err);
        router.push("/app");
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <QuestlyLogo size="lg" />
        </div>

        {/* Card */}
        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          <h1 className="text-3xl font-black mb-2">{getText("login.title")}</h1>
          <p className="font-medium mb-8" style={{ color: "#555" }}>{getText("login.subtitle")}</p>

          {registeredSuccess && (
            <div
              role="alert"
              className="mb-4 p-4 rounded-lg font-bold text-sm"
              style={{ backgroundColor: "#B8FF57", border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}
            >
              {getText("login.registeredSuccess")}
            </div>
          )}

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
            aria-label={getText("login.google")}
            onClick={() => signIn("google", { callbackUrl: "/app" })}
            className="nb-btn w-full justify-center mb-4"
            style={{ backgroundColor: "#fff", border: "2px solid #000", padding: "12px", fontWeight: 700, gap: "10px" }}
          >
            <GoogleIcon />
            {getText("login.google")}
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div style={{ flex: 1, height: "2px", backgroundColor: "#e0e0e0" }} />
            <span className="text-xs font-bold" style={{ color: "#aaa" }}>{getText("login.orEmail")}</span>
            <div style={{ flex: 1, height: "2px", backgroundColor: "#e0e0e0" }} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-bold mb-2 text-sm">{getText("login.email")}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={getText("login.emailPlaceholder")}
                required
                autoFocus
                disabled={loading}
                autoComplete="email"
                className="nb-input"
              />
            </div>

            <div>
              <label className="block font-bold mb-2 text-sm">{getText("login.password")}</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={getText("login.passwordPlaceholder")}
                  required
                  disabled={loading}
                  autoComplete="current-password"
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
                {getText("login.forgotPassword")}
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
                <>{getText("login.submit")} <ArrowRight size={20} /></>
              )}
            </button>
          </form>
        </div>

        <p className="text-center font-medium mt-6" style={{ color: "#555" }}>
          {getText("login.noAccount")}{" "}
          <Link href="/register" className="font-black underline" style={{ color: "#000" }}>
            {getText("login.registerFree")}
          </Link>
        </p>
      </div>
    </div>
  );
}
