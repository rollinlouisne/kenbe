"use client";

import { useState, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  type CareCategory,
  type MockPartner,
  type CareBundle,
  calculateFee,
  formatUSD,
} from "@/lib/constants";
import { User, Phone, DollarSign, FileText, ArrowLeft, ArrowRight } from "lucide-react";
import { isValidHaitianPhone, normalizeHaitianPhone } from "@/lib/domain/phone";

export interface BeneficiaryData {
  firstName: string;
  lastName: string;
  phone: string;
  amount: number;
  notes: string;
}

interface StepBeneficiaryProps {
  category: CareCategory;
  partner: MockPartner;
  selectedBundle: CareBundle | null;
  giftOccasion: string;
  giftCategory: string;
  internetPackage: string;
  fulfillmentMethod: "pickup" | "delivery" | null;
  deliveryNotes: string;
  beneficiaryData: BeneficiaryData | null;
  onSubmit: (data: BeneficiaryData) => void;
  onBack: () => void;
}

export default function StepBeneficiary({
  category,
  partner,
  selectedBundle,
  giftOccasion,
  internetPackage,
  beneficiaryData,
  onSubmit,
  onBack,
}: StepBeneficiaryProps) {
  const [firstName, setFirstName] = useState(beneficiaryData?.firstName || "");
  const [lastName, setLastName] = useState(beneficiaryData?.lastName || "");
  const [phone, setPhone] = useState(beneficiaryData?.phone || "");
  const [amountStr, setAmountStr] = useState(beneficiaryData ? (beneficiaryData.amount / 100).toString() : "");
  const [notes, setNotes] = useState(beneficiaryData?.notes || "");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Re-populate state if beneficiaryData changes or preloads
  useEffect(() => {
    if (beneficiaryData) {
      setFirstName(beneficiaryData.firstName);
      setLastName(beneficiaryData.lastName);
      setPhone(beneficiaryData.phone);
      setAmountStr((beneficiaryData.amount / 100).toString());
      setNotes(beneficiaryData.notes);
    }
  }, [beneficiaryData]);

  const amount = parseFloat(amountStr) || 0;
  const amountCents = Math.round(amount * 100);

  const feeBreakdown = useMemo(
    () => (amountCents > 0 ? calculateFee(amountCents) : null),
    [amountCents]
  );

  const isAmountValid = amount >= 50 && amount <= 5000;
  const isPhoneValid = isValidHaitianPhone(phone);

  const isValid =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    isPhoneValid &&
    isAmountValid;

  // Dynamic Label Logic
  const labels = useMemo(() => {
    switch (category) {
      case "school":
        return {
          header: "Student Identity",
          firstName: "Student First Name",
          lastName: "Student Last Name",
          notes: "School Registrar Notes (optional)",
          notesPlaceholder: "Enter grade, student ID, or registrar instructions…",
        };
      case "medical":
        return {
          header: "Patient Identity",
          firstName: "Patient First Name",
          lastName: "Patient Last Name",
          notes: "Medical Case Reference / Notes",
          notesPlaceholder: "Enter diagnosis info or specific medication instructions…",
        };
      case "topup":
        return {
          header: "Recipient Identity",
          firstName: "Recipient First Name",
          lastName: "Recipient Last Name",
          notes: "Account Verification Notes (optional)",
          notesPlaceholder: "Additional mobile info or instructions…",
        };
      case "bundle":
        return {
          header: "Recipient Identity",
          firstName: "Recipient First Name",
          lastName: "Recipient Last Name",
          notes: "Recipient Instructions (optional)",
          notesPlaceholder: "Special pickup/delivery instructions or contact info…",
        };
      case "gift":
        return {
          header: "Recipient Identity",
          firstName: "Recipient First Name",
          lastName: "Recipient Last Name",
          notes: "Occasion Message",
          notesPlaceholder: "Write a sweet message for the gift card…",
        };
      case "grocery":
      default:
        return {
          header: "Beneficiary Identity",
          firstName: "Beneficiary First Name",
          lastName: "Beneficiary Last Name",
          notes: "Pickup Instructions (optional)",
          notesPlaceholder: "Special instructions for pickup or bag verification…",
        };
    }
  }, [category]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;

    onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: normalizeHaitianPhone(phone) || phone.trim(),
      amount: amountCents,
      notes: notes.trim(),
    });
  }

  function markTouched(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Back button */}
      <div>
        <button
          onClick={onBack}
          className="group flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back
        </button>
      </div>

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          {labels.header} & Amount
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Configure who receives care and set escrow transfer amount.
        </p>
      </div>

      {/* Brief Selection Summary */}
      <div className="rounded-xl border border-zinc-100 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/30">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <div>
            <span className="font-semibold text-zinc-400">Fulfillment:</span>{" "}
            <span className="font-bold text-zinc-800 dark:text-zinc-200">{partner.name}</span>
          </div>
          {selectedBundle && (
            <div>
              <span className="font-semibold text-zinc-400">Package:</span>{" "}
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedBundle.title}</span>
            </div>
          )}
          {internetPackage && (
            <div>
              <span className="font-semibold text-zinc-400">Package:</span>{" "}
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{internetPackage}</span>
            </div>
          )}
          {giftOccasion && (
            <div>
              <span className="font-semibold text-zinc-400">Occasion:</span>{" "}
              <span className="font-bold text-zinc-800 dark:text-zinc-200">
                {giftOccasion.replace(/([A-Z])/g, " $1")}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="kenbe-label flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {labels.firstName}
            </label>
            <input
              id="firstName"
              type="text"
              className={cn(
                "kenbe-input text-sm",
                touched.firstName &&
                  !firstName.trim() &&
                  "border-red-400 focus:border-red-400 focus:ring-red-400/10"
              )}
              placeholder="e.g. Jean"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              onBlur={() => markTouched("firstName")}
              required
            />
            {touched.firstName && !firstName.trim() && (
              <p className="mt-1 text-xs text-red-500">First name is required</p>
            )}
          </div>

          <div>
            <label htmlFor="lastName" className="kenbe-label flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {labels.lastName}
            </label>
            <input
              id="lastName"
              type="text"
              className={cn(
                "kenbe-input text-sm",
                touched.lastName &&
                  !lastName.trim() &&
                  "border-red-400 focus:border-red-400 focus:ring-red-400/10"
              )}
              placeholder="e.g. Baptiste"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              onBlur={() => markTouched("lastName")}
              required
            />
            {touched.lastName && !lastName.trim() && (
              <p className="mt-1 text-xs text-red-500">Last name is required</p>
            )}
          </div>
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="phone" className="kenbe-label flex items-center gap-1">
            <Phone className="h-3.5 w-3.5" />
            {category === "topup" ? "Recipient Top-up Number" : "Recipient Contact Phone"}
          </label>
          <div className="flex">
            <span className="inline-flex items-center rounded-l-xl border border-r-0 border-zinc-200 bg-zinc-50 px-3 text-sm font-semibold text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
              +509
            </span>
            <input
              id="phone"
              type="tel"
              className={cn(
                "kenbe-input rounded-l-none text-sm",
                touched.phone &&
                  !isPhoneValid &&
                  "border-red-400 focus:border-red-400 focus:ring-red-400/10"
              )}
              placeholder="3456 7890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onBlur={() => markTouched("phone")}
              required
            />
          </div>
          {touched.phone && !isPhoneValid && (
            <p className="mt-1 text-xs text-red-500">
              Enter a valid Haitian number (8 digits; starts with 2, 3, 4, 8, or 9)
            </p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="amount" className="kenbe-label flex items-center gap-1">
            <DollarSign className="h-3.5 w-3.5" />
            Escrow Transfer Amount (USD)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-semibold text-zinc-400">
              $
            </span>
            <input
              id="amount"
              type="number"
              min={50}
              max={5000}
              step="0.01"
              className={cn(
                "kenbe-input pl-8 text-sm",
                touched.amount &&
                  !isAmountValid &&
                  "border-red-400 focus:border-red-400 focus:ring-red-400/10"
              )}
              placeholder="50.00"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              onBlur={() => markTouched("amount")}
              required
            />
          </div>
          {touched.amount && !isAmountValid && amountStr && (
            <p className="mt-1 text-xs text-red-500">
              Amount must be between $50.00 and $5,000.00
            </p>
          )}

          {/* Dynamic 7% + $1 escrow fee breakdown */}
          {feeBreakdown && isAmountValid && (
            <div className="mt-3 animate-scale-in rounded-xl bg-[var(--kenbe-surface-hover)] p-4">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>Subtotal</span>
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  {formatUSD(feeBreakdown.subtotal)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span className="flex items-center gap-1">
                  Secure escrow processing fee (7% + $1)
                </span>
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  {formatUSD(feeBreakdown.fee)}
                </span>
              </div>
              <div className="mt-2.5 border-t border-[var(--kenbe-border)] pt-2.5">
                <div className="flex items-center justify-between text-sm font-bold text-zinc-900 dark:text-zinc-50">
                  <span>Total Escrow Amount</span>
                  <span className="text-kenbe-dark">
                    {formatUSD(feeBreakdown.total)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Notes / Occasion Message Field */}
        <div>
          <label htmlFor="notes" className="kenbe-label flex items-center gap-1">
            <FileText className="h-3.5 w-3.5" />
            {labels.notes}
          </label>
          <textarea
            id="notes"
            className="kenbe-input min-h-[90px] resize-y text-sm"
            placeholder={labels.notesPlaceholder}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!isValid}
          className={cn(
            "kenbe-btn-primary w-full text-center mt-2 flex items-center justify-center gap-2",
            !isValid && "cursor-not-allowed opacity-50 hover:translate-y-0 hover:shadow-none"
          )}
        >
          Continue to Review
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
