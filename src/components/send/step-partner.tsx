"use client";

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  type CareCategory,
  type MockPartner,
  type CareBundle,
  CARE_BUNDLES,
  GIFT_CATEGORIES,
  GIFT_OCCASIONS,
  getCategoryMeta,
  getPartnersByCategory,
} from "@/lib/constants";
import { CategoryIcon } from "@/components/ui/category-icon";
import {
  Upload,
  CheckCircle2,
  Package,
  Smartphone,
  Truck,
  MapPin,
  ChevronRight,
  Calendar,
} from "lucide-react";

interface StepPartnerProps {
  category: CareCategory;
  selectedPartner: MockPartner | null;
  selectedBundle: CareBundle | null;
  giftOccasion: string;
  giftCategory: string;
  internetPackage: string;
  fulfillmentMethod: "pickup" | "delivery" | null;
  deliveryNotes: string;
  fileUploaded: boolean;
  procedureNotes: string;
  tuitionGrade: string;
  onSelectPartner: (partner: MockPartner | null) => void;
  onSelectBundle: (bundle: CareBundle | null) => void;
  onChangeGiftDetails: (details: { occasion: string; category: string }) => void;
  onChangeInternetPackage: (pkg: string) => void;
  onChangeFulfillment: (method: "pickup" | "delivery" | null, notes: string) => void;
  onChangeFileUploaded: (uploaded: boolean) => void;
  onChangeProcedureNotes: (notes: string) => void;
  onChangeTuitionGrade: (grade: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

export default function StepPartner({
  category,
  selectedPartner,
  selectedBundle,
  giftOccasion,
  giftCategory,
  internetPackage,
  fulfillmentMethod,
  deliveryNotes,
  fileUploaded,
  procedureNotes,
  tuitionGrade,
  onSelectPartner,
  onSelectBundle,
  onChangeGiftDetails,
  onChangeInternetPackage,
  onChangeFulfillment,
  onChangeFileUploaded,
  onChangeProcedureNotes,
  onChangeTuitionGrade,
  onContinue,
  onBack,
}: StepPartnerProps) {
  const catMeta = getCategoryMeta(category);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // 1. Load all partners for selected category
  const allPartners = useMemo(() => getPartnersByCategory(category), [category]);

  // 2. Filter partners by Care Bundle compatibility (if bundle is chosen)
  const filteredPartners = useMemo(() => {
    let list = allPartners;
    if (category === "bundle" && selectedBundle) {
      list = list.filter((p) => selectedBundle.fulfillmentPartners.includes(p.id));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.typeDesc.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allPartners, category, selectedBundle, searchQuery]);

  // Internet Packages list
  const internetPackages = useMemo(() => {
    if (!selectedPartner) return [];
    if (selectedPartner.name.toLowerCase().includes("digicel")) {
      return [
        { id: "digi_5gb", name: "Digicel 5GB Data Plan", price: 15.00 },
        { id: "digi_night", name: "Digicel Unlimited Night Data", price: 5.00 },
        { id: "digi_10gb", name: "Digicel 10GB Data Plan", price: 28.00 },
      ];
    } else {
      return [
        { id: "nat_monthly", name: "Natcom Monthly LTE Unlimited", price: 20.00 },
        { id: "nat_hybrid", name: "Natcom Hybrid Voice + Data Bundle", price: 22.00 },
      ];
    }
  }, [selectedPartner]);

  // Requirements check for Continue button
  const canContinue = useMemo(() => {
    if (!selectedPartner) return false;
    if (category === "school") {
      return tuitionGrade.trim().length > 0;
    }
    if (category === "medical") {
      return procedureNotes.trim().length > 0;
    }
    if (category === "grocery") {
      return deliveryNotes.trim().length > 0;
    }
    if (category === "topup") {
      return internetPackage.length > 0;
    }
    if (category === "bundle") {
      return selectedBundle !== null && fulfillmentMethod !== null;
    }
    if (category === "gift") {
      return giftOccasion.length > 0 && giftCategory.length > 0;
    }
    return true;
  }, [category, selectedPartner, selectedBundle, giftOccasion, giftCategory, internetPackage, fulfillmentMethod, tuitionGrade, procedureNotes, deliveryNotes]);

  // File upload simulation
  const handleUploadSimulate = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      onChangeFileUploaded(true);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <button
          onClick={onBack}
          className="group flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <svg
            className="h-4 w-4 transition-transform group-hover:-translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back
        </button>
      </div>

      {/* Title */}
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          Fulfillment Details
        </h2>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white"
          style={{ background: catMeta.color }}
        >
          <CategoryIcon category={catMeta.id} className="h-3.5 w-3.5" />
          {catMeta.label}
        </span>
      </div>

      {/* Dynamic step logic */}

      {/* ─── CASE: CARE BUNDLE SELECTOR ─── */}
      {category === "bundle" && (
        <div className="space-y-4 animate-fade-in-up border-b border-zinc-100 pb-5 dark:border-zinc-800">
          <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">
            Care Bundle Package
          </h3>
          <div>
            <label className="kenbe-label">Select Care Package</label>
            <select
              value={selectedBundle?.id || ""}
              onChange={(e) => {
                const b = CARE_BUNDLES.find((bundle) => bundle.id === e.target.value) || null;
                onSelectBundle(b);
              }}
              className="kenbe-input text-sm"
            >
              <option value="">Choose Care Bundle…</option>
              {CARE_BUNDLES.map((bundle) => (
                <option key={bundle.id} value={bundle.id}>
                  {bundle.title} (Est. {bundle.estimatedFulfillmentDays} days)
                </option>
              ))}
            </select>
          </div>

          {/* Details about the selected bundle */}
          {selectedBundle && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/20 p-4 dark:border-amber-900/30 space-y-3 animate-fade-in-up">
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {selectedBundle.title}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {selectedBundle.shortDescription}
                </p>
              </div>

              <div className="border-t border-amber-100/50 pt-2 dark:border-amber-950/20">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  Included Items:
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {selectedBundle.contents.map((item, idx) => (
                    <span
                      key={idx}
                      className="rounded bg-white/80 border border-amber-100 px-2 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 border-t border-amber-100/50 pt-2 dark:border-amber-950/20">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-amber-600" />
                  Est: {selectedBundle.estimatedFulfillmentDays} days
                </span>
                {selectedBundle.supportedRegions && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-amber-600" />
                    Regions: {selectedBundle.supportedRegions.join(", ")}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── CASE: GIFTS OCCASION & CATEGORY SELECTOR ─── */}
      {category === "gift" && (
        <div className="space-y-4 animate-fade-in-up border-b border-zinc-100 pb-5 dark:border-zinc-800">
          <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">
            Gift Occasion & Style
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Occasion Selector */}
            <div>
              <label className="kenbe-label">Occasion</label>
              <select
                value={giftOccasion}
                onChange={(e) => onChangeGiftDetails({ occasion: e.target.value, category: giftCategory })}
                className="kenbe-input text-sm"
              >
                <option value="">Choose Occasion…</option>
                {GIFT_OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ.replace(/([A-Z])/g, " $1").trim()}
                  </option>
                ))}
              </select>
            </div>

            {/* Gift Category Selector */}
            <div>
              <label className="kenbe-label">Gift Type</label>
              <select
                value={giftCategory}
                onChange={(e) => onChangeGiftDetails({ occasion: giftOccasion, category: e.target.value })}
                className="kenbe-input text-sm"
              >
                <option value="">Choose Type…</option>
                {GIFT_CATEGORIES.map((gc) => (
                  <option key={gc.id} value={gc.id}>
                    {gc.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* ─── PARTNER SELECTION GRID / SUMMARY ─── */}
      {(!selectedBundle && category === "bundle") ? null : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">
              {category === "gift" ? "Fulfillment Vendor" : "Fulfillment Partner"}
            </h3>
            {selectedPartner && (
              <button
                onClick={() => onSelectPartner(null)}
                className="text-xs font-semibold text-kenbe-dark hover:text-kenbe-forest"
              >
                Change
              </button>
            )}
          </div>

          {!selectedPartner ? (
            <div className="space-y-3 animate-fade-in-up">
              {/* Partner Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder={`Search compatible partners for ${catMeta.label}…`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="kenbe-input text-sm"
                />
              </div>

              {/* Partner List */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-h-[260px] overflow-y-auto pr-1">
                {filteredPartners.map((partner) => (
                  <button
                    key={partner.id}
                    onClick={() => onSelectPartner(partner)}
                    className="kenbe-card group p-4 text-left transition-all hover:scale-[1.01] hover:border-kenbe-300 flex items-center justify-between"
                  >
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-kenbe-nearblack group-hover:text-kenbe-dark">
                        {partner.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {partner.typeDesc} • {partner.location}
                      </p>
                    </div>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-50 text-zinc-300 dark:bg-zinc-800">
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
                {filteredPartners.length === 0 && (
                  <div className="col-span-2 rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-400 dark:border-zinc-800">
                    No compatible partners found.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="kenbe-card border-[var(--kenbe-border)] bg-[var(--kenbe-surface-hover)] p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-white border border-[var(--kenbe-border)] text-kenbe-dark">
                  <CategoryIcon category={category} className="h-5 w-5" />
                </span>
                <div>
                  <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">
                    {selectedPartner.name}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {selectedPartner.typeDesc} • {selectedPartner.location}, {selectedPartner.department}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── DYNAMIC CATEGORY METADATA FIELDS (once partner is selected) ─── */}
      {selectedPartner && (
        <div className="space-y-4 border-t border-zinc-100 pt-5 dark:border-zinc-800 animate-fade-in-up">
          <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">
            Fulfillment Requirements & Info
          </h3>

          {/* DYNAMIC: TUITION */}
          {category === "school" && (
            <div className="space-y-4">
              <div>
                <label className="kenbe-label">Student Grade / Class</label>
                <input
                  type="text"
                  placeholder="e.g. 10th Grade / Seconde"
                  value={tuitionGrade}
                  onChange={(e) => onChangeTuitionGrade(e.target.value)}
                  className="kenbe-input text-sm"
                  required
                />
              </div>

              {/* Receipt Upload area simulation */}
              <div>
                <label className="kenbe-label">Tuition Receipt or Registrar Ledger</label>
                <div
                  onClick={handleUploadSimulate}
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-zinc-200 p-6 text-center hover:border-kenbe-dark hover:bg-[var(--kenbe-surface-hover)]"
                >
                  {isUploading ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-kenbe-dark border-t-transparent" />
                  ) : fileUploaded ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                  ) : (
                    <Upload className="h-6 w-6 text-zinc-400" />
                  )}
                  <div>
                    <p className="text-xs font-semibold">
                      {fileUploaded ? "ledger_screenshot.png uploaded" : "Upload registrar statement or invoice"}
                    </p>
                    <p className="text-[10px] text-zinc-400">PDF, JPG, or PNG up to 10MB</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DYNAMIC: MEDICAL */}
          {category === "medical" && (
            <div className="space-y-4">
              <div>
                <label className="kenbe-label">Procedure Notes / Medication Details</label>
                <textarea
                  placeholder="Describe the medical treatments or items required (e.g. insulin refills, blood work prescription)"
                  value={procedureNotes}
                  onChange={(e) => onChangeProcedureNotes(e.target.value)}
                  rows={3}
                  className="kenbe-input text-sm resize-none"
                  required
                />
              </div>

              <div>
                <label className="kenbe-label">Prescription Document or Diagnosis Slip</label>
                <div
                  onClick={handleUploadSimulate}
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-zinc-200 p-6 text-center hover:border-kenbe-dark hover:bg-[var(--kenbe-surface-hover)]"
                >
                  {isUploading ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-kenbe-dark border-t-transparent" />
                  ) : fileUploaded ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                  ) : (
                    <Upload className="h-6 w-6 text-zinc-400" />
                  )}
                  <div>
                    <p className="text-xs font-semibold">
                      {fileUploaded ? "prescription_scan.jpg uploaded" : "Upload prescription slip from physician"}
                    </p>
                    <p className="text-[10px] text-zinc-400">PDF, JPG, or PNG up to 10MB</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DYNAMIC: GROCERY */}
          {category === "grocery" && (
            <div className="space-y-4">
              <div>
                <label className="kenbe-label">Pickup Instructions or Delivery Notes</label>
                <textarea
                  placeholder="e.g. Beneficiary will pick up at counter 3 with code, or deliver to street number..."
                  value={deliveryNotes}
                  onChange={(e) => onChangeFulfillment(fulfillmentMethod, e.target.value)}
                  rows={3}
                  className="kenbe-input text-sm resize-none"
                  required
                />
              </div>

              <div>
                <label className="kenbe-label">Store POS Receipt Reference (Optional simulation)</label>
                <div
                  onClick={handleUploadSimulate}
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-zinc-200 p-6 text-center hover:border-kenbe-dark hover:bg-[var(--kenbe-surface-hover)]"
                >
                  {isUploading ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-kenbe-dark border-t-transparent" />
                  ) : fileUploaded ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                  ) : (
                    <Upload className="h-6 w-6 text-zinc-400" />
                  )}
                  <div>
                    <p className="text-xs font-semibold">
                      {fileUploaded ? "receipt_reference.png uploaded" : "Upload any pre-order list or store invoice"}
                    </p>
                    <p className="text-[10px] text-zinc-400">Optional (file size limit 10MB)</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DYNAMIC: INTERNET */}
          {category === "topup" && (
            <div className="space-y-4">
              <div>
                <label className="kenbe-label">Select Package</label>
                <div className="grid grid-cols-1 gap-2.5">
                  {internetPackages.map((pkg) => (
                    <button
                      key={pkg.id}
                      onClick={() => onChangeInternetPackage(pkg.name)}
                      className={cn(
                        "rounded-xl border p-4 text-left transition-colors flex items-center justify-between",
                        internetPackage === pkg.name
                          ? "border-kenbe-dark bg-[var(--kenbe-surface-hover)] text-kenbe-nearblack"
                          : "border-zinc-100 hover:bg-zinc-50/50 dark:border-zinc-800"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <Smartphone className="h-4.5 w-4.5 text-kenbe-dark" />
                        <span className="text-sm font-semibold">{pkg.name}</span>
                      </div>
                      <span className="text-sm font-bold text-kenbe-dark">
                        ${pkg.price.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DYNAMIC: CARE BUNDLE DETAILS */}
          {category === "bundle" && selectedBundle && (
            <div className="space-y-4">
              {/* Delivery method */}
              <div>
                <label className="kenbe-label">Fulfillment Method</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onChangeFulfillment("pickup", deliveryNotes)}
                    className={cn(
                      "rounded-xl border p-4 flex flex-col items-center gap-1.5 transition-all text-center",
                      fulfillmentMethod === "pickup"
                        ? "border-amber-500 bg-amber-50/30 text-amber-950 dark:bg-amber-950/20 dark:text-zinc-50"
                        : "border-zinc-100 hover:bg-zinc-50/50 dark:border-zinc-800"
                    )}
                  >
                    <Package className="h-5 w-5 text-amber-600" />
                    <span className="text-xs font-bold">Store Pickup</span>
                  </button>
                  <button
                    onClick={() => onChangeFulfillment("delivery", deliveryNotes)}
                    className={cn(
                      "rounded-xl border p-4 flex flex-col items-center gap-1.5 transition-all text-center",
                      fulfillmentMethod === "delivery"
                        ? "border-amber-500 bg-amber-50/30 text-amber-950 dark:bg-amber-950/20 dark:text-zinc-50"
                        : "border-zinc-100 hover:bg-zinc-50/50 dark:border-zinc-800"
                    )}
                  >
                    <Truck className="h-5 w-5 text-amber-600" />
                    <span className="text-xs font-bold">Local Delivery</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="kenbe-label">Fulfillment Notes / Instructions</label>
                <textarea
                  placeholder={
                    fulfillmentMethod === "delivery"
                      ? "Enter the physical address, cross streets, and delivery instructions..."
                      : "Describe who will pick up the package or any special notes..."
                  }
                  value={deliveryNotes}
                  onChange={(e) => onChangeFulfillment(fulfillmentMethod, e.target.value)}
                  rows={3}
                  className="kenbe-input text-sm resize-none"
                  required
                />
              </div>
            </div>
          )}

          {/* DYNAMIC: GIFTS */}
          {category === "gift" && (
            <div className="space-y-4">
              <div className="rounded-xl bg-zinc-50 p-4 dark:bg-zinc-800/60">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  You are sending a custom <strong>{giftCategory.replace(/([A-Z])/g, " $1")}</strong> gift for <strong>{giftOccasion.replace(/([A-Z])/g, " $1")}</strong>. compatible vendors are listed above. Once selected, proceed to name recipient.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Primary Continue action button */}
      <button
        onClick={onContinue}
        disabled={!canContinue}
        className={cn(
          "kenbe-btn-primary w-full text-center mt-6 flex items-center justify-center gap-2",
          !canContinue && "cursor-not-allowed opacity-50 hover:translate-y-0 hover:shadow-none"
        )}
      >
        Continue
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
