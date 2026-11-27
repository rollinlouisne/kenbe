"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

import type { CareCategory } from "@/lib/constants";
import { CategoryIcon } from "@/components/ui/category-icon";

export interface ReceiverTransaction {
  id: string;
  referenceId: string;
  amount: number;
  senderName: string;
  partnerName: string;
  category: CareCategory;
  status: "ESCROW_HELD" | "READY_FOR_PICKUP" | "COMPLETED";
  createdAt: string;
  completedAt?: string;
  thankYouSent: boolean;
}

// Mock data simulating transactions for the receiver
const MOCK_TRANSACTIONS: ReceiverTransaction[] = [
  {
    id: "rxn_1",
    referenceId: "KNB-RTX-7890",
    amount: 75.0,
    senderName: "Jean Pierre",
    partnerName: "Marché Vert Haiti",
    category: "grocery",
    status: "READY_FOR_PICKUP",
    createdAt: new Date().toISOString(),
    thankYouSent: false,
  },
  {
    id: "rxn_2",
    referenceId: "KNB-RTX-4567",
    amount: 150.0,
    senderName: "Sophie Laurent",
    partnerName: "École Lumière Academy",
    category: "school",
    status: "ESCROW_HELD",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    thankYouSent: false,
  },
  {
    id: "rxn_3",
    referenceId: "KNB-RTX-1234",
    amount: 30.0,
    senderName: "Marc Duval",
    partnerName: "Digicel Haiti Partner",
    category: "topup",
    status: "COMPLETED",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    completedAt: new Date(Date.now() - 86400000).toISOString(),
    thankYouSent: false,
  },
  {
    id: "rxn_4",
    referenceId: "KNB-RTX-0099",
    amount: 45.0,
    senderName: "Claire Étienne",
    partnerName: "Fleurs & Cadeaux Haiti",
    category: "gift",
    status: "COMPLETED",
    createdAt: new Date(Date.now() - 604800000).toISOString(),
    completedAt: new Date(Date.now() - 518400000).toISOString(),
    thankYouSent: true,
  },
];

type Tab = "pickup" | "past";

export default function IncomingItemsList() {
  const [activeTab, setActiveTab] = useState<Tab>("pickup");

  const pickupItems = MOCK_TRANSACTIONS.filter(
    (t) => t.status === "READY_FOR_PICKUP" || t.status === "ESCROW_HELD"
  );
  const pastItems = MOCK_TRANSACTIONS.filter((t) => t.status === "COMPLETED");

  const items = activeTab === "pickup" ? pickupItems : pastItems;

  return (
    <div>
      {/* Tabs */}
      <div className="mb-6 flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800/80">
        <button
          onClick={() => setActiveTab("pickup")}
          className={cn(
            "relative flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all",
            activeTab === "pickup"
              ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
              : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400"
          )}
        >
          Ready for Pickup
          {pickupItems.length > 0 && (
            <span className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-kenbe-dark text-[10px] font-bold text-kenbe-accent">
              {pickupItems.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("past")}
          className={cn(
            "flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all",
            activeTab === "past"
              ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
              : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400"
          )}
        >
          Past Deliveries
        </button>
      </div>

      {/* Item List */}
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl bg-zinc-50 p-8 text-center dark:bg-zinc-800/50">
            <span className="text-4xl">
              {activeTab === "pickup" ? "📭" : "📬"}
            </span>
            <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
              {activeTab === "pickup"
                ? "No items waiting for pickup right now."
                : "No past deliveries yet."}
            </p>
          </div>
        ) : (
          items.map((txn, index) => (
            <Link
              key={txn.id}
              href={`/receiver/receipt/${txn.id}`}
              className="block animate-fade-in-up"
              style={{
                animationDelay: `${index * 60}ms`,
                animationFillMode: "backwards",
              }}
            >
              <div className="kenbe-card flex items-center gap-4 p-4 active:scale-[0.98] transition-transform">
                {/* Category icon */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-100 text-2xl dark:bg-zinc-800">
                  <CategoryIcon category={txn.category} />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-semibold text-zinc-900 dark:text-zinc-50">
                      {txn.category}
                    </p>
                    {txn.status === "READY_FOR_PICKUP" && (
                      <span className="shrink-0 rounded-full bg-[var(--kenbe-surface-hover)] px-2 py-0.5 text-[10px] font-bold text-kenbe-dark">
                        Ready!
                      </span>
                    )}
                    {txn.status === "ESCROW_HELD" && (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                        Processing
                      </span>
                    )}
                    {txn.status === "COMPLETED" && txn.thankYouSent && (
                      <span className="shrink-0 text-xs">💛</span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                    From {txn.senderName} · via {txn.partnerName}
                  </p>
                </div>

                {/* Amount + Arrow */}
                <div className="shrink-0 text-right">
                  <p className="text-lg font-bold text-kenbe-dark">
                    ${txn.amount.toFixed(2)}
                  </p>
                  <svg
                    className="ml-auto mt-1 h-4 w-4 text-zinc-300 dark:text-zinc-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
