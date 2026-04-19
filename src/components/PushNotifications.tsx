"use client";

import { useState, useEffect } from "react";
import { Bell, BellOff, Loader2, CheckCircle2 } from "lucide-react";

export function PushNotifications() {
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator && "PushManager" in window) {
      setSupported(true);
      setPermission(Notification.permission);

      navigator.serviceWorker.register("/sw.js").then(async (reg) => {
        const sub = await reg.pushManager.getSubscription();
        setSubscribed(!!sub);
      }).catch(() => {});
    }
  }, []);

  async function subscribe() {
    setLoading(true);
    try {
      const reg = await navigator.serviceWorker.ready;

      const keyRes = await fetch("/api/user/push");
      const { publicKey } = await keyRes.json();

      if (!publicKey) {
        setError("Powiadomienia nie są skonfigurowane. Skontaktuj się z administratorem.");
        setLoading(false);
        return;
      }

      const permission = await Notification.requestPermission();
      setPermission(permission);

      if (permission !== "granted") {
        setLoading(false);
        return;
      }

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      await fetch("/api/user/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub),
      });

      setSubscribed(true);
    } catch (e) {
      console.error("Push subscribe error:", e);
    }
    setLoading(false);
  }

  async function unsubscribe() {
    setLoading(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/user/push", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setSubscribed(false);
    } catch (e) {
      console.error("Push unsubscribe error:", e);
    }
    setLoading(false);
  }

  if (!supported) return null;

  if (permission === "denied") {
    return (
      <div className="nb-card p-4 text-sm font-medium" style={{ backgroundColor: "#f9f8e8", border: "2px solid #000" }}>
        <BellOff size={16} className="inline mr-2" />
        Notyfikacje zablokowane w przeglądarce. Odblokuj w ustawieniach strony.
      </div>
    );
  }

  return (
    <div className="nb-card p-5" style={{ backgroundColor: "#fff" }}>
      {error && (
        <p className="text-xs font-bold mb-3" style={{ color: "#FF6B6B" }}>{error}</p>
      )}
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: subscribed ? "#B8FF57" : "#FFE500", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
        >
          {subscribed ? <Bell size={16} strokeWidth={2.5} /> : <BellOff size={16} strokeWidth={2.5} />}
        </div>
        <h3 className="font-black">Przypomnienia</h3>
        {subscribed && (
          <span className="nb-badge" style={{ backgroundColor: "#B8FF57", fontSize: "0.7rem" }}>
            <CheckCircle2 size={10} /> Włączone
          </span>
        )}
      </div>
      <p className="text-sm font-medium mb-4" style={{ color: "#555" }}>
        {subscribed
          ? "Dostaniesz przypomnienie gdy nie zrobisz dziś żadnego kroku."
          : "Włącz powiadomienia — codzienne przypomnienie o 20:00 jeśli nie zrobiłeś kroku."}
      </p>
      {subscribed ? (
        <button
          onClick={unsubscribe}
          disabled={loading}
          className="nb-btn nb-btn-ghost w-full justify-center"
          style={{ padding: "10px" }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <><BellOff size={16} /> Wyłącz</>}
        </button>
      ) : (
        <button
          onClick={subscribe}
          disabled={loading}
          className="nb-btn nb-btn-primary w-full justify-center"
          style={{ padding: "10px" }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <><Bell size={16} /> Włącz przypomnienia</>}
        </button>
      )}
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray.buffer as ArrayBuffer;
}
