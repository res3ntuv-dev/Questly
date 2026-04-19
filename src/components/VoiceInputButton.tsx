"use client";

import { Mic, MicOff, Loader2 } from "lucide-react";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { useEffect } from "react";
import { logger } from "@/lib/logger";

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export function VoiceInputButton({ onTranscript, disabled }: VoiceInputButtonProps) {
  const { isListening, transcript, error, isSupported, startListening, stopListening, reset } = useVoiceInput();

  // Send transcript when listening stops and we have content
  useEffect(() => {
    if (!isListening && transcript) {
      onTranscript(transcript);
      reset();
    }
  }, [isListening, transcript, onTranscript, reset]);

  // Show error toast if needed
  useEffect(() => {
    if (error) {
      // Could add toast here, but for now just logger
      logger.warn("Voice input error", { error });
    }
  }, [error]);

  if (!isSupported) return null;

  return (
    <button
      type="button"
      onClick={isListening ? stopListening : startListening}
      disabled={disabled}
      className="nb-btn nb-btn-ghost relative"
      style={{
        padding: "10px",
        backgroundColor: isListening ? "#FF6B6B" : undefined,
        color: isListening ? "#fff" : undefined,
        animation: isListening ? "pulse 1.5s infinite" : undefined,
      }}
      title={isListening ? "Zatrzymaj nagrywanie" : "Dodaj głosowo (polski)"}
      aria-label={isListening ? "Zatrzymaj nagrywanie głosowe" : "Rozpocznij nagrywanie głosowe"}
      aria-pressed={isListening}
      aria-disabled={disabled}
    >
      {isListening ? (
        <Loader2 size={20} className="animate-spin" />
      ) : (
        <Mic size={20} />
      )}
      
      {/* Recording indicator */}
      {isListening && (
        <span
          className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
          style={{
            backgroundColor: "#FF6B6B",
            border: "2px solid #000",
            animation: "pulse 1s infinite",
          }}
        />
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
      `}</style>
    </button>
  );
}
