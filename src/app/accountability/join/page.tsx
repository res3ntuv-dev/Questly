"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Users, Check, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function JoinAccountabilityPage() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [joining, setJoining] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/login?redirect=/accountability/join?token=${token}`);
    }
  }, [status, router, token]);

  async function joinPartner() {
    if (!token) return;
    setJoining(true);
    setError("");
    const res = await fetch("/api/accountability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shareToken: token }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Błąd"); }
    else { setDone(true); }
    setJoining(false);
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#FFFEF0" }}>
        <Loader2 size={32} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="nb-card p-8 w-full text-center" style={{ maxWidth: "420px", backgroundColor: "#fff" }}>
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5"
          style={{ backgroundColor: "#FFE500", border: "3px solid #000", boxShadow: "4px 4px 0 #000" }}
        >
          {done ? <Check size={36} /> : <Users size={36} />}
        </div>

        {done ? (
          <>
            <h1 className="font-black text-2xl mb-2">Zaproszenie wysłane! 🎉</h1>
            <p className="font-medium mb-6" style={{ color: "#666" }}>
              Twoje zaproszenie zostało wysłane. Partner otrzyma powiadomienie i będzie mógł je zaakceptować.
            </p>
            <Link href="/accountability" className="nb-btn nb-btn-primary w-full justify-center" style={{ padding: "12px" }}>
              <ArrowRight size={16} /> Przejdź do partnerów
            </Link>
          </>
        ) : (
          <>
            <h1 className="font-black text-2xl mb-2">Zaproszenie do współpracy</h1>
            <p className="font-medium mb-6" style={{ color: "#666" }}>
              Ktoś zaprasza Cię do bycia partnerem produktywności w Questly. Partnerzy motywują się nawzajem i widzą swoje postępy.
            </p>
            {error && (
              <div className="nb-card p-3 mb-4" style={{ backgroundColor: "#FFE0E0", border: "2px solid #FF6B6B" }}>
                <p className="font-bold text-sm" style={{ color: "#FF6B6B" }}>{error}</p>
              </div>
            )}
            {!token ? (
              <p className="font-bold" style={{ color: "#FF6B6B" }}>Nieprawidłowy link zaproszenia.</p>
            ) : (
              <div className="flex flex-col gap-3">
                <button
                  onClick={joinPartner}
                  disabled={joining}
                  className="nb-btn nb-btn-primary justify-center"
                  style={{ padding: "14px" }}
                >
                  {joining ? <Loader2 size={18} className="animate-spin" /> : <Users size={18} />}
                  Akceptuj zaproszenie
                </button>
                <Link href="/app" className="nb-btn nb-btn-ghost justify-center" style={{ padding: "10px" }}>
                  Anuluj
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
