"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { QuestlyLogo } from "@/components/QuestlyLogo";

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

    if (result?.status === 429) {
      setError(getText("login.error429"));
    } else if (result?.error) {
      setError(getText("login.errorInvalid"));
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
              className="mb-4 p-4 rounded-lg font-bold text-sm"
              style={{ backgroundColor: "#B8FF57", border: "3px solid #000", boxShadow: "3px 3px 0px #000" }}
            >
              {getText("login.registeredSuccess")}
            </div>
          )}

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
