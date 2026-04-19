import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="text-center max-w-md">
        <div
          className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl font-black mx-auto mb-6"
          style={{ backgroundColor: "#FFE500", border: "4px solid #000", boxShadow: "6px 6px 0px #000" }}
        >
          404
        </div>
        <h1 className="text-4xl font-black mb-3">Strona nie istnieje</h1>
        <p className="font-medium mb-8" style={{ color: "#555" }}>
          Hej, może ten krok się zgubił? Wróćmy na właściwy tor.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="nb-btn nb-btn-primary justify-center" style={{ padding: "12px 28px" }}>
            <ArrowLeft size={18} /> Strona główna
          </Link>
          <Link href="/app" className="nb-btn nb-btn-ghost justify-center" style={{ padding: "12px 28px" }}>
            Otwórz aplikację
          </Link>
        </div>
      </div>
    </div>
  );
}
