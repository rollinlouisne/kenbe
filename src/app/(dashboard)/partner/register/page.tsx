"use client";

import { useState } from"react";
import { useRouter } from"next/navigation";
import { Building2, ArrowRight, Phone, Landmark, MapPin } from"lucide-react";

export default function PartnerRegisterPage() {
 const router = useRouter();
 const [formData, setFormData] = useState({
 businessName:"",
 businessType:"",
 description:"",
 address:"",
 city:"",
 department:"Ouest",
 category:"grocery",
 phone:"",
 licenseNumber:"",
 payoutMethod:"MONCASH",
 payoutPhone:"",
 });
 const [error, setError] = useState<string | null>(null);
 const [loading, setLoading] = useState(false);

 const handleSubmit = async (e: React.FormEvent) => {
 e.preventDefault();
 setLoading(true);
 setError(null);

 try {
 const res = await fetch("/api/partner/register", {
 method:"POST",
 headers: {"Content-Type":"application/json"},
 body: JSON.stringify(formData),
 });

 if (!res.ok) {
 const data = await res.json().catch(() => null);
 throw new Error(data?.error ||"Registration failed. Please try again.");
 }

 router.push("/partner/pending");
 router.refresh();
 } catch (err) {
 setError(err instanceof Error ? err.message :"An unexpected error occurred.");
 } finally {
 setLoading(false);
 }
 };

 return (
 <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
 <div className="animate-fade-in-up space-y-4 text-center mb-10">
 <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sand-400 to-sand-600 shadow-md text-white mx-auto">
 <Building2 className="h-6 w-6"/>
 </div>
 <h1 id="onboarding-title"className="text-3xl font-extrabold tracking-tight sm:text-4xl">
 Register Your Business
 </h1>
 <p className="mx-auto max-w-xl text-sm text-[var(--kenbe-muted)]">
 Join the Kenbe vendor network. Complete this profile to begin receiving care transfers from Haitian diaspora senders.
 </p>
 </div>

 <div className="kenbe-card overflow-hidden p-6 sm:p-8 animate-scale-in">
 <form onSubmit={handleSubmit} className="space-y-6">

 {/* Section 1: Business Profile */}
 <div className="space-y-4">
 <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--kenbe-muted)]">
 <Building2 className="h-4 w-4 text-sand-500"/>
 Business Profile
 </h3>
 <div className="grid gap-4 sm:grid-cols-2">
 <div className="space-y-1.5">
 <label htmlFor="businessName"className="kenbe-label">Business Name <span className="text-red-500">*</span></label>
 <input
 id="businessName"
 type="text"
 required
 placeholder="e.g. Marché Vert Haiti"
 className="kenbe-input"
 value={formData.businessName}
 onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
 />
 </div>
 <div className="space-y-1.5">
 <label htmlFor="businessType"className="kenbe-label">Business Type</label>
 <input
 id="businessType"
 type="text"
 placeholder="e.g. Pharmacy, Supermarket, School"
 className="kenbe-input"
 value={formData.businessType}
 onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
 />
 </div>
 </div>

 <div className="space-y-1.5">
 <label htmlFor="description"className="kenbe-label">Description / Bio</label>
 <textarea
 id="description"
 rows={3}
 placeholder="Describe your business and what items/services you specialize in..."
 className="kenbe-input resize-none"
 value={formData.description}
 onChange={(e) => setFormData({ ...formData, description: e.target.value })}
 />
 </div>

 <div className="grid gap-4 sm:grid-cols-2">
 <div className="space-y-1.5">
 <label htmlFor="category"className="kenbe-label">Care Category <span className="text-red-500">*</span></label>
 <select
 id="category"
 className="kenbe-input bg-[var(--kenbe-surface-elevated)]"
 value={formData.category}
 onChange={(e) => setFormData({ ...formData, category: e.target.value })}
 >
 <option value="grocery">Grocery & Retail</option>
 <option value="medical">Medical & Pharmacy</option>
 <option value="school">Tuition & Schooling</option>
 <option value="topup">Telecom & Top-up</option>
 <option value="bundle">Care Bundles</option>
 <option value="gift">Gifts & Occasions</option>
 </select>
 </div>
 <div className="space-y-1.5">
 <label htmlFor="licenseNumber"className="kenbe-label">Patent / License Number</label>
 <input
 id="licenseNumber"
 type="text"
 placeholder="e.g. PAT-2024-00128"
 className="kenbe-input font-mono"
 value={formData.licenseNumber}
 onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
 />
 </div>
 </div>
 </div>

 {/* Divider */}
 <div className="h-px bg-[var(--kenbe-border)]"/>

 {/* Section 2: Contact & Address */}
 <div className="space-y-4">
 <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--kenbe-muted)]">
 <MapPin className="h-4 w-4 text-sand-500"/>
 Location & Contact
 </h3>
 <div className="grid gap-4 sm:grid-cols-2">
 <div className="space-y-1.5">
 <label htmlFor="phone"className="kenbe-label">Contact Phone Number <span className="text-red-500">*</span></label>
 <div className="relative">
 <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"/>
 <input
 id="phone"
 type="tel"
 required
 placeholder="+509 3456 7890"
 className="kenbe-input pl-10"
 value={formData.phone}
 onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
 />
 </div>
 </div>
 <div className="space-y-1.5">
 <label htmlFor="department"className="kenbe-label">Department <span className="text-red-500">*</span></label>
 <select
 id="department"
 className="kenbe-input bg-[var(--kenbe-surface-elevated)]"
 value={formData.department}
 onChange={(e) => setFormData({ ...formData, department: e.target.value })}
 >
 <option value="Ouest">Ouest (incl. Port-au-Prince)</option>
 <option value="Artibonite">Artibonite (incl. Gonaïves)</option>
 <option value="Nord">Nord (incl. Cap-Haïtien)</option>
 <option value="Sud">Sud (incl. Les Cayes)</option>
 <option value="Grand&apos;Anse">Grand&apos;Anse (incl. Jérémie)</option>
 <option value="Nippes">Nippes (incl. Miragoâne)</option>
 <option value="Centre">Centre (incl. Hinche)</option>
 <option value="Nord-Ouest">Nord-Ouest (incl. Port-de-Paix)</option>
 <option value="Nord-Est">Nord-Est (incl. Fort-Liberté)</option>
 <option value="Sud-Est">Sud-Est (incl. Jacmel)</option>
 </select>
 </div>
 </div>

 <div className="grid gap-4 sm:grid-cols-3">
 <div className="sm:col-span-2 space-y-1.5">
 <label htmlFor="address"className="kenbe-label">Street Address <span className="text-red-500">*</span></label>
 <input
 id="address"
 type="text"
 required
 placeholder="e.g. 12 Rue Commerce"
 className="kenbe-input"
 value={formData.address}
 onChange={(e) => setFormData({ ...formData, address: e.target.value })}
 />
 </div>
 <div className="space-y-1.5">
 <label htmlFor="city"className="kenbe-label">City <span className="text-red-500">*</span></label>
 <input
 id="city"
 type="text"
 required
 placeholder="e.g. Gonaïves"
 className="kenbe-input"
 value={formData.city}
 onChange={(e) => setFormData({ ...formData, city: e.target.value })}
 />
 </div>
 </div>
 </div>

 {/* Divider */}
 <div className="h-px bg-[var(--kenbe-border)]"/>

 {/* Section 3: Payout Details */}
 <div className="space-y-4">
 <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--kenbe-muted)]">
 <Landmark className="h-4 w-4 text-sand-500"/>
 Payout Information (Escrow Settlement)
 </h3>
 <div className="grid gap-4 sm:grid-cols-2">
 <div className="space-y-1.5">
 <label htmlFor="payoutMethod"className="kenbe-label">Preferred Wallet <span className="text-red-500">*</span></label>
 <select
 id="payoutMethod"
 className="kenbe-input bg-[var(--kenbe-surface-elevated)]"
 value={formData.payoutMethod}
 onChange={(e) => setFormData({ ...formData, payoutMethod: e.target.value })}
 >
 <option value="MONCASH">Digicel MonCash</option>
 <option value="NATCASH">Natcom Natcash</option>
 </select>
 </div>
 <div className="space-y-1.5">
 <label htmlFor="payoutPhone"className="kenbe-label">Wallet Phone Number <span className="text-red-500">*</span></label>
 <div className="relative">
 <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"/>
 <input
 id="payoutPhone"
 type="tel"
 required
 placeholder="+509 3456 7890"
 className="kenbe-input pl-10"
 value={formData.payoutPhone}
 onChange={(e) => setFormData({ ...formData, payoutPhone: e.target.value })}
 />
 </div>
 </div>
 </div>
 <p className="text-xs text-[var(--kenbe-muted)]">
 * Note: Payouts are transferred automatically to this number once proof of delivery is uploaded and captured.
 </p>
 </div>

 {/* Error Message */}
 {error && (
 <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
 {error}
 </div>
 )}

 {/* Submit Button */}
 <button
 type="submit"
 disabled={loading}
 className="kenbe-btn-primary w-full flex items-center justify-center gap-2 !py-4 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
 >
 {loading ? (
 <>
 <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"/>
 Submitting Application...
 </>
 ) : (
 <>
 Submit Application
 <ArrowRight className="h-4 w-4"/>
 </>
 )}
 </button>
 </form>
 </div>
 </div>
 );
}
