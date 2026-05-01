export function ErrorFallback({ error, reset }: { error?: Error; reset: () => void }) {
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
        {process.env.NODE_ENV === "development" && error && (
          <details className="text-left mb-6 p-4 bg-red-50 border-2 border-red-200 rounded">
            <summary className="font-bold cursor-pointer">Szczegóły błędu (dev)</summary>
            <pre className="mt-2 text-xs overflow-auto">{error.stack}</pre>
          </details>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="nb-btn nb-btn-primary justify-center"
            style={{ padding: "12px 28px" }}
            aria-label="Spróbuj załadować stronę ponownie"
          >
            🔄 Spróbuj ponownie
          </button>
          <a
            href="/"
            className="nb-btn nb-btn-ghost justify-center"
            style={{ padding: "12px 28px" }}
            aria-label="Przejdź do strony głównej"
          >
            Strona główna
          </a>
        </div>
      </div>
    </div>
  );
}
