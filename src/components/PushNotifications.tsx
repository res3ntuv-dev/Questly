"use client";

import { useState, useEffect } from "react";
import { Bell, BellOff, Loader2, CheckCircle2 } from "lucide-react";

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => i);

export function PushNotifications() {
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reminderHour, setReminderHour] = useState(20);
  const [savingHour, setSavingHour] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && "PushManager" in window) {
      setSupported(true);
      setPermission(Notification.permission);

      navigator.serviceWorker.register("/sw.js").then(async (reg) => {
        const sub = await reg.pushManager.getSubscription();
        setSubscribed(!!sub);
      }).catch(() => {});
    }
    fetch("/api/user/reminder-hour")
      .then((r) => r.json())
      .then((d) => { if (typeof d.reminderHour === "number") setReminderHour(d.reminderHour); })
      .catch(() => {});
  }, []);

  async function saveReminderHour(hour: number) {
    setSavingHour(true);
    setReminderHour(hour);
    await fetch("/api/user/reminder-hour", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reminderHour: hour }),
    }).catch(() => {});
    setSavingHour(false);
  }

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
          ? `Dostaniesz przypomnienie o ${String(reminderHour).padStart(2, "0")}:00 gdy nie zrobisz dziś żadnego kroku.`
          : "Włącz powiadomienia — codzienne przypomnienie jeśli nie zrobiłeś kroku."}
      </p>

      {subscribed && (
        <div className="flex items-center gap-3 mb-4">
          <label className="text-sm font-bold flex-shrink-0">Godzina:</label>
          <select
            value={reminderHour}
            onChange={(e) => saveReminderHour(Number(e.target.value))}
            disabled={savingHour}
            className="nb-input flex-1"
            style={{ padding: "6px 10px", fontSize: "0.9rem" }}
          >
            {HOUR_OPTIONS.map((h) => (
              <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>
            ))}
          </select>
          {savingHour && <Loader2 size={14} className="animate-spin" style={{ color: "#aaa" }} />}
        </div>
      )}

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
