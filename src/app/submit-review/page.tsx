"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Send } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

const STAR_COLORS = ["#FF6B6B", "#FF6B6B", "#FFE500", "#B8FF57", "#B8FF57"];

export default function SubmitReviewPage() {
  const { status } = useSession();
  const router = useRouter();
  const { t } = useLanguage();
  const getText = (key: string): string => t(key) as string;
  const starLabels = (t("submitReview.starLabels") as unknown as string[]) || ["", "Bad", "Meh", "OK", "Good", "Amazing!"];

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/submit-review");
    }
  }, [status, router]);

  const [stars, setStars] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [tag, setTag] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, age, tag, text, stars }),
    });
    setLoading(false);
    if (res.ok) {
      setDone(true);
    } else {
      const d = await res.json();
      setError(d.error ?? getText("submitReview.error"));
    }
  }

  const displayStars = hovered || stars;

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-lg">
        <Link href="/" className="nb-btn nb-btn-ghost mb-6 inline-flex" style={{ padding: "6px 12px" }}>
          <ArrowLeft size={16} /> {getText("submitReview.back")}
        </Link>

        <div className="nb-card p-8" style={{ backgroundColor: "#fff" }}>
          {done ? (
            <div className="text-center py-6">
              <div className="text-6xl mb-4">🙏</div>
              <h2 className="text-2xl font-black mb-2">{getText("submitReview.successTitle")}</h2>
              <p className="font-medium mb-6" style={{ color: "#555" }}>
                {getText("submitReview.successMessage")}
                <br />{getText("submitReview.successEmailNote")}
              </p>
              <Link href="/app" className="nb-btn nb-btn-primary">
                {getText("submitReview.successCta")}
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-black mb-1">{getText("submitReview.title")}</h1>
              <p className="text-sm font-medium mb-6" style={{ color: "#555" }}>
                {getText("submitReview.subtitle")}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Stars */}
                <div>
                  <label className="text-sm font-bold block mb-2">{getText("submitReview.starsLabel")}</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStars(s)}
                        onMouseEnter={() => setHovered(s)}
                        onMouseLeave={() => setHovered(0)}
                        style={{ fontSize: "2rem", background: "none", border: "none", cursor: "pointer", lineHeight: 1, filter: s <= displayStars ? "none" : "grayscale(1) opacity(0.3)" }}
                      >
                        ⭐
                      </button>
                    ))}
                    <span className="ml-2 font-black self-center" style={{ color: STAR_COLORS[displayStars - 1] }}>
                      {starLabels[displayStars]}
                    </span>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="text-sm font-bold block mb-1">{getText("submitReview.nameLabel")} <span style={{ color: "#FF6B6B" }}>*</span></label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={getText("submitReview.namePlaceholder")}
                      required
                      className="nb-input flex-1"
                    />
                    <input
                      type="text"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder={getText("submitReview.agePlaceholder")}
                      className="nb-input"
                      style={{ width: "100px" }}
                    />
                  </div>
                </div>

                {/* Tag */}
                <div>
                  <label className="text-sm font-bold block mb-1">{getText("submitReview.tagLabel")}</label>
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder={getText("submitReview.tagPlaceholder")}
                    className="nb-input w-full"
                  />
                </div>

                {/* Text */}
                <div>
                  <label className="text-sm font-bold block mb-1">
                    {getText("submitReview.textLabel")} <span style={{ color: "#FF6B6B" }}>*</span>
                  </label>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={getText("submitReview.textPlaceholder")}
                    required
                    rows={4}
                    maxLength={500}
                    className="nb-input w-full"
                    style={{ resize: "vertical" }}
                  />
                  <p className="text-xs mt-1 text-right" style={{ color: text.length > 450 ? "#FF6B6B" : "#aaa" }}>
                    {text.length}/500
                  </p>
                </div>

                {error && (
                  <p className="text-sm font-bold" style={{ color: "#FF6B6B" }}>{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="nb-btn nb-btn-primary w-full justify-center"
                  style={{ padding: "14px" }}
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  {loading ? getText("submitReview.submitting") : getText("submitReview.submit")}
                </button>

                <p className="text-xs text-center" style={{ color: "#aaa" }}>
                  {getText("submitReview.modNote")}
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
