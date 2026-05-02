"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";

export function InteractiveDemo() {
  const { tString: getText, t } = useLanguage();

  const [demoInput, setDemoInput] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoResult, setDemoResult] = useState<{ title: string; estimatedMinutes: number }[] | null>(null);
  const [demoError, setDemoError] = useState("");

  const demoExamples = (t("interactiveDemo.examples") as unknown as string[]) || [
    "Napisać raport do szefa", "Posprzątać mieszkanie", "Nauczyć się do egzaminu", "Zrobić zakupy",
  ];

  const runDemo = useCallback(async (input: string) => {
    if (!input.trim() || demoLoading) return;
    setDemoLoading(true);
    setDemoResult(null);
    setDemoError("");
    try {
      const r = await fetch("/api/demo/decompose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: input }),
      });
      const d = await r.json();
      if (d.error) setDemoError(d.error);
      else setDemoResult(d.steps);
    } catch {
      setDemoError(getText("interactiveDemo.error"));
    } finally {
      setDemoLoading(false);
    }
  }, [demoLoading, getText]);

  return (
    <section id="demo" style={{ borderTop: "3px solid #000", backgroundColor: "#FFFEF0" }} className="py-20">
      <div className="max-w-2xl mx-auto px-6">
        <div className="text-center mb-10">
          <div className="nb-badge mb-4 inline-flex" style={{ backgroundColor: "#B8FF57" }}>{getText("interactiveDemo.badge")}</div>
          <h2 className="text-4xl font-black mb-3">{getText("interactiveDemo.title")}</h2>
          <p className="font-medium" style={{ color: "#555" }}>{getText("interactiveDemo.subtitle")}</p>
        </div>

        <div className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
          <div className="flex gap-3 mb-4">
            <input
              className="nb-input flex-1"
              placeholder={getText("interactiveDemo.placeholder")}
              value={demoInput}
              onChange={(e) => setDemoInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") runDemo(demoInput); }}
              maxLength={200}
            />
            <button
              className="nb-btn nb-btn-primary"
              style={{ padding: "12px 20px", flexShrink: 0 }}
              disabled={!demoInput.trim() || demoLoading}
              onClick={() => runDemo(demoInput)}
            >
              {demoLoading ? getText("interactiveDemo.buttonLoading") : getText("interactiveDemo.button")}
            </button>
          </div>

          {demoLoading && (
            <div className="space-y-2 mb-4 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "#f8f8f0", border: "2px solid #e0e0e0" }}>
                  <div className="w-7 h-7 rounded-lg flex-shrink-0" style={{ backgroundColor: "#e0e0e0" }} />
                  <div className="flex-1 h-4 rounded" style={{ backgroundColor: "#e0e0e0" }} />
                  <div className="w-12 h-3 rounded" style={{ backgroundColor: "#e0e0e0" }} />
                </div>
              ))}
            </div>
          )}

          {demoError && (
            <div className="p-3 rounded-lg font-bold text-sm mb-3" style={{ backgroundColor: "#FF6B6B", border: "2px solid #000" }}>
              {demoError}
            </div>
          )}

          {demoResult && (
            <div>
              <p className="text-xs font-black mb-3" style={{ color: "#555", letterSpacing: "0.08em" }}>
                {getText("interactiveDemo.resultTitle").replace("{count}", demoResult.length.toString())}
              </p>
              <div className="space-y-2 mb-5">
                {demoResult.map((step, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "#f8f8f0", border: "2px solid #000" }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-sm flex-shrink-0" style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}>
                      {i + 1}
                    </div>
                    <span className="font-bold flex-1 text-sm">{step.title}</span>
                    <span className="text-xs font-bold" style={{ color: "#888" }}>~{step.estimatedMinutes} min</span>
                  </div>
                ))}
              </div>
              <div className="text-center p-4 rounded-xl" style={{ backgroundColor: "#B8FF57", border: "2px solid #000" }}>
                <p className="font-black mb-2">{getText("interactiveDemo.ctaTitle")}</p>
                <Link href="/register" className="nb-btn nb-btn-dark inline-flex" style={{ padding: "10px 24px" }}>
                  {getText("interactiveDemo.ctaButton")}
                </Link>
              </div>
            </div>
          )}

          {!demoResult && !demoLoading && !demoError && (
            <div className="flex flex-wrap gap-2">
              {demoExamples.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setDemoInput(ex)}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg"
                  style={{ backgroundColor: "#f0f0f0", border: "1.5px solid #ccc", cursor: "pointer" }}
                >
                  {ex}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
