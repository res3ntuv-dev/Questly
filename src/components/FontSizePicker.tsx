"use client";

import { useState, useEffect } from "react";
import { applyTheme } from "@/components/ThemeProvider";

const FONT_SIZES = [
  { id: "small", name: "Mały", scale: "0.9" },
  { id: "normal", name: "Normalny", scale: "1" },
  { id: "large", name: "Duży", scale: "1.15" },
  { id: "xl", name: "XL", scale: "1.3" },
];

function applyFontSize(size: string) {
  const scale = FONT_SIZES.find((s) => s.id === size)?.scale ?? "1";
  document.documentElement.style.setProperty("--font-scale", scale);
}

export function FontSizePicker() {
  const [currentSize, setCurrentSize] = useState("normal");

  useEffect(() => {
    const saved = localStorage.getItem("font-size") ?? "normal";
    setCurrentSize(saved);
    applyFontSize(saved);
  }, []);

  function handleSizeChange(size: string) {
    setCurrentSize(size);
    localStorage.setItem("font-size", size);
    applyFontSize(size);
  }

  return (
    <div className="nb-card p-6 mb-6" style={{ backgroundColor: "#fff" }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#B8FF57", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}>
          <span style={{ fontSize: "14px" }}>🅰️</span>
        </div>
        <h3 className="text-lg font-black">Rozmiar czcionki</h3>
      </div>
      <div className="flex gap-2">
        {FONT_SIZES.map((s) => (
          <button
            key={s.id}
            onClick={() => handleSizeChange(s.id)}
            className="flex-1 nb-btn"
            style={{
              padding: "12px 8px",
              backgroundColor: currentSize === s.id ? "#FFE500" : "#f0f0f0",
              border: currentSize === s.id ? "3px solid #000" : "2px solid #ccc",
              boxShadow: currentSize === s.id ? "3px 3px 0px #000" : "none",
              transform: currentSize === s.id ? "translate(-1px,-1px)" : "none",
            }}
          >
            <span style={{ fontSize: s.id === "small" ? "0.9rem" : s.id === "large" ? "1.15rem" : s.id === "xl" ? "1.3rem" : "1rem" }}>
              🅰️
            </span>
            <span className="font-black block mt-1" style={{ fontSize: "0.75rem" }}>{s.name}</span>
          </button>
        ))}
      </div>
      <p className="text-xs font-medium mt-3" style={{ color: "#666" }}>
        Dostępność: powiększ tekst dla lepszej czytelności. Ustawienie zapisuje się automatycznie.
      </p>
    </div>
  );
}
