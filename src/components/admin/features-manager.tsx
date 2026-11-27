"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Plus, Trash2, Edit, Check, X, ShieldAlert, Sparkles } from "lucide-react";

interface Feature {
  id: string;
  key: string;
  name: string;
  description: string | null;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function FeaturesManager() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<Feature | null>(null);
  const [deletingFeature, setDeletingFeature] = useState<Feature | null>(null);

  // Form states
  const [newKey, setNewKey] = useState("");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newEnabled, setNewEnabled] = useState(false);

  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editEnabled, setEditEnabled] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  // Search/Filter state
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch all features
  const fetchFeatures = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/features");
      if (!res.ok) throw new Error("Failed to fetch features");
      const json = await res.json();
      setFeatures(json.features || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeatures();
  }, [fetchFeatures]);

  // Dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Handle Add
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: newKey,
          name: newName,
          description: newDesc,
          isEnabled: newEnabled,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create feature flag");

      setFeatures((prev) => [data.feature, ...prev]);
      setIsAddOpen(false);
      setNewKey("");
      setNewName("");
      setNewDesc("");
      setNewEnabled(false);
      setToast({ message: "Feature flag added successfully", type: "success" });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Error creating feature flag", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  // Open Edit Modal
  const openEdit = (feature: Feature) => {
    setEditingFeature(feature);
    setEditName(feature.name);
    setEditDesc(feature.description || "");
    setEditEnabled(feature.isEnabled);
    setIsEditOpen(true);
  };

  // Handle Edit
  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFeature) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/features/${editingFeature.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          description: editDesc,
          isEnabled: editEnabled,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update feature flag");

      setFeatures((prev) =>
        prev.map((f) => (f.id === editingFeature.id ? data.feature : f))
      );
      setIsEditOpen(false);
      setEditingFeature(null);
      setToast({ message: "Feature flag updated successfully", type: "success" });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Error updating feature flag", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Toggle Directly from Table
  const handleToggleEnable = async (feature: Feature) => {
    try {
      const updatedStatus = !feature.isEnabled;
      const res = await fetch(`/api/admin/features/${feature.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isEnabled: updatedStatus,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to toggle status");

      setFeatures((prev) =>
        prev.map((f) => (f.id === feature.id ? data.feature : f))
      );
      setToast({
        message: `Feature '${feature.name}' is now ${updatedStatus ? "ENABLED" : "DISABLED"}`,
        type: "success",
      });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Failed to toggle status", type: "error" });
    }
  };

  // Handle Delete
  const handleDelete = async () => {
    if (!deletingFeature) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/features/${deletingFeature.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete feature flag");

      setFeatures((prev) => prev.filter((f) => f.id !== deletingFeature.id));
      setDeletingFeature(null);
      setToast({ message: "Feature flag deleted successfully", type: "success" });
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Error deleting feature flag", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  // Filter features based on search query
  const filteredFeatures = features.filter(
    (f) =>
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.description && f.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={cn(
            "fixed right-4 top-4 z-50 flex items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-xl animate-fade-in-up",
            toast.type === "success" ? "bg-kenbe-dark text-kenbe-accent" : "bg-red-600"
          )}
        >
          {toast.type === "success" ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top action section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search feature flags by name or key..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="kenbe-input text-sm"
          />
        </div>

        {/* Add Feature Button */}
        <button
          onClick={() => setIsAddOpen(true)}
          className="kenbe-btn-primary flex items-center justify-center gap-2 self-start sm:self-auto px-5 py-2.5"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Feature Flag
        </button>
      </div>

      {/* Content Area */}
      {error ? (
        <div className="kenbe-card p-8 text-center">
          <p className="text-sm font-semibold text-red-500">{error}</p>
          <button onClick={fetchFeatures} className="mt-4 kenbe-btn-secondary px-4 py-2 text-sm">
            Retry
          </button>
        </div>
      ) : loading ? (
        <div className="kenbe-card overflow-hidden">
          <div className="divide-y divide-zinc-100">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="p-6 flex items-center justify-between animate-pulse">
                <div className="space-y-2">
                  <div className="h-5 w-40 rounded bg-zinc-100" />
                  <div className="h-4 w-64 rounded bg-zinc-100" />
                </div>
                <div className="h-8 w-20 rounded-full bg-zinc-100" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredFeatures.length === 0 ? (
        <div className="kenbe-card p-12 text-center flex flex-col items-center justify-center">
          <Sparkles className="h-8 w-8 text-zinc-300 mb-3" />
          <p className="text-sm font-medium text-zinc-500">
            {searchQuery ? "No feature flags matches your search query." : "No production feature flags created yet."}
          </p>
        </div>
      ) : (
        <div className="kenbe-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-100 bg-zinc-50/50 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  <th className="px-6 py-4">Feature Name / Key</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {filteredFeatures.map((feature) => (
                  <tr key={feature.id} className="hover:bg-zinc-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-zinc-900">{feature.name}</div>
                      <code className="mt-0.5 block text-xs text-zinc-400 font-mono select-all">
                        {feature.key}
                      </code>
                    </td>
                    <td className="px-6 py-4 text-zinc-500 max-w-xs truncate">
                      {feature.description || <span className="italic text-zinc-300">No description</span>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleToggleEnable(feature)}
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-kenbe-dark focus:ring-offset-2",
                          feature.isEnabled ? "bg-kenbe-dark" : "bg-zinc-200"
                        )}
                        aria-label={`Toggle ${feature.name}`}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                            feature.isEnabled ? "translate-x-5" : "translate-x-0"
                          )}
                        />
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(feature)}
                          className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors"
                          title="Edit Feature"
                        >
                          <Edit className="h-4.5 w-4.5" />
                        </button>
                        <button
                          onClick={() => setDeletingFeature(feature)}
                          className="rounded-full p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          title="Delete Feature"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD FEATURE FLAG MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-fade-in-up">
          <div className="kenbe-card w-full max-w-md bg-white p-6 shadow-xl relative animate-scale-in">
            <button
              onClick={() => setIsAddOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-zinc-900 mb-4">Add Feature Flag</h3>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="kenbe-label">Unique Key</label>
                <input
                  type="text"
                  placeholder="e.g. moncash-payouts"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  className="kenbe-input text-sm"
                  required
                />
                <p className="mt-1 text-[11px] text-zinc-400">
                  Must be alphanumeric with dashes or underscores only.
                </p>
              </div>

              <div>
                <label className="kenbe-label">Display Name</label>
                <input
                  type="text"
                  placeholder="e.g. Enable MonCash Payouts"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="kenbe-input text-sm"
                  required
                />
              </div>

              <div>
                <label className="kenbe-label">Description (Optional)</label>
                <textarea
                  placeholder="Summarize the behavior this flag enables/disables..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="kenbe-input text-sm min-h-[80px]"
                  rows={2}
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="newEnabled"
                  checked={newEnabled}
                  onChange={(e) => setNewEnabled(e.target.checked)}
                  className="h-4.5 w-4.5 rounded border-zinc-300 text-kenbe-dark focus:ring-kenbe-dark"
                />
                <label htmlFor="newEnabled" className="text-sm font-semibold text-zinc-700">
                  Enable immediately in production
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="kenbe-btn-secondary px-4 py-2 text-sm"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="kenbe-btn-primary px-4 py-2 text-sm"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create Feature"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT FEATURE FLAG MODAL */}
      {isEditOpen && editingFeature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-fade-in-up">
          <div className="kenbe-card w-full max-w-md bg-white p-6 shadow-xl relative animate-scale-in">
            <button
              onClick={() => {
                setIsEditOpen(false);
                setEditingFeature(null);
              }}
              className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-zinc-900 mb-4">Edit Feature Flag</h3>

            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="kenbe-label">Unique Key</label>
                <input
                  type="text"
                  value={editingFeature.key}
                  disabled
                  className="kenbe-input text-sm bg-zinc-50 border-zinc-200 text-zinc-400 cursor-not-allowed font-mono"
                />
                <p className="mt-1 text-[11px] text-zinc-400">
                  Feature key cannot be changed after creation.
                </p>
              </div>

              <div>
                <label className="kenbe-label">Display Name</label>
                <input
                  type="text"
                  placeholder="e.g. Enable MonCash Payouts"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="kenbe-input text-sm"
                  required
                />
              </div>

              <div>
                <label className="kenbe-label">Description (Optional)</label>
                <textarea
                  placeholder="Summarize the behavior this flag enables/disables..."
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="kenbe-input text-sm min-h-[80px]"
                  rows={2}
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="editEnabled"
                  checked={editEnabled}
                  onChange={(e) => setEditEnabled(e.target.checked)}
                  className="h-4.5 w-4.5 rounded border-zinc-300 text-kenbe-dark focus:ring-kenbe-dark"
                />
                <label htmlFor="editEnabled" className="text-sm font-semibold text-zinc-700">
                  IsEnabled Flag Status
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditOpen(false);
                    setEditingFeature(null);
                  }}
                  className="kenbe-btn-secondary px-4 py-2 text-sm"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="kenbe-btn-primary px-4 py-2 text-sm"
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingFeature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-fade-in-up">
          <div className="kenbe-card w-full max-w-sm bg-white p-6 shadow-xl relative animate-scale-in text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500 mb-4">
              <ShieldAlert className="h-6 w-6" />
            </div>

            <h3 className="text-lg font-bold text-zinc-900 mb-2">Delete Feature Flag?</h3>
            <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
              Are you sure you want to permanently delete feature flag <strong>{deletingFeature.name}</strong>?
              This action cannot be undone and could break active client check references in production code.
            </p>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingFeature(null)}
                className="kenbe-btn-secondary px-4 py-2 text-sm"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-full bg-red-600 hover:bg-red-500 text-white font-semibold px-4 py-2 text-sm shadow-sm transition-transform hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50"
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
