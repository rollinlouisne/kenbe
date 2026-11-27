"use client";

import { useState } from "react";
import QRCode from "react-qr-code";
import SayThanksModal from "./say-thanks-modal";
import type { ReceiverTransaction } from "./incoming-items-list";
import { CategoryIcon } from "@/components/ui/category-icon";
import { getCategoryMeta } from "@/lib/constants";

interface DigitalReceiptProps {
  transaction: ReceiverTransaction;
}

export default function DigitalReceipt({ transaction }: DigitalReceiptProps) {
  const [showThanks, setShowThanks] = useState(false);
  const [thanksSent, setThanksSent] = useState(transaction.thankYouSent);

  const isReady =
    transaction.status === "READY_FOR_PICKUP" ||
    transaction.status === "ESCROW_HELD";
  const isCompleted = transaction.status === "COMPLETED";

  return (
    <>
      <div className="mx-auto max-w-sm animate-scale-in">
        {/* Receipt card — styled like a real ticket/receipt */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-zinc-200/50 dark:bg-zinc-900 dark:shadow-zinc-900/50">
          {/* Header gradient */}
          <div className="relative bg-gradient-to-br from-[var(--kenbe-accent)] to-[var(--kenbe-dark)] px-6 py-8 text-center text-kenbe-nearblack">
            {/* Status badge */}
            <div className="mb-3">
              {isReady ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                  Ready for Pickup
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                  ✅ Delivered
                </span>
              )}
            </div>

            {/* Category */}
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
              <CategoryIcon category={transaction.category} className="h-6 w-6 text-kenbe-nearblack" />
            </div>
            <h1 className="mt-2 text-xl font-bold">{getCategoryMeta(transaction.category).label}</h1>
            <p className="mt-1 text-sm text-[rgba(22,51,0,0.8)]">
              from {transaction.senderName}
            </p>

            {/* Amount */}
            <div className="mt-4">
              <span className="text-4xl font-bold tracking-tight">
                ${transaction.amount.toFixed(2)}
              </span>
              <span className="ml-1 text-sm font-medium text-[rgba(22,51,0,0.8)]">
                USD
              </span>
            </div>

            {/* Decorative serrated edge */}
            <div className="absolute -bottom-3 left-0 right-0 flex justify-between px-1">
              {Array.from({ length: 24 }).map((_, i) => (
                <div
                  key={i}
                  className="h-6 w-6 rounded-full bg-zinc-50 dark:bg-zinc-950"
                  style={{ marginTop: "12px" }}
                />
              ))}
            </div>
          </div>

          {/* Body */}
          <div className="px-6 pb-6 pt-8">
            {/* QR Code — only shown for ready pickups */}
            {isReady && (
              <div className="mb-6 flex flex-col items-center">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Show this to the partner
                </p>
                <div className="rounded-2xl bg-white p-4 shadow-inner">
                  <QRCode
                    value={transaction.referenceId}
                    size={180}
                    level="H"
                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  />
                </div>
              </div>
            )}

            {/* Reference ID — always shown, large and prominent */}
            <div className="mb-6 rounded-2xl bg-zinc-50 p-4 text-center dark:bg-zinc-800/60">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                Reference Code
              </p>
              <p className="mt-1 font-mono text-xl font-bold tracking-wider text-zinc-900 dark:text-zinc-50">
                {transaction.referenceId}
              </p>
            </div>

            {/* Details */}
            <div className="mb-6 space-y-3">
              <div className="flex items-center justify-between border-b border-dashed border-zinc-200 pb-3 dark:border-zinc-800">
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  Partner
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                  {transaction.partnerName}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-zinc-200 pb-3 dark:border-zinc-800">
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  Date
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                  {new Date(transaction.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  Status
                </span>
                <span
                  className={`text-sm font-semibold ${
                    isReady
                      ? "text-kenbe-dark"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  {isReady ? "Awaiting Pickup" : "Completed"}
                </span>
              </div>
            </div>

            {/* Instructions */}
            {isReady && (
              <div className="mb-6 rounded-2xl bg-[var(--kenbe-surface-hover)] p-4">
                <div className="flex items-start gap-3">
                  <svg
                    className="mt-0.5 h-5 w-5 shrink-0 text-kenbe-dark"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-kenbe-nearblack">
                      How to pick up
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-kenbe-charcoal">
                      Visit <strong>{transaction.partnerName}</strong> and show
                      the QR code or reference number above. The partner will
                      verify and hand over your items.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Say Thanks button — only if completed and not already sent */}
            {isCompleted && !thanksSent && (
              <button
                onClick={() => setShowThanks(true)}
                className="w-full rounded-2xl bg-gradient-to-r from-sand-400 to-sand-500 py-4 text-base font-semibold text-white shadow-lg shadow-sand-500/25 transition-all hover:shadow-xl hover:shadow-sand-500/30 active:scale-[0.98]"
              >
                Say Thanks 💛
              </button>
            )}

            {/* Thank you sent confirmation */}
            {isCompleted && thanksSent && (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-sand-50 py-4 dark:bg-sand-900/20">
                <span className="text-lg">💛</span>
                <p className="text-sm font-semibold text-sand-700 dark:text-sand-400">
                  Thank-you note sent!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Say Thanks modal */}
      <SayThanksModal
        isOpen={showThanks}
        onClose={() => setShowThanks(false)}
        transactionId={transaction.id}
        senderName={transaction.senderName}
        onSuccess={() => {
          setThanksSent(true);
          setShowThanks(false);
        }}
      />
    </>
  );
}
