"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Users, Plus, Check, X, Trash2, Copy, Loader2, RefreshCw } from "lucide-react";
import Link from "next/link";

type PartnerUser = { id: string; name: string | null; image: string | null };
type Pair = {
  id: string;
  status: string;
  partner?: PartnerUser;
  requester?: PartnerUser;
};

export default function AccountabilityPage() {
  const { status } = useSession();
  const router = useRouter();

  const [pairs, setPairs] = useState<{ sent: Pair[]; received: Pair[] }>({ sent: [], received: [] });
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [inviteToken, setInviteToken] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [generatingToken, setGeneratingToken] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchAll = useCallback(async () => {
    const [pairsRes, tokenRes] = await Promise.all([
      fetch("/api/accountability"),
      fetch("/api/user/share"),
    ]);
    if (pairsRes.ok) setPairs(await pairsRes.json());
    if (tokenRes.ok) {
      const d = await tokenRes.json();
      setShareToken(d.token);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (status === "authenticated") fetchAll();
  }, [status, fetchAll]);

  async function generateToken() {
    setGeneratingToken(true);
    const res = await fetch("/api/user/share", { method: "POST" });
    if (res.ok) {
      const d = await res.json();
      setShareToken(d.token);
    }
    setGeneratingToken(false);
  }

  async function copyLink() {
    if (!shareToken) return;
    const url = `${window.location.origin}/accountability/join?token=${shareToken}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function sendInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteToken.trim()) return;
    setSending(true);
    setError("");
    const res = await fetch("/api/accountability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shareToken: inviteToken.trim() }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Błąd"); }
    else { setInviteToken(""); fetchAll(); }
    setSending(false);
  }

  async function respond(pairId: string, status: "accepted" | "rejected") {
    await fetch(`/api/accountability/${pairId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchAll();
  }

  async function removePair(pairId: string) {
    await fetch(`/api/accountability/${pairId}`, { method: "DELETE" });
    fetchAll();
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={32} className="animate-spin" />
      </div>
    );
  }

  const accepted = [
    ...pairs.sent.filter((p) => p.status === "accepted"),
    ...pairs.received.filter((p) => p.status === "accepted"),
  ];
  const pendingReceived = pairs.received.filter((p) => p.status === "pending");
  const pendingSent = pairs.sent.filter((p) => p.status === "pending");

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <header style={{ borderBottom: "3px solid #000", backgroundColor: "#FFFEF0" }} className="sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/app" className="nb-btn nb-btn-ghost" style={{ padding: "6px 12px" }}>
            <ArrowLeft size={18} /> Wróć
          </Link>
          <span className="font-black text-lg">👥 Partner produktywności</span>
          <button onClick={fetchAll} className="nb-btn nb-btn-ghost" style={{ padding: "6px 10px" }}>
            <RefreshCw size={16} />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* My share link */}
        <div className="nb-card p-5" style={{ backgroundColor: "#fff" }}>
          <p className="font-black mb-1">Twój link zaproszenia</p>
          <p className="text-sm font-medium mb-3" style={{ color: "#666" }}>
            Podziel się tym linkiem, aby ktoś mógł Cię zaprosić jako partnera produktywności.
          </p>
          {shareToken ? (
            <div className="flex gap-2">
              <input
                readOnly
                value={`${typeof window !== "undefined" ? window.location.origin : ""}/accountability/join?token=${shareToken}`}
                className="nb-input flex-1 text-xs"
                style={{ fontFamily: "monospace" }}
              />
              <button onClick={copyLink} className="nb-btn nb-btn-primary" style={{ padding: "8px 14px", flexShrink: 0 }}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Skopiowano!" : "Kopiuj"}
              </button>
            </div>
          ) : (
            <button onClick={generateToken} disabled={generatingToken} className="nb-btn nb-btn-primary">
              {generatingToken ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              Wygeneruj link
            </button>
          )}
        </div>

        {/* Invite by token */}
        <div className="nb-card p-5" style={{ backgroundColor: "#fff" }}>
          <p className="font-black mb-1">Zaproś partnera</p>
          <p className="text-sm font-medium mb-3" style={{ color: "#666" }}>
            Wklej token partnera (ostatnia część jego linku) lub pełny link.
          </p>
          <form onSubmit={sendInvite} className="flex gap-2">
            <input
              value={inviteToken}
              onChange={(e) => {
                const val = e.target.value;
                const match = val.match(/token=([a-zA-Z0-9_-]+)/);
                setInviteToken(match ? match[1] : val);
              }}
              placeholder="Token lub link zaproszenia"
              className="nb-input flex-1"
            />
            <button type="submit" disabled={sending || !inviteToken.trim()} className="nb-btn nb-btn-primary" style={{ flexShrink: 0 }}>
              {sending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              Zaproś
            </button>
          </form>
          {error && <p className="text-sm font-bold mt-2" style={{ color: "#FF6B6B" }}>{error}</p>}
        </div>

        {/* Pending invites received */}
        {pendingReceived.length > 0 && (
          <section>
            <h2 className="font-black text-sm mb-3 uppercase tracking-wider" style={{ color: "#FFB347" }}>
              ⏳ Oczekujące zaproszenia ({pendingReceived.length})
            </h2>
            <div className="flex flex-col gap-2">
              {pendingReceived.map((p) => (
                <div key={p.id} className="nb-card p-4 flex items-center gap-3" style={{ backgroundColor: "#fff" }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg flex-shrink-0"
                    style={{ backgroundColor: "#FFE500", border: "2px solid #000" }}>
                    {p.requester?.name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div className="flex-1">
                    <p className="font-black text-sm">{p.requester?.name ?? "Nieznany użytkownik"}</p>
                    <p className="text-xs font-medium" style={{ color: "#888" }}>Chce być Twoim partnerem</p>
                  </div>
                  <button onClick={() => respond(p.id, "accepted")} className="nb-btn nb-btn-ghost" style={{ padding: "6px", color: "#B8FF57" }} title="Akceptuj">
                    <Check size={18} />
                  </button>
                  <button onClick={() => respond(p.id, "rejected")} className="nb-btn nb-btn-ghost" style={{ padding: "6px", color: "#FF6B6B" }} title="Odrzuć">
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Active partners */}
        <section>
          <h2 className="font-black text-sm mb-3 uppercase tracking-wider" style={{ color: "#B8FF57" }}>
            ✅ Aktywni partnerzy ({accepted.length})
          </h2>
          {accepted.length === 0 ? (
            <div className="nb-card p-8 text-center" style={{ backgroundColor: "#fff" }}>
              <Users size={32} className="mx-auto mb-3" style={{ color: "#ccc" }} />
              <p className="font-bold text-sm" style={{ color: "#888" }}>
                Brak aktywnych partnerów.<br />Wyślij zaproszenie lub poczekaj na akceptację.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {accepted.map((p) => {
                const other = p.partner ?? p.requester;
                return (
                  <div key={p.id} className="nb-card p-4 flex items-center gap-3" style={{ backgroundColor: "#fff" }}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg flex-shrink-0"
                      style={{ backgroundColor: "#B8FF57", border: "2px solid #000" }}>
                      {other?.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <div className="flex-1">
                      <p className="font-black text-sm">{other?.name ?? "Partner"}</p>
                      <p className="text-xs font-medium" style={{ color: "#888" }}>Partner produktywności ✅</p>
                    </div>
                    <button onClick={() => removePair(p.id)} className="nb-btn nb-btn-ghost" style={{ padding: "6px", color: "#FF6B6B" }} title="Usuń partnera">
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Pending sent */}
        {pendingSent.length > 0 && (
          <section>
            <h2 className="font-black text-sm mb-3 uppercase tracking-wider" style={{ color: "#aaa" }}>
              📨 Wysłane zaproszenia ({pendingSent.length})
            </h2>
            <div className="flex flex-col gap-2">
              {pendingSent.map((p) => (
                <div key={p.id} className="nb-card p-4 flex items-center gap-3" style={{ backgroundColor: "#f9f9f9" }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg flex-shrink-0"
                    style={{ backgroundColor: "#e0e0e0", border: "2px solid #ccc" }}>
                    {p.partner?.name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div className="flex-1">
                    <p className="font-black text-sm">{p.partner?.name ?? "Oczekiwanie..."}</p>
                    <p className="text-xs font-medium" style={{ color: "#aaa" }}>Oczekuje na akceptację</p>
                  </div>
                  <button onClick={() => removePair(p.id)} className="nb-btn nb-btn-ghost" style={{ padding: "6px", color: "#aaa" }} title="Anuluj zaproszenie">
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
