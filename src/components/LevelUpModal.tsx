"use client";

import { useEffect } from "react";
import { getLevelTitle } from "@/lib/levels";
import { Trophy, X } from "lucide-react";
import confetti from "canvas-confetti";
import { useModalA11y } from "@/hooks/useModalA11y";

interface LevelUpModalProps {
  level: number;
  onClose: () => void;
}

export function LevelUpModal({ level, onClose }: LevelUpModalProps) {
  const { overlayProps, containerProps } = useModalA11y({ isOpen: true, onClose, labelledById: "levelup-title" });

  useEffect(() => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: ["#FFE500", "#FF6B6B", "#00D4FF", "#B8FF57", "#000000"],
    });
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
      {...overlayProps}
    >
      <div
        className="nb-card p-8 text-center w-full max-w-sm"
        style={{ backgroundColor: "#FFE500" }}
        {...containerProps}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 nb-btn nb-btn-ghost"
          style={{ padding: "4px" }}
        >
          <X size={18} />
        </button>

        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-4xl"
          style={{ backgroundColor: "#000", border: "3px solid #000", boxShadow: "4px 4px 0px #555" }}
        >
          <Trophy size={40} color="#FFE500" strokeWidth={2.5} />
        </div>

        <div className="nb-badge mb-3 mx-auto" style={{ backgroundColor: "#000", color: "#FFE500" }}>
          LEVEL UP!
        </div>

        <h2 id="levelup-title" className="text-4xl font-black mb-1">Poziom {level}!</h2>
        <p className="text-xl font-bold mb-6">{getLevelTitle(level)}</p>

        <button
          onClick={onClose}
          className="nb-btn nb-btn-dark w-full justify-center text-lg"
          style={{ padding: "14px" }}
        >
          Jazda! 🚀
        </button>
      </div>
    </div>
  );
}
