"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  type CareCategory,
  type MockPartner,
  type CareBundle,
  getCategoryMeta,
  calculateFee,
  formatUSD,
} from "@/lib/constants";
import type { BeneficiaryData } from "./step-beneficiary";
import { CategoryIcon } from "@/components/ui/category-icon";
import {
  Edit2,
  Shield,
  Clock,
  ArrowLeft,
  Check,
  Smartphone,
  Package,
  Truck,
} from "lucide-react";

interface StepReviewProps {
  category: CareCategory;
  partner: MockPartner;
  selectedBundle: CareBundle | null;
  giftOccasion: string;
  giftCategory: string;
  internetPackage: string;
  fulfillmentMethod: "pickup" | "delivery" | null;
  deliveryNotes: string;
  tuitionGrade: string;
  procedureNotes: string;
  fileUploaded: boolean;
  beneficiary: BeneficiaryData;
  onConfirm: () => void;
  onBack: () => void;
  onEdit: (step: number) => void;
  isLoading: boolean;
}

export default function StepReview({
  category,
  partner,
  selectedBundle,
  giftOccasion,
  giftCategory,
  internetPackage,
  fulfillmentMethod,
  deliveryNotes,
  tuitionGrade,
  procedureNotes,
  beneficiary,
  onConfirm,
  onBack,
  onEdit,
  isLoading,
}: StepReviewProps) {
  const catMeta = getCategoryMeta(category);
  const fees = useMemo(() => calculateFee(beneficiary.amount), [beneficiary.amount]);

  // Compute estimated delivery days
  const estDays = useMemo(() => {
    if (category === "bundle" && selectedBundle) {
      return selectedBundle.estimatedFulfillmentDays || 2;
    }
    if (category === "topup") return 1; // Instant/same-day
    return 2; // Default 48 hours for others
  }, [category, selectedBundle]);

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Back button */}
      <div>
        <button
          onClick={onBack}
          disabled={isLoading}
          className="group flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 disabled:opacity-50 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back
        </button>
      </div>

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          Review Transfer Details
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Double-check all operational settings and recipient details before locking funds.
        </p>
      </div>

      <div className="space-y-4">
        {/* Step 1 & 2 Configuration block */}
        <div className="kenbe-card p-5 relative overflow-hidden">
          <div className="absolute right-4 top-4">
            <button
              onClick={() => onEdit(1)}
              className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-50 hover:text-zinc-900 dark:hover:bg-zinc-800"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          </div>

          <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3">
            1. Fulfillment & Operational Config
          </h3>

          <div className="space-y-4">
            {/* Category & Partner Info */}
            <div className="flex items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: `color-mix(in srgb, ${catMeta.color} 12%, transparent)`,
                }}
              >
                <CategoryIcon category={catMeta.id} className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50">{partner.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span
                    className="inline-block rounded-md px-1.5 py-0.2 text-[9px] font-semibold"
                    style={{
                      background: `color-mix(in srgb, ${catMeta.color} 10%, transparent)`,
                      color: catMeta.color,
                    }}
                  >
                    {catMeta.label}
                  </span>
                  <span className="text-xs text-zinc-400">{partner.location}</span>
                </div>
              </div>
            </div>

            {/* DYNAMIC: Care Bundle selection summary */}
            {category === "bundle" && selectedBundle && (
              <div className="rounded-xl border border-amber-100 bg-amber-50/10 p-3.5 dark:border-amber-950/20">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-400">
                  <Package className="h-4 w-4" />
                  Care Package: {selectedBundle.title}
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {selectedBundle.shortDescription}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {selectedBundle.contents.slice(0, 5).map((item, idx) => (
                    <span
                      key={idx}
                      className="rounded bg-white px-1.5 py-0.5 text-[9px] border border-zinc-100 dark:bg-zinc-800 dark:border-zinc-700"
                    >
                      {item}
                    </span>
                  ))}
                  {selectedBundle.contents.length > 5 && (
                    <span className="rounded bg-white px-1.5 py-0.5 text-[9px] border border-zinc-100 dark:bg-zinc-800">
                      +{selectedBundle.contents.length - 5} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* DYNAMIC: Gifts selections */}
            {category === "gift" && (
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="block font-semibold text-zinc-400">Occasion:</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">
                    {giftOccasion.replace(/([A-Z])/g, " $1").trim()}
                  </span>
                </div>
                <div>
                  <span className="block font-semibold text-zinc-400">Gift Type:</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">
                    {giftCategory.replace(/([A-Z])/g, " $1").trim()}
                  </span>
                </div>
              </div>
            )}

            {/* DYNAMIC: Internet selections */}
            {category === "topup" && (
              <div className="text-xs">
                <span className="font-semibold text-zinc-400">Selected Data Bundle:</span>
                <p className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5 mt-0.5">
                  <Smartphone className="h-3.5 w-3.5 text-kenbe-dark" />
                  {internetPackage}
                </p>
              </div>
            )}

            {/* DYNAMIC: Tuition metadata */}
            {category === "school" && (
              <div className="grid grid-cols-2 gap-2 text-xs border-t border-zinc-50 pt-3 dark:border-zinc-800">
                <div>
                  <span className="font-semibold text-zinc-400">Grade / Class:</span>
                  <p className="font-bold text-zinc-800 dark:text-zinc-200">{tuitionGrade}</p>
                </div>
                <div>
                  <span className="font-semibold text-zinc-400">Ledger Uploaded:</span>
                  <p className="font-bold text-emerald-600 flex items-center gap-0.5 mt-0.5">
                    <Check className="h-3.5 w-3.5" />
                    Verified
                  </p>
                </div>
              </div>
            )}

            {/* DYNAMIC: Medical metadata */}
            {category === "medical" && (
              <div className="space-y-2 border-t border-zinc-50 pt-3 dark:border-zinc-800 text-xs">
                <div>
                  <span className="font-semibold text-zinc-400">Treatment Description:</span>
                  <p className="font-medium text-zinc-800 dark:text-zinc-200 mt-0.5">{procedureNotes}</p>
                </div>
                <div>
                  <span className="font-semibold text-zinc-400">Signed Slip:</span>
                  <p className="font-bold text-emerald-600 flex items-center gap-0.5 mt-0.5">
                    <Check className="h-3.5 w-3.5" />
                    Attached
                  </p>
                </div>
              </div>
            )}

            {/* DYNAMIC: Delivery & Pickup Notes */}
            {(fulfillmentMethod || deliveryNotes) && (
              <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800 text-xs">
                <div className="flex items-center gap-1 font-bold text-zinc-700 dark:text-zinc-300">
                  {fulfillmentMethod === "delivery" ? (
                    <>
                      <Truck className="h-3.5 w-3.5 text-kenbe-dark" />
                      Fulfillment Method: Local Delivery
                    </>
                  ) : (
                    <>
                      <Package className="h-3.5 w-3.5 text-kenbe-dark" />
                      Fulfillment Method: Store Pickup
                    </>
                  )}
                </div>
                <p className="mt-1 text-zinc-500 dark:text-zinc-400 italic">
                  &ldquo;{deliveryNotes}&rdquo;
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Beneficiary Detail block */}
        <div className="kenbe-card p-5 relative overflow-hidden">
          <div className="absolute right-4 top-4">
            <button
              onClick={() => onEdit(2)}
              className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-50 hover:text-zinc-900 dark:hover:bg-zinc-800"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          </div>

          <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3">
            2. Beneficiary / Recipient
          </h3>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--kenbe-surface-hover)] text-sm font-bold text-kenbe-dark">
                {beneficiary.firstName[0]}
                {beneficiary.lastName[0]}
              </div>
              <div>
                <p className="font-semibold text-zinc-950 dark:text-zinc-50">
                  {beneficiary.firstName} {beneficiary.lastName}
                </p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  +509 {beneficiary.phone}
                </p>
              </div>
            </div>

            {beneficiary.notes && (
              <div className="mt-3 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/40 text-xs text-zinc-600 dark:text-zinc-300">
                <span className="font-semibold text-zinc-400 block mb-0.5">
                  {category === "gift" ? "Message for Gift Card:" : "Special Escrow Note:"}
                </span>
                &ldquo;{beneficiary.notes}&rdquo;
              </div>
            )}
          </div>
        </div>

        {/* Payment and Fee block */}
        <div className="kenbe-card p-5">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3">
            3. Payment Summary
          </h3>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-sm text-zinc-600 dark:text-zinc-400">
              <span>Subtotal</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-50">
                {formatUSD(fees.subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm text-zinc-600 dark:text-zinc-400">
              <span>Secure escrow processing fee (7% + $1)</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-50">
                {formatUSD(fees.fee)}
              </span>
            </div>

            <div className="border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
              <div className="flex items-center justify-between text-base font-bold text-zinc-900 dark:text-zinc-50">
                <span>Total Charge</span>
                <span className="text-kenbe-dark text-lg">
                  {formatUSD(fees.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Timeline / Lock information */}
        <div className="flex items-start gap-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900/30 text-xs">
          <Clock className="h-4.5 w-4.5 text-zinc-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-zinc-800 dark:text-zinc-200">
              Estimated Fulfillment: {estDays} {estDays === 1 ? "Business Day" : "Business Days"}
            </p>
            <p className="text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
              Escrow lock activates immediately. Funds will only be released to {partner.name} upon upload and verification of photographic proof of service.
            </p>
          </div>
        </div>

        {/* Security badge note */}
        <div className="flex items-start gap-3 rounded-xl bg-[var(--kenbe-surface-hover)] p-4 text-xs">
          <Shield className="h-4.5 w-4.5 text-kenbe-dark shrink-0 mt-0.5" />
          <p className="text-kenbe-charcoal leading-relaxed">
            Your transfer is fully covered by the Kenbe Escrow Protection protocol. Senders can dispute or refund holds prior to partner confirmation.
          </p>
        </div>

        {/* Confirm action button */}
        <button
          onClick={onConfirm}
          disabled={isLoading}
          className={cn(
            "kenbe-btn-primary w-full text-center py-3.5 flex items-center justify-center gap-2 text-base font-semibold",
            isLoading && "opacity-80 cursor-wait hover:translate-y-0"
          )}
        >
          {isLoading ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Processing Escrow Lock…
            </>
          ) : (
            <>Pay & Escrow Funds</>
          )}
        </button>
      </div>
    </div>
  );
}
