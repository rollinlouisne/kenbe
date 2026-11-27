"use client";

import { useState } from "react";
import ProofUploadModal from "./proof-upload-modal";

interface Transaction {
  id: string;
  referenceId: string;
  amount: number;
  receiverName: string;
  status: "ESCROW_HELD" | "COMPLETED";
  createdAt: string;
  proofUrl?: string;
}

export default function TransactionList() {
  // Mock data representing pending transactions for the partner
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: "txn_1",
      referenceId: "KNB-ABC-1234",
      amount: 45.0,
      receiverName: "Marie Baptiste",
      status: "ESCROW_HELD",
      createdAt: new Date().toISOString(),
    },
    {
      id: "txn_2",
      referenceId: "KNB-XYZ-9876",
      amount: 120.5,
      receiverName: "Jean Dupont",
      status: "ESCROW_HELD",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ]);

  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);

  const handleSuccess = (proofUrl: string) => {
    if (selectedTxn) {
      // Update local state to reflect completion
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === selectedTxn.id
            ? { ...t, status: "COMPLETED", proofUrl }
            : t
        )
      );
    }
    setSelectedTxn(null);
  };

  return (
    <div className="space-y-4">
      {transactions.length === 0 ? (
        <div className="kenbe-card p-8 text-center">
          <p className="text-zinc-500 dark:text-zinc-400">
            No pending deliveries at the moment.
          </p>
        </div>
      ) : (
        transactions.map((txn) => (
          <div
            key={txn.id}
            className="kenbe-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 animate-fade-in-up"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Ref: {txn.referenceId}
                </span>
                {txn.status === "ESCROW_HELD" ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                    Pending Delivery
                  </span>
                ) : (
                  <span className="rounded-full bg-[var(--kenbe-surface-hover)] px-2 py-0.5 text-[10px] font-bold text-kenbe-dark">
                    Completed
                  </span>
                )}
              </div>
              <p className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                {txn.receiverName}
              </p>
              <p className="text-sm font-medium text-kenbe-dark">
                ${txn.amount.toFixed(2)} USD
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Created: {new Date(txn.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="flex items-center shrink-0">
              {txn.status === "ESCROW_HELD" ? (
                <button
                  onClick={() => setSelectedTxn(txn)}
                  className="kenbe-btn-primary w-full sm:w-auto px-4 py-2 text-sm"
                >
                  Upload Proof
                </button>
              ) : (
                <a
                  href={txn.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kenbe-btn-secondary w-full sm:w-auto px-4 py-2 text-sm flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                  View Proof
                </a>
              )}
            </div>
          </div>
        ))
      )}

      {selectedTxn && (
        <ProofUploadModal
          isOpen={!!selectedTxn}
          onClose={() => setSelectedTxn(null)}
          transactionId={selectedTxn.id}
          beneficiaryName={selectedTxn.receiverName}
          amount={`$${selectedTxn.amount.toFixed(2)} USD`}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
