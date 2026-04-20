"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { X, MessageSquare, Send } from "lucide-react";

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const { data: session } = useSession();
  const [feedback, setFeedback] = useState("");
  const [email, setEmail] = useState(session?.user?.email || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim() || !email.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          feedback: feedback.trim(),
          email: email.trim(),
          userId: session?.user?.id || null,
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        setTimeout(() => {
          onClose();
          setSubmitted(false);
          setFeedback("");
          if (!session?.user?.email) {
            setEmail("");
          }
        }, 2000);
      } else {
        throw new Error("Failed to send feedback");
      }
    } catch (error) {
      console.error("Error sending feedback:", error);
      alert("Wystąpił błąd. Spróbuj ponownie później.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="nb-card p-6 w-full max-w-md"
        style={{ backgroundColor: "#fff" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MessageSquare size={24} />
            <h2 className="text-xl font-black">Feedback</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">✅</div>
            <h3 className="text-lg font-black mb-2">Dziękujemy!</h3>
            <p className="font-medium" style={{ color: "#555" }}>
              Twój feedback został wysłany.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-2">
                Twoja opinia *
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full p-3 border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 min-h-[120px] resize-none"
                placeholder="Co myślisz o aplikacji? Co możemy poprawić?"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="twoj@email.com"
                required
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="nb-btn flex-1"
                style={{ backgroundColor: "#f3f4f6", color: "#374151" }}
              >
                Anuluj
              </button>
              <button
                type="submit"
                disabled={!feedback.trim() || !email.trim() || isSubmitting}
                className="nb-btn nb-btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Wysyłanie...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Wyślij
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
