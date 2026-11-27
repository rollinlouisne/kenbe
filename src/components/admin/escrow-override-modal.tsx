"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface EscrowTransaction {
  id: string;
  referenceId: string;
  amount: number;
  status: string;
  senderName: string;
  receiverName: string;
  partnerName: string;
  proofUrl?: string;
}

interface EscrowOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: EscrowTransaction;
  onSuccess: () => void;
}

type OverrideAction = "FORCE_CAPTURE" | "REFUND" | "DISPUTE" | null;

const actionConfig = {
  FORCE_CAPTURE: {
    label: "Force Capture",
    description: "Release funds to the receiver immediately",
    color: "bg-kenbe-dark hover:bg-kenbe-forest text-kenbe-accent",
    ringColor: "ring-kenbe-dark",
  },
  REFUND: {
    label: "Refund Sender",
    description: "Return all funds to the original sender",
    color: "bg-amber-500 hover:bg-amber-400 text-white",
    ringColor: "ring-amber-500",
  },
  DISPUTE: {
    label: "Mark Disputed",
    description: "Flag for investigation and freeze funds",
    color: "bg-red-600 hover:bg-red-500 text-white",
    ringColor: "ring-red-600",
  },
} as const;

export default function EscrowOverrideModal({
  isOpen,
  onClose,
  transaction,
  onSuccess,
}: EscrowOverrideModalProps) {
  const [selectedAction, setSelectedAction] = useState<OverrideAction>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!selectedAction || reason.trim().length < 10) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/transactions/${transaction.id}/override`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: selectedAction,
          reason: reason.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to process override");
      }

      onSuccess();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (submitting) return;
    setSelectedAction(null);
    setReason("");
    setError(null);
    onClose();
  };

  const isValid = selectedAction && reason.trim().length >= 10;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg rounded-modal bg-white shadow-modal animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--kenbe-border)] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-kenbe-nearblack">
              Escrow Override
            </h2>
            <p className="text-xs text-kenbe-charcoal font-mono mt-0.5">
              {transaction.referenceId}
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={submitting}
            className="flex h-8 w-8 items-center justify-center rounded-card text-kenbe-charcoal hover:bg-[var(--kenbe-surface-hover)] hover:text-kenbe-dark transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Transaction Summary */}
          <div className="rounded-card bg-[var(--kenbe-surface-hover)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-kenbe-charcoal">Amount</span>
              <span className="text-lg font-bold text-kenbe-nearblack">
                ${transaction.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="h-px bg-[var(--kenbe-border)]" />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Sender</p>
                <p className="mt-0.5 font-medium text-kenbe-dark">{transaction.senderName}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Receiver</p>
                <p className="mt-0.5 font-medium text-kenbe-dark">{transaction.receiverName}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Partner</p>
                <p className="mt-0.5 font-medium text-kenbe-dark">{transaction.partnerName}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Status</p>
                <p className="mt-0.5 font-medium text-kenbe-dark">{transaction.status.replace(/_/g, " ")}</p>
              </div>
            </div>

            {transaction.proofUrl && (
              <>
                <div className="h-px bg-zinc-200 dark:bg-zinc-700" />
                <a
                  href={transaction.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-kenbe-dark hover:text-kenbe-forest transition-colors underline decoration-kenbe-dark decoration-2"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                  </svg>
                  View Delivery Proof
                </a>
              </>
            )}
          </div>

          {/* Action Selection */}
          <div>
            <p className="kenbe-label mb-3">Select Override Action</p>
            <div className="grid grid-cols-1 gap-2">
              {(Object.entries(actionConfig) as [OverrideAction & string, typeof actionConfig.FORCE_CAPTURE][]).map(
                ([key, config]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedAction(key as OverrideAction)}
                    disabled={submitting}
                    className={cn(
                      "flex items-center justify-between rounded-xl p-3.5 text-left ring-2 ring-inset transition-all duration-150",
                      selectedAction === key
                        ? `${config.ringColor} bg-[var(--kenbe-surface-hover)]`
                        : "ring-[var(--kenbe-border)] hover:ring-[var(--kenbe-border-hover)]"
                    )}
                  >
                    <div>
                      <p className={cn(
                        "text-sm font-semibold",
                        selectedAction === key
                          ? "text-kenbe-nearblack"
                          : "text-kenbe-dark"
                      )}>
                        {config.label}
                      </p>
                      <p className="text-xs text-kenbe-charcoal mt-0.5">
                        {config.description}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all",
                        selectedAction === key
                          ? `${config.ringColor.replace("ring-", "border-")} bg-current`
                          : "border-kenbe-charcoal"
                      )}
                    >
                      {selectedAction === key && (
                        <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      )}
                    </div>
                  </button>
                )
              )}
            </div>
          </div>

          {/* Reason (shown when action selected) */}
          {selectedAction && (
            <div className="animate-fade-in-up">
              <label className="kenbe-label">
                Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Provide a detailed reason for this override (minimum 10 characters)…"
                rows={3}
                className="kenbe-input resize-none text-sm"
                disabled={submitting}
              />
              {reason.length > 0 && reason.trim().length < 10 && (
                <p className="mt-1.5 text-xs text-red-500">
                  Reason must be at least 10 characters ({10 - reason.trim().length} more needed)
                </p>
              )}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="rounded-card bg-kenbe-error/10 px-4 py-3 text-sm text-kenbe-error">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        {selectedAction && (
          <div className="flex items-center justify-end gap-3 border-t border-[var(--kenbe-border)] px-6 py-4">
            <button
              onClick={handleClose}
              disabled={submitting}
              className="kenbe-btn-secondary px-4 py-2.5 text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!isValid || submitting}
              className={cn(
                "rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed",
                actionConfig[selectedAction].color
              )}
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing…
                </span>
              ) : (
                `Confirm ${actionConfig[selectedAction].label}`
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
