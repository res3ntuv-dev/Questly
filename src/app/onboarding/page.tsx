"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles, Bell, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { QuestlyLogo } from "@/components/QuestlyLogo";

const PERSONA_IDS = ["student_school", "student_uni", "adult_work", "other"] as const;
const PERSONA_EMOJIS = ["🎒", "🎓", "💼", "✨"];

type Step = "persona" | "context" | "done";

export default function OnboardingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;

  const [step, setStep] = useState<Step>("persona");
  const [persona, setPersona] = useState("");
  const [context, setContext] = useState("");
  const [saving, setSaving] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const PERSONAS = PERSONA_IDS.map((id, i) => {
    const labelKey = `onboarding.persona${id.charAt(0).toUpperCase() + id.slice(1).replace(/_([a-z])/g, (_, c) => c.toUpperCase())}` as string;
    const hintKey = `${labelKey}Hint`;
    return { id, emoji: PERSONA_EMOJIS[i], label: getText(labelKey), hint: getText(hintKey) };
  });

  async function handleFinish() {
    setSaving(true);

    const selectedPersona = PERSONAS.find((p) => p.id === persona);
    const aiContextText = [
      persona ? `${getText("onboarding.aiContextPrefix")} ${selectedPersona?.label}` : "",
      context.trim() ? `${getText("onboarding.aiContextProjectsPrefix")} ${context.trim()}` : "",
    ].filter(Boolean).join("\n") || "onboarding_done";

    await fetch("/api/user/ai-context", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ context: aiContextText }),
    });

    setSaving(false);
    setStep("done");
  }

  async function enableNotifications() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      const keyRes = await fetch("/api/user/push");
      const { publicKey } = await keyRes.json();
      if (!publicKey) return;
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return;
      const padding = "=".repeat((4 - (publicKey.length % 4)) % 4);
      const base64 = (publicKey + padding).replace(/-/g, "+").replace(/_/g, "/");
      const raw = window.atob(base64);
      const arr = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: arr.buffer });
      await fetch("/api/user/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub),
      });
      setNotifEnabled(true);
    } catch {}
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  const userName = session?.user?.name?.split(" ")[0] ?? "Hej";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-lg">

        {/* Logo */}
        <div className="flex items-center justify-center mb-6">
          <QuestlyLogo size="lg" />
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-6">
          {(["persona", "context", "done"] as Step[]).map((s, i) => (
            <div
              key={s}
              className="rounded-full transition-all"
              style={{
                width: step === s ? "24px" : "10px",
                height: "10px",
                backgroundColor: step === s ? "#000" : i < ["persona", "context", "done"].indexOf(step) ? "#B8FF57" : "#e0e0e0",
                border: "2px solid #000",
              }}
            />
          ))}
        </div>

        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>

          {/* KROK 1 — PERSONA */}
          {step === "persona" && (
            <>
              <h1 className="text-3xl font-black mb-1">{getText("onboarding.personaTitle").replace("{name}", userName)}</h1>
              <p className="font-medium mb-7" style={{ color: "#555" }}>
                {getText("onboarding.personaSubtitle")}
              </p>
              <div className="grid grid-cols-2 gap-3 mb-7">
                {PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPersona(p.id)}
                    className="p-4 rounded-2xl text-left transition-all"
                    style={{
                      border: `3px solid ${persona === p.id ? "#000" : "#e0e0e0"}`,
                      backgroundColor: persona === p.id ? "#FFE500" : "#fff",
                      boxShadow: persona === p.id ? "4px 4px 0px #000" : "none",
                      transform: persona === p.id ? "translate(-2px, -2px)" : "none",
                    }}
                  >
                    <div className="text-3xl mb-2">{p.emoji}</div>
                    <p className="font-black text-sm">{p.label}</p>
                    <p className="text-xs font-medium mt-0.5" style={{ color: "#777" }}>{p.hint}</p>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep("context")}
                disabled={!persona}
                className="nb-btn nb-btn-primary w-full justify-center text-lg"
                style={{ padding: "14px" }}
              >
                {getText("onboarding.next")} <ArrowRight size={20} />
              </button>
              <button
                onClick={() => { setPersona("other"); setStep("context"); }}
                className="w-full text-center mt-3 text-sm font-medium"
                style={{ color: "#aaa" }}
              >
                {getText("onboarding.skip")}
              </button>
            </>
          )}

          {/* KROK DONE */}
          {step === "done" && (
            <div className="text-center py-6">
              <div className="text-6xl mb-5">🚀</div>
              <h2 className="text-3xl font-black mb-2">{getText("onboarding.doneTitle")}</h2>
              <p className="font-medium mb-8" style={{ color: "#555" }}>{getText("onboarding.doneSubtitle")}</p>
              <button
                onClick={() => router.push("/app")}
                className="nb-btn nb-btn-primary w-full justify-center text-lg"
                style={{ padding: "14px" }}
              >
                {getText("onboarding.doneButton")} <ArrowRight size={20} />
              </button>
            </div>
          )}

          {/* KROK 2 — KONTEKST AI */}
          {step === "context" && (
            <>
              <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#B8FF57" }}>
                <Sparkles size={13} /> {getText("onboarding.contextBadge")}
              </div>
              <h2 className="text-2xl font-black mb-1">{getText("onboarding.contextTitle")}</h2>
              <p className="font-medium mb-5" style={{ color: "#555" }}>
                {getText("onboarding.contextSubtitle")}
              </p>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder={getText("onboarding.contextPlaceholder")}
                rows={5}
                className="nb-input mb-5"
                style={{ resize: "none", fontFamily: "inherit", fontSize: "0.9rem" }}
              />

              {/* Powiadomienia */}
              <div
                className="p-4 rounded-xl mb-6"
                style={{ backgroundColor: "#f9f8e8", border: "2px solid #000" }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-black text-sm">🔔 {getText("onboarding.notificationsTitle")}</p>
                    <p className="text-xs font-medium mt-0.5" style={{ color: "#777" }}>
                      {getText("onboarding.notificationsSubtitle")}
                    </p>
                  </div>
                  {notifEnabled ? (
                    <div className="nb-badge" style={{ backgroundColor: "#B8FF57" }}>
                      <CheckCircle2 size={12} /> {getText("onboarding.notificationsEnabled")}
                    </div>
                  ) : (
                    <button
                      onClick={enableNotifications}
                      className="nb-btn nb-btn-ghost"
                      style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                    >
                      <Bell size={14} /> {getText("onboarding.notificationsEnable")}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep("persona")}
                  className="nb-btn nb-btn-ghost"
                  style={{ padding: "12px 20px" }}
                >
                  {getText("onboarding.back")}
                </button>
                <button
                  onClick={handleFinish}
                  disabled={saving}
                  className="nb-btn nb-btn-primary flex-1 justify-center text-lg"
                  style={{ padding: "14px" }}
                >
                  {saving
                    ? <Loader2 size={20} className="animate-spin" />
                    : <>{getText("onboarding.finish")}</>}
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
