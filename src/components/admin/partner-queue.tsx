"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";

interface Partner {
  id: string;
  name: string;
  typeDesc: string;
  category: string;
  location: string;
  department: string;
  phone: string;
  licenseNumber: string;
  description: string;
  applicantName: string;
  applicantEmail: string;
  appliedAt: string;
  adminNotes?: string | null;
}

type ActionType = "APPROVE" | "REJECT" | "REQUEST_CHANGES" | null;

export default function PartnerQueue() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionMap, setActionMap] = useState<Record<string, ActionType>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/partners/queue");
      if (!res.ok) throw new Error("Failed to fetch partner queue");
      const json = await res.json();
      setPartners(json.partners || json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleAction = (partnerId: string, action: ActionType) => {
    setActionMap((prev) => ({
      ...prev,
      [partnerId]: prev[partnerId] === action ? null : action,
    }));
  };

  const handleSubmit = async (partnerId: string) => {
    const action = actionMap[partnerId];
    if (!action) return;

    setSubmitting(partnerId);
    try {
      const res = await fetch(`/api/admin/partners/${partnerId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: action.toLowerCase(),
          notes: notesMap[partnerId] || "",
        }),
      });

      if (!res.ok) throw new Error("Failed to submit review");

      if (action === "REQUEST_CHANGES") {
        setToast({
          message: `Changes requested successfully`,
          type: "success",
        });
        // Remove from list or refresh to show updated status
        setPartners((prev) => prev.map((p) => p.id === partnerId ? { ...p, adminNotes: notesMap[partnerId] } : p));
      } else {
        setPartners((prev) => prev.filter((p) => p.id !== partnerId));
        setToast({
          message: `Partner ${action === "APPROVE" ? "approved" : "rejected"} successfully`,
          type: "success",
        });
      }
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : "Failed to submit review",
        type: "error",
      });
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toast */}
      {toast && (
        <div
          className={cn(
            "fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl px-5 py-3 text-sm font-medium shadow-lg animate-slide-in-up",
            toast.type === "success"
              ? "bg-kenbe-dark text-white"
              : "bg-red-600 text-white"
          )}
        >
          {toast.type === "success" ? (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          )}
          {toast.message}
          <button onClick={() => setToast(null)} className="ml-2 opacity-70 hover:opacity-100">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="kenbe-card p-6 text-center animate-fade-in-up">
          <p className="text-sm text-kenbe-error">{error}</p>
          <button onClick={fetchQueue} className="mt-3 kenbe-btn-secondary px-4 py-2 text-sm">
            Retry
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="kenbe-card p-6">
              <div className="flex items-center gap-4">
                <div className="h-6 w-40 rounded bg-kenbe-charcoal/10 animate-pulse" />
                <div className="h-5 w-16 rounded-pill bg-kenbe-charcoal/10 animate-pulse" />
              </div>
              <div className="mt-4 space-y-2">
                <div className="h-4 w-64 rounded bg-kenbe-charcoal/10 animate-pulse" />
                <div className="h-4 w-48 rounded bg-kenbe-charcoal/10 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && partners.length === 0 && (
        <div className="kenbe-card p-12 text-center animate-fade-in-up">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-kenbe-accent/10">
            <svg className="h-7 w-7 text-kenbe-accent" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="mt-4 text-sm font-semibold text-kenbe-nearblack">Queue is empty</p>
          <p className="mt-1 text-sm text-kenbe-charcoal">
            All partner applications have been reviewed.
          </p>
        </div>
      )}

      {/* Partner Cards */}
      {!loading &&
        !error &&
        partners.map((partner, i) => {
          const isExpanded = expandedId === partner.id;
          const currentAction = actionMap[partner.id] || null;
          const isSubmitting = submitting === partner.id;

          return (
            <div
              key={partner.id}
              className="kenbe-card overflow-hidden animate-fade-in-up"
              style={{ animationDelay: `${i * 60}ms`, animationFillMode: "both" }}
            >
              {/* Header (always visible) */}
              <button
                onClick={() => setExpandedId(isExpanded ? null : partner.id)}
                className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-[var(--kenbe-surface-hover)] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-sand-50 dark:bg-sand-900/20">
                    <svg className="h-5 w-5 text-sand-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016A3.001 3.001 0 0021 9.349m-18 0a2.997 2.997 0 00.515-1.597A3 3 0 017.5 4.5h9a3 3 0 012.985 3.252 2.997 2.997 0 00.515 1.597" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-kenbe-nearblack truncate">
                      {partner.name}
                    </h3>
                    <p className="text-xs text-kenbe-charcoal">
                      {partner.typeDesc} · {partner.location}, {partner.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  {partner.adminNotes && (
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20 mr-2">
                      Changes Requested
                    </span>
                  )}
                  <span className="hidden sm:inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-950/30 dark:text-blue-400 dark:ring-blue-400/20">
                    {partner.category}
                  </span>
                  <svg
                    className={cn(
                      "h-4 w-4 text-zinc-400 transition-transform duration-200",
                      isExpanded && "rotate-180"
                    )}
                    fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </div>
              </button>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-[var(--kenbe-border)] px-5 py-5 animate-fade-in-up">
                  {/* Category badge (mobile) */}
                  <span className="sm:hidden inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-950/30 dark:text-blue-400 dark:ring-blue-400/20 mb-4">
                    {partner.category}
                  </span>

                  {partner.adminNotes && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/30 p-4 mb-4 text-xs text-amber-800">
                      <strong>Current Change Request:</strong> {partner.adminNotes}
                    </div>
                  )}

                  {/* Description */}
                  {partner.description && (
                    <p className="text-sm text-kenbe-charcoal mb-4 leading-relaxed">
                      {partner.description}
                    </p>
                  )}

                  {/* Info Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Phone</p>
                      <p className="mt-0.5 text-sm font-medium text-kenbe-dark">{partner.phone}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">License Number</p>
                      <p className="mt-0.5 text-sm font-mono font-medium text-kenbe-dark">{partner.licenseNumber}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Applied</p>
                      <p className="mt-0.5 text-sm font-medium text-kenbe-dark">
                        {new Date(partner.appliedAt).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Applicant</p>
                      <p className="mt-0.5 text-sm font-medium text-kenbe-dark">{partner.applicantName}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Email</p>
                      <p className="mt-0.5 text-sm font-medium text-kenbe-dark">{partner.applicantEmail}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="border-t border-[var(--kenbe-border)] pt-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleAction(partner.id, "APPROVE")}
                        disabled={isSubmitting}
                        className={cn(
                          "rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150",
                          currentAction === "APPROVE"
                            ? "bg-kenbe-dark text-kenbe-accent shadow-sm"
                            : "bg-kenbe-accent/10 text-kenbe-dark ring-1 ring-inset ring-kenbe-accent/30 hover:bg-kenbe-accent/20"
                        )}
                      >
                        ✓ Approve
                      </button>
                      <button
                        onClick={() => handleAction(partner.id, "REJECT")}
                        disabled={isSubmitting}
                        className={cn(
                          "rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150",
                          currentAction === "REJECT"
                            ? "bg-red-600 text-white shadow-sm"
                            : "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:ring-red-800 dark:hover:bg-red-950/50"
                        )}
                      >
                        ✕ Reject
                      </button>
                      <button
                        onClick={() => handleAction(partner.id, "REQUEST_CHANGES")}
                        disabled={isSubmitting}
                        className={cn(
                          "rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150",
                          currentAction === "REQUEST_CHANGES"
                            ? "bg-amber-500 text-white shadow-sm"
                            : "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 hover:bg-amber-100"
                        )}
                      >
                        ⚠ Request Changes
                      </button>
                    </div>

                    {/* Notes textarea (shown when action selected) */}
                    {currentAction && (
                      <div className="mt-4 space-y-3 animate-fade-in-up">
                        <label className="kenbe-label">
                          Notes {currentAction === "REJECT" ? "(reason for rejection)" : "(optional)"}
                        </label>
                        <textarea
                          value={notesMap[partner.id] || ""}
                          onChange={(e) =>
                            setNotesMap((prev) => ({ ...prev, [partner.id]: e.target.value }))
                          }
                          placeholder={
                            currentAction === "APPROVE"
                              ? "Optional notes about the approval…"
                              : currentAction === "REQUEST_CHANGES"
                              ? "Specify what changes or additional details are needed from the partner…"
                              : "Explain the reason for rejection…"
                          }
                          rows={3}
                          className="kenbe-input resize-none text-sm"
                        />
                        <button
                          onClick={() => handleSubmit(partner.id)}
                          disabled={isSubmitting}
                          className={cn(
                            "rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 disabled:opacity-50",
                            currentAction === "APPROVE"
                              ? "bg-kenbe-dark hover:bg-kenbe-forest text-kenbe-accent shadow-sm"
                              : currentAction === "REQUEST_CHANGES"
                              ? "bg-amber-500 hover:bg-amber-400 text-white shadow-sm"
                              : "bg-red-600 hover:bg-red-500 shadow-sm"
                          )}
                        >
                          {isSubmitting ? (
                            <span className="flex items-center gap-2">
                              <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                              Submitting…
                            </span>
                          ) : (
                            `Confirm ${currentAction === "APPROVE" ? "Approval" : currentAction === "REQUEST_CHANGES" ? "Change Request" : "Rejection"}`
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
}
