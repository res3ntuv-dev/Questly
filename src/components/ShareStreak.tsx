"use client";

import { Share2 } from "lucide-react";
import { useRef, useState } from "react";

type Props = {
  streakDays: number;
  totalXP: number;
  level: number;
  levelTitle: string;
  name: string;
};

export function ShareStreak({ streakDays, totalXP, level, levelTitle, name }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sharing, setSharing] = useState(false);

  function drawCard(): Promise<Blob | null> {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) return resolve(null);
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(null);

      const W = 600;
      const H = 315;
      canvas.width = W;
      canvas.height = H;

      // Tło
      ctx.fillStyle = "#FFFEF0";
      ctx.fillRect(0, 0, W, H);

      // Border neo-brutalism
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W - 6, H - 6);

      // Żółty accent blok
      ctx.fillStyle = "#FFE500";
      ctx.fillRect(0, 0, 12, H);

      // Logo Q
      ctx.fillStyle = "#FFE500";
      roundRect(ctx, 40, 30, 52, 52, 10);
      ctx.fill();
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 3;
      roundRect(ctx, 40, 30, 52, 52, 10);
      ctx.stroke();
      ctx.fillStyle = "#000";
      ctx.font = "bold 28px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Q", 66, 67);

      // Questly
      ctx.fillStyle = "#000";
      ctx.font = "bold 22px Arial";
      ctx.textAlign = "left";
      ctx.fillText("Questly", 104, 65);

      // Imię
      const displayName = name || "Użytkownik";
      ctx.fillStyle = "#555";
      ctx.font = "16px Arial";
      ctx.fillText(displayName, 40, 120);

      // Duży streak
      ctx.fillStyle = "#FF6B6B";
      roundRect(ctx, 40, 140, 180, 110, 12);
      ctx.fill();
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 3;
      roundRect(ctx, 40, 140, 180, 110, 12);
      ctx.stroke();

      ctx.fillStyle = "#000";
      ctx.font = "bold 56px Arial";
      ctx.textAlign = "center";
      ctx.fillText(`${streakDays}`, 130, 210);
      ctx.font = "bold 14px Arial";
      ctx.fillText("🔥 dni passy", 130, 238);

      // XP box
      ctx.fillStyle = "#FFE500";
      roundRect(ctx, 240, 140, 150, 110, 12);
      ctx.fill();
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 3;
      roundRect(ctx, 240, 140, 150, 110, 12);
      ctx.stroke();

      ctx.fillStyle = "#000";
      ctx.font = "bold 44px Arial";
      ctx.textAlign = "center";
      ctx.fillText(`${totalXP}`, 315, 207);
      ctx.font = "bold 14px Arial";
      ctx.fillText("⚡ XP", 315, 235);

      // Level box
      ctx.fillStyle = "#B8FF57";
      roundRect(ctx, 410, 140, 150, 110, 12);
      ctx.fill();
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 3;
      roundRect(ctx, 410, 140, 150, 110, 12);
      ctx.stroke();

      ctx.fillStyle = "#000";
      ctx.font = "bold 44px Arial";
      ctx.textAlign = "center";
      ctx.fillText(`${level}`, 485, 207);
      ctx.font = "bold 12px Arial";
      ctx.fillText(`Lv — ${levelTitle}`, 485, 232);

      // Tagline
      ctx.fillStyle = "#000";
      ctx.font = "bold 15px Arial";
      ctx.textAlign = "left";
      ctx.fillText("Ogarniaj ADHD, jeden krok na raz.", 40, 290);

      canvas.toBlob((blob) => resolve(blob), "image/png");
    });
  }

  function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  async function handleShare() {
    setSharing(true);
    const blob = await drawCard();
    if (!blob) { setSharing(false); return; }

    const file = new File([blob], "questly-streak.png", { type: "image/png" });
    const text = `🔥 ${streakDays}-dniowa passa na Questly! ⚡ ${totalXP} XP | Poziom ${level} — ${levelTitle}\n\nOgarniaj ADHD, jeden krok na raz 👉 https://questly.app`;

    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text });
        setSharing(false);
        return;
      } catch {
        // fallback
      }
    }

    // Fallback: Twitter
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(twitterUrl, "_blank");
    setSharing(false);
  }

  return (
    <>
      <canvas ref={canvasRef} style={{ display: "none" }} />
      <button
        onClick={handleShare}
        disabled={sharing}
        className="nb-btn nb-btn-ghost w-full justify-center"
        style={{ gap: "8px" }}
      >
        <Share2 size={16} />
        {sharing ? "Przygotowuję..." : "Udostępnij passę"}
      </button>
    </>
  );
}
