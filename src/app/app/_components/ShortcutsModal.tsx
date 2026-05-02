"use client";

interface ShortcutsModalProps {
  onClose: () => void;
}

export function ShortcutsModal({ onClose }: ShortcutsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div className="nb-card p-6 w-full max-w-sm" style={{ backgroundColor: "#fff" }} onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-black mb-4">Skróty klawiszowe</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">N</kbd> <span>Nowe zadanie</span></div>
          <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">F</kbd> <span>Focus Mode</span></div>
          <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">D</kbd> <span>Zrobione</span></div>
          <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">S</kbd> <span>Pomiń krok</span></div>
          <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">T</kbd> <span>Timer</span></div>
          <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">C</kbd> <span>Check-in</span></div>
          <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">?</kbd> <span>Ta pomoc</span></div>
          <div className="flex justify-between"><kbd className="font-bold bg-gray-100 px-2 rounded">Ctrl+K</kbd> <span>Command Palette</span></div>
        </div>
        <button onClick={onClose} className="nb-btn nb-btn-primary w-full mt-4">Zamknij</button>
      </div>
    </div>
  );
}
