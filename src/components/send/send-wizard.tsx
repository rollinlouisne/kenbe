"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  type CareCategory,
  type MockPartner,
  type CareBundle,
  MOCK_PARTNERS,
  CARE_BUNDLES,
} from "@/lib/constants";
import type { BeneficiaryData } from "./step-beneficiary";

import StepIndicator from "./step-indicator";
import StepPartner from "./step-partner";
import StepBeneficiary from "./step-beneficiary";
import StepReview from "./step-review";

const STEP_LABELS = ["Partner", "Beneficiary", "Review"];

interface CachedWizardState {
  selectedCategory: CareCategory;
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
  beneficiaryData: BeneficiaryData | null;
  currentStep: number;
}

export default function SendWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<CareCategory>("school");
  const [selectedPartner, setSelectedPartner] = useState<MockPartner | null>(null);
  const [selectedBundle, setSelectedBundle] = useState<CareBundle | null>(null);
  const [giftOccasion, setGiftOccasion] = useState("");
  const [giftCategory, setGiftCategory] = useState("");
  const [internetPackage, setInternetPackage] = useState("");
  const [fulfillmentMethod, setFulfillmentMethod] = useState<"pickup" | "delivery" | null>(null);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [fileUploaded, setFileUploaded] = useState(false);
  const [procedureNotes, setProcedureNotes] = useState("");
  const [tuitionGrade, setTuitionGrade] = useState("");
  const [beneficiaryData, setBeneficiaryData] = useState<BeneficiaryData | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [direction, setDirection] = useState<"forward" | "back">("forward");

  // Unified client-side initialization hook
  useEffect(() => {
    const pId = searchParams.get("partnerId");
    const pCat = searchParams.get("category") as CareCategory | null;
    const bId = searchParams.get("bundleId");

    try {
      const cachedStr = sessionStorage.getItem("kenbe_send_wizard_state_v3");
      let cachedState: CachedWizardState | null = null;
      if (cachedStr) {
        cachedState = JSON.parse(cachedStr) as CachedWizardState;
      }

      // Determine target category from URL params
      const targetCategory = pCat || (pId ? MOCK_PARTNERS.find(p => p.id === pId)?.category : null) || (bId ? "bundle" : null);

      if (targetCategory) {
        // We have URL params specifying a category
        if (cachedState && cachedState.selectedCategory === targetCategory) {
          // Restore cache if it matches the requested category
          if (cachedState.selectedCategory) setSelectedCategory(cachedState.selectedCategory);
          if (cachedState.selectedPartner) setSelectedPartner(cachedState.selectedPartner);
          if (cachedState.selectedBundle) setSelectedBundle(cachedState.selectedBundle);
          if (cachedState.giftOccasion) setGiftOccasion(cachedState.giftOccasion);
          if (cachedState.giftCategory) setGiftCategory(cachedState.giftCategory);
          if (cachedState.internetPackage) setInternetPackage(cachedState.internetPackage);
          if (cachedState.fulfillmentMethod) setFulfillmentMethod(cachedState.fulfillmentMethod);
          if (cachedState.deliveryNotes) setDeliveryNotes(cachedState.deliveryNotes);
          if (cachedState.fileUploaded) setFileUploaded(cachedState.fileUploaded);
          if (cachedState.procedureNotes) setProcedureNotes(cachedState.procedureNotes);
          if (cachedState.tuitionGrade) setTuitionGrade(cachedState.tuitionGrade);
          if (cachedState.beneficiaryData) setBeneficiaryData(cachedState.beneficiaryData);
          if (cachedState.currentStep) setCurrentStep(cachedState.currentStep);
        } else {
          // New category selected on dashboard: Reset wizard state and initialize with URL params
          sessionStorage.removeItem("kenbe_send_wizard_state_v3");
          setSelectedCategory(targetCategory as CareCategory);
          setCurrentStep(1);

          if (pId) {
            const partner = MOCK_PARTNERS.find(p => p.id === pId);
            if (partner) setSelectedPartner(partner);
          } else {
            setSelectedPartner(null);
          }

          if (bId) {
            const bundle = CARE_BUNDLES.find(b => b.id === bId);
            if (bundle) setSelectedBundle(bundle);
          } else {
            setSelectedBundle(null);
          }

          // Reset other fields
          setGiftOccasion("");
          setGiftCategory("");
          setInternetPackage("");
          setFulfillmentMethod(null);
          setDeliveryNotes("");
          setFileUploaded(false);
          setProcedureNotes("");
          setTuitionGrade("");
          setBeneficiaryData(null);
        }
      } else if (cachedState) {
        // No URL params, but cached state exists: Restore it
        if (cachedState.selectedCategory) setSelectedCategory(cachedState.selectedCategory);
        if (cachedState.selectedPartner) setSelectedPartner(cachedState.selectedPartner);
        if (cachedState.selectedBundle) setSelectedBundle(cachedState.selectedBundle);
        if (cachedState.giftOccasion) setGiftOccasion(cachedState.giftOccasion);
        if (cachedState.giftCategory) setGiftCategory(cachedState.giftCategory);
        if (cachedState.internetPackage) setInternetPackage(cachedState.internetPackage);
        if (cachedState.fulfillmentMethod) setFulfillmentMethod(cachedState.fulfillmentMethod);
        if (cachedState.deliveryNotes) setDeliveryNotes(cachedState.deliveryNotes);
        if (cachedState.fileUploaded) setFileUploaded(cachedState.fileUploaded);
        if (cachedState.procedureNotes) setProcedureNotes(cachedState.procedureNotes);
        if (cachedState.tuitionGrade) setTuitionGrade(cachedState.tuitionGrade);
        if (cachedState.beneficiaryData) setBeneficiaryData(cachedState.beneficiaryData);
        if (cachedState.currentStep) setCurrentStep(cachedState.currentStep);
      } else {
        // No URL parameters and no cached state: Redirect back to categories grid
        router.replace("/dashboard#categories");
      }
    } catch (e) {
      console.error("Failed to load wizard session cache", e);
    }
  }, [searchParams, router]);

  // Save state to sessionStorage on state changes
  useEffect(() => {
    try {
      const state = {
        selectedCategory,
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
        beneficiaryData,
        currentStep,
      };
      sessionStorage.setItem("kenbe_send_wizard_state_v3", JSON.stringify(state));
    } catch (e) {
      console.error("Failed to save wizard session cache", e);
    }
  }, [
    selectedCategory,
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
    beneficiaryData,
    currentStep,
  ]);

  const goNext = useCallback(() => {
    setDirection("forward");
    setCurrentStep((s) => Math.min(s + 1, 3));
  }, []);

  const goBack = useCallback(() => {
    setDirection("back");
    setCurrentStep((s) => Math.max(s - 1, 1));
  }, []);

  const handlePartnerSelect = useCallback(
    (partner: MockPartner | null) => {
      setSelectedPartner(partner);
    },
    []
  );

  const handleBundleSelect = useCallback(
    (bundle: CareBundle | null) => {
      setSelectedBundle(bundle);
      setSelectedPartner(null); // Reset partner to show compatibles
    },
    []
  );

  const handleGiftDetailsChange = useCallback(
    (details: { occasion: string; category: string }) => {
      setGiftOccasion(details.occasion);
      setGiftCategory(details.category);
    },
    []
  );

  const handleInternetPackageChange = useCallback(
    (pkg: string) => {
      setInternetPackage(pkg);
    },
    []
  );

  const handleFulfillmentChange = useCallback(
    (method: "pickup" | "delivery" | null, notes: string) => {
      setFulfillmentMethod(method);
      setDeliveryNotes(notes);
    },
    []
  );

  const handleBeneficiarySubmit = useCallback(
    (data: BeneficiaryData) => {
      setBeneficiaryData(data);
      setDirection("forward");
      setCurrentStep(3);
    },
    []
  );

  const handleEdit = useCallback(
    (step: number) => {
      setDirection("back");
      setCurrentStep(step);
    },
    []
  );

  const handleBackToDashboard = useCallback(() => {
    sessionStorage.removeItem("kenbe_send_wizard_state_v3");
    router.push("/dashboard");
  }, [router]);

  const handleConfirm = useCallback(async () => {
    if (!selectedCategory || !selectedPartner || !beneficiaryData) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: selectedCategory,
          partnerId: selectedPartner.id,
          partnerName: selectedPartner.name,
          beneficiaryFirstName: beneficiaryData.firstName,
          beneficiaryLastName: beneficiaryData.lastName,
          beneficiaryPhone: beneficiaryData.phone,
          amountCents: beneficiaryData.amount,
          notes: beneficiaryData.notes,
          // Custom metadata fields
          bundleId: selectedBundle?.id || null,
          bundleTitle: selectedBundle?.title || null,
          giftOccasion: giftOccasion || null,
          giftCategory: giftCategory || null,
          internetPackage: internetPackage || null,
          fulfillmentMethod: fulfillmentMethod || null,
          deliveryInstructions: deliveryNotes || null,
          tuitionGrade: tuitionGrade || null,
          procedureNotes: procedureNotes || null,
          fileUploaded: fileUploaded || false,
        }),
      });

      if (!res.ok) throw new Error("Checkout failed");

      const data = await res.json();

      // Clear wizard session cache on successful submit
      sessionStorage.removeItem("kenbe_send_wizard_state_v3");

      if (data.url) {
        window.location.href = data.url;
      } else {
        router.push("/send/success?session_id=demo");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      setIsSubmitting(false);
    }
  }, [
    selectedCategory,
    selectedPartner,
    beneficiaryData,
    selectedBundle,
    giftOccasion,
    giftCategory,
    internetPackage,
    fulfillmentMethod,
    deliveryNotes,
    tuitionGrade,
    procedureNotes,
    fileUploaded,
    router,
  ]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Step indicator */}
      <div className="mb-10">
        <StepIndicator currentStep={currentStep} steps={STEP_LABELS} />
      </div>

      {/* Step content with slide animation */}
      <div
        key={currentStep}
        className={cn(
          direction === "forward"
            ? "animate-slide-in-right"
            : "animate-slide-in-left"
        )}
      >
        {currentStep === 1 && (
          <StepPartner
            category={selectedCategory}
            selectedPartner={selectedPartner}
            selectedBundle={selectedBundle}
            giftOccasion={giftOccasion}
            giftCategory={giftCategory}
            internetPackage={internetPackage}
            fulfillmentMethod={fulfillmentMethod}
            deliveryNotes={deliveryNotes}
            fileUploaded={fileUploaded}
            procedureNotes={procedureNotes}
            tuitionGrade={tuitionGrade}
            onSelectPartner={handlePartnerSelect}
            onSelectBundle={handleBundleSelect}
            onChangeGiftDetails={handleGiftDetailsChange}
            onChangeInternetPackage={handleInternetPackageChange}
            onChangeFulfillment={handleFulfillmentChange}
            onChangeFileUploaded={setFileUploaded}
            onChangeProcedureNotes={setProcedureNotes}
            onChangeTuitionGrade={setTuitionGrade}
            onContinue={goNext}
            onBack={handleBackToDashboard}
          />
        )}

        {currentStep === 2 && selectedPartner && (
          <StepBeneficiary
            category={selectedCategory}
            partner={selectedPartner}
            selectedBundle={selectedBundle}
            giftOccasion={giftOccasion}
            giftCategory={giftCategory}
            internetPackage={internetPackage}
            fulfillmentMethod={fulfillmentMethod}
            deliveryNotes={deliveryNotes}
            beneficiaryData={beneficiaryData}
            onSubmit={handleBeneficiarySubmit}
            onBack={goBack}
          />
        )}

        {currentStep === 3 &&
          selectedCategory &&
          selectedPartner &&
          beneficiaryData && (
            <StepReview
              category={selectedCategory}
              partner={selectedPartner}
              selectedBundle={selectedBundle}
              giftOccasion={giftOccasion}
              giftCategory={giftCategory}
              internetPackage={internetPackage}
              fulfillmentMethod={fulfillmentMethod}
              deliveryNotes={deliveryNotes}
              tuitionGrade={tuitionGrade}
              procedureNotes={procedureNotes}
              fileUploaded={fileUploaded}
              beneficiary={beneficiaryData}
              onConfirm={handleConfirm}
              onBack={goBack}
              onEdit={handleEdit}
              isLoading={isSubmitting}
            />
          )}
      </div>
    </div>
  );
}
