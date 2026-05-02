"use client";

import { useLanguage } from "@/lib/language-context";

interface ToastManagerProps {
  achievementToast: { title: string; emoji: string } | null;
  allTasksDone: boolean;
  onAllTasksDoneClose: () => void;
}

export function ToastManager({ achievementToast, allTasksDone, onAllTasksDoneClose }: ToastManagerProps) {
  const { t } = useLanguage();

  return (
    <>
      {achievementToast && (
        <div className="fixed bottom-6 right-6 z-50 nb-card p-4" style={{ backgroundColor: "#FFE500", border: "3px solid #000" }}>
          <div className="flex items-center gap-3">
            <span className="text-2xl">{achievementToast.emoji}</span>
            <div>
              <p className="font-black text-sm">Osiągnięcie odblokowane!</p>
              <p className="font-bold">{achievementToast.title}</p>
            </div>
          </div>
        </div>
      )}

      {allTasksDone && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
          onClick={onAllTasksDoneClose}
        >
          <div className="nb-card p-8 text-center max-w-md" style={{ backgroundColor: "#B8FF57" }} onClick={(e) => e.stopPropagation()}>
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-black mb-2">{t("app.allDone.title") as string}</h2>
            <p className="font-medium mb-6">{t("app.allDone.subtitle") as string}</p>
            <button onClick={onAllTasksDoneClose} className="nb-btn nb-btn-primary">{t("app.allDone.button") as string}</button>
          </div>
        </div>
      )}
    </>
  );
}
