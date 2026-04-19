"use client";

import { useState, useEffect } from "react";
import { Lightbulb, X, RefreshCw } from "lucide-react";
import { getTipForToday, getRandomTip, ADHD_TIPS, type ADHDTip } from "@/lib/adhd-tips";

interface ADHDTipProps {
  onDismiss?: () => void;
}

export function ADHDTip({ onDismiss }: ADHDTipProps) {
  const [tip, setTip] = useState<ADHDTip | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTip(getTipForToday());
  }, []);

  const handleRefresh = () => {
    let newTip = getRandomTip();
    // Avoid same tip
    while (newTip.id === tip?.id) {
      newTip = getRandomTip();
    }
    setTip(newTip);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  if (!mounted || !tip || !isVisible) return null;

  const categoryColors: Record<string, string> = {
    focus: "#00D4FF",
    starting: "#B8FF57",
    overwhelm: "#FF6B6B",
    energy: "#FFE500",
    time: "#FFB347",
    rest: "#c084fc",
  };

  return (
    <div
      className="nb-card p-4 mb-4 relative"
      style={{
        backgroundColor: "#fff",
        borderLeft: `6px solid ${categoryColors[tip.category] || "#FFE500"}`,
        animation: "slideDown 0.3s ease-out",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: categoryColors[tip.category] || "#FFE500",
              border: "2px solid #000",
              boxShadow: "2px 2px 0px #000",
            }}
          >
            <Lightbulb size={16} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-wide" style={{ color: "#555" }}>
              Tip na dziś
            </p>
            <p className="text-xs font-bold" style={{ color: categoryColors[tip.category] || "#000" }}>
              {tip.emoji} {tip.category.toUpperCase()}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={handleRefresh}
            className="nb-btn nb-btn-ghost"
            style={{ padding: "6px" }}
            title="Inny tip"
          >
            <RefreshCw size={14} />
          </button>
          <button
            onClick={handleDismiss}
            className="nb-btn nb-btn-ghost"
            style={{ padding: "6px" }}
            title="Ukryj"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <p className="font-bold text-sm mt-3 leading-relaxed" style={{ color: "#111" }}>
        {tip.content}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-2" style={{ borderTop: "1px dashed #e0e0e0" }}>
        <span className="text-xs font-medium" style={{ color: "#888" }}>
          #{tip.category} • {ADHD_TIPS.length} tips w bazie
        </span>
        <button
          onClick={handleRefresh}
          className="text-xs font-bold hover:underline"
          style={{ color: categoryColors[tip.category] || "#000" }}
        >
          Losuj inny ↻
        </button>
      </div>
    </div>
  );
}
