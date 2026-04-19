"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="text-center max-w-md">
        <div
          className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl mx-auto mb-6"
          style={{ backgroundColor: "#FF6B6B", border: "4px solid #000", boxShadow: "6px 6px 0px #000" }}
        >
          💥
        </div>
        <h1 className="text-4xl font-black mb-3">Coś poszło nie tak</h1>
        <p className="font-medium mb-2" style={{ color: "#555" }}>
          Błąd został zgłoszony automatycznie. Możesz spróbować ponownie.
        </p>
        {error.digest && (
          <p className="text-xs font-bold mb-6" style={{ color: "#aaa" }}>
            ID błędu: {error.digest}
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="nb-btn nb-btn-primary justify-center"
            style={{ padding: "12px 28px" }}
          >
            🔄 Spróbuj ponownie
          </button>
          <a href="/" className="nb-btn nb-btn-ghost justify-center" style={{ padding: "12px 28px" }}>
            Strona główna
          </a>
        </div>
      </div>
    </div>
  );
}
