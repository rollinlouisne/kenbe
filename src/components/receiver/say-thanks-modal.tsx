"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface SayThanksModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionId: string;
  senderName: string;
  onSuccess: () => void;
}

export default function SayThanksModal({
  isOpen,
  onClose,
  transactionId,
  senderName,
  onSuccess,
}: SayThanksModalProps) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!message.trim()) {
      setError("Please write a message.");
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/receiver/transactions/${transactionId}/thanks`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: message.trim() }),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to send");
      }

      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSending(false);
    }
  };

  const remaining = 500 - message.length;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in-up">
      {/* Bottom-sheet style on mobile, centered modal on desktop */}
      <div className="w-full sm:max-w-md kenbe-card bg-white dark:bg-zinc-900 rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl animate-slide-in-up">
        {/* Drag handle (mobile) */}
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:hidden" />

        {/* Header */}
        <div className="mb-5 text-center">
          <span className="text-4xl">💛</span>
          <h2 className="mt-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Say Thanks
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Send a note to{" "}
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">
              {senderName}
            </span>
          </p>
        </div>

        {/* Message input */}
        <div className="mb-4">
          <textarea
            className="kenbe-input min-h-[120px] resize-none text-base"
            placeholder="Mèsi anpil! Thank you so much for your kindness…"
            value={message}
            onChange={(e) => {
              if (e.target.value.length <= 500) {
                setMessage(e.target.value);
                setError(null);
              }
            }}
            rows={4}
            autoFocus
          />
          <div className="mt-1.5 flex items-center justify-between">
            {error && (
              <p className="text-xs text-red-500">{error}</p>
            )}
            <p
              className={cn(
                "ml-auto text-xs",
                remaining < 50
                  ? "text-amber-500"
                  : "text-zinc-400 dark:text-zinc-500"
              )}
            >
              {remaining} remaining
            </p>
          </div>
        </div>

        {/* Quick phrases */}
        <div className="mb-5 flex flex-wrap gap-2">
          {["Mèsi anpil! 🙏", "God bless you! ❤️", "This means so much! 🥹", "Love you! 💕"].map(
            (phrase) => (
              <button
                key={phrase}
                onClick={() => setMessage(phrase)}
                className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:border-sand-400 hover:bg-sand-50 hover:text-sand-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-sand-600 dark:hover:bg-sand-900/20"
              >
                {phrase}
              </button>
            )
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isSending}
            className="kenbe-btn-secondary flex-1 py-3 text-sm disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={!message.trim() || isSending}
            className={cn(
              "flex-1 rounded-xl bg-gradient-to-r from-sand-400 to-sand-500 py-3 text-sm font-semibold text-white shadow-lg shadow-sand-500/25 transition-all hover:shadow-xl hover:shadow-sand-500/30",
              (!message.trim() || isSending) &&
                "cursor-not-allowed opacity-50 shadow-none"
            )}
          >
            {isSending ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Sending…
              </span>
            ) : (
              "Send Thanks 💛"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
