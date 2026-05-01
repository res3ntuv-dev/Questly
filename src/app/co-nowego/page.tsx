import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CHANGELOG } from "@/lib/changelog";

export default function ChangelogPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFEF0" }}>
      <div className="max-w-2xl mx-auto px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 font-bold mb-8" style={{ color: "#555" }}>
          <ArrowLeft size={18} /> Strona główna
        </Link>

        <div className="mb-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-black text-sm mb-4"
            style={{ backgroundColor: "#B8FF57", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
          >
            📋 Co nowego
          </div>
          <h1 className="text-4xl font-black mb-2">Changelog</h1>
          <p className="font-medium" style={{ color: "#555" }}>
            Historia aktualizacji Questly — aplikacja stale się rozwija.
          </p>
        </div>

        <div className="space-y-8">
          {CHANGELOG.map((release) => (
            <div key={release.version} className="nb-card p-6" style={{ backgroundColor: "#fff" }}>
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <div
                  className="font-black text-lg"
                  style={{ minWidth: "48px" }}
                >
                  v{release.version}
                </div>
                <div
                  className="px-3 py-1 rounded-lg font-black text-sm"
                  style={{ backgroundColor: release.badgeColor, border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}
                >
                  {release.badge}
                </div>
                <div className="font-medium text-sm" style={{ color: "#888" }}>{release.date}</div>
              </div>
              <ul className="space-y-2">
                {release.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-medium">
                    <span style={{ color: "#B8FF57", flexShrink: 0, marginTop: "2px" }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 nb-card p-6 text-center" style={{ backgroundColor: "#FFE500" }}>
          <p className="font-black text-lg mb-1">Masz pomysł na nową funkcję?</p>
          <p className="font-medium mb-5" style={{ color: "#555" }}>Napisz do nas — najlepsze sugestie trafiają do kolejnego release.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link
              href="/support"
              className="nb-btn nb-btn-dark"
              style={{ padding: "12px 28px" }}
            >
              Wyślij feedback →
            </Link>
            <Link
              href="/app"
              className="nb-btn nb-btn-ghost"
              style={{ padding: "12px 28px" }}
            >
              Otwórz aplikację
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
