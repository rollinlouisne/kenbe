"use client";

import { useState, useMemo } from"react";
import Link from"next/link";
import {
 ArrowLeft,
 Search,
 Star,
 CheckCircle2,
 MapPin,
 ChevronDown,
 ChevronUp,
 Building2,
 Info,
 Package,
} from"lucide-react";
import {
 HAITI_DEPARTMENTS,
 CARE_CATEGORIES,
 CARE_BUNDLES,
 searchPartners,
 getPartnersByCommune,
 getCommunesForDepartment,
 groupPartnersByChain,
 normalizeSearch,
 type HaitiRegion,
 type CareCategory,
} from"@/lib/constants";
import { CategoryIcon } from"@/components/ui/category-icon";

export default function PartnerFinderPage() {
 const [searchQuery, setSearchQuery] = useState("");
 const [activeDepartment, setActiveDepartment] = useState<string>("All");
 const [activeCommune, setActiveCommune] = useState<string | null>(null);
 const [categoryFilter, setCategoryFilter] = useState<CareCategory |"all">("all");
 const [expandedChains, setExpandedChains] = useState<Set<string>>(new Set());

 // Search recommendation for Care Bundles based on title or tags
 const recommendedBundle = useMemo(() => {
 if (!searchQuery.trim()) return null;
 const q = searchQuery.toLowerCase().trim();
 return CARE_BUNDLES.find(
 (b) =>
 b.title.toLowerCase().includes(q) ||
 b.tags.some((t) => t.toLowerCase().includes(q))
 );
 }, [searchQuery]);

 // Get department metadata
 const selectedDept = HAITI_DEPARTMENTS.find((d) => d.name === activeDepartment);
 const communes = useMemo(
 () => (activeDepartment !=="All"&& activeDepartment !=="Nationwide"
 ? getCommunesForDepartment(activeDepartment)
 : []),
 [activeDepartment]
 );

 const results = useMemo(() => {
 let partners;

 if (activeCommune) {
 partners = getPartnersByCommune(activeCommune);
 } else {
 partners = searchPartners(searchQuery, activeDepartment as HaitiRegion);
 }

 if (categoryFilter !=="all") {
 partners = partners.filter((p) => p.category === categoryFilter);
 }

 if (searchQuery.trim() && !activeCommune) {
 // Already filtered by searchPartners
 } else if (searchQuery.trim() && activeCommune) {
 const norm = normalizeSearch(searchQuery);
 partners = partners.filter((p) => {
 const fields = [p.name, p.location, p.typeDesc, p.description, p.department];
 return fields.some((f) => f && normalizeSearch(f).includes(norm));
 });
 }

 return groupPartnersByChain(partners);
 }, [searchQuery, activeDepartment, activeCommune, categoryFilter]);

 const totalPartners = useMemo(
 () => results.reduce((sum, g) => sum + g.partners.length, 0),
 [results]
 );

 const toggleChain = (name: string) => {
 setExpandedChains((prev) => {
 const next = new Set(prev);
 if (next.has(name)) next.delete(name);
 else next.add(name);
 return next;
 });
 };

 const getCategoryBadge = (cat: CareCategory) => {
 const meta = CARE_CATEGORIES.find((c) => c.id === cat);
 return meta ? { label: meta.label } : { label: cat };
 };

 const handleDepartmentChange = (dept: string) => {
 setActiveDepartment(dept);
 setActiveCommune(null);
 };

 return (
 <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
 {/* Header */}
 <div className="mb-6">
 <Link
 href="/dashboard"
 className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kenbe-muted)] hover:text-[var(--foreground)] transition-colors"
 >
 <ArrowLeft className="h-4 w-4"/>
 Back to Dashboard
 </Link>
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
 Partner Finder
 </h1>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 Browse {totalPartners} verified partners across Haiti&apos;s 10 departments
 </p>
 </div>

 {/* Search + Category Filter */}
 <div className="mb-4 flex flex-col gap-3 sm:flex-row">
 <div className="relative flex-1">
 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kenbe-muted)]"/>
 <input
 type="text"
 placeholder="Search by name, location, or type..."
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 className="kenbe-input !pl-10 !py-2.5 text-sm"
 />
 </div>
 <select
 value={categoryFilter}
 onChange={(e) => setCategoryFilter(e.target.value as CareCategory |"all")}
 className="kenbe-input !w-auto !py-2.5 text-sm"
 >
 <option value="all">All Categories</option>
 {CARE_CATEGORIES.map((c) => (
 <option key={c.id} value={c.id}>
 {c.label}
 </option>
 ))}
 </select>
 </div>

 {/* Department Tabs */}
 <div className="mb-3">
 <div className="flex gap-2 overflow-x-auto pb-2">
 <button
 onClick={() => handleDepartmentChange("All")}
 className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
 activeDepartment ==="All"
 ?"bg-kenbe-dark text-white shadow-sm"
 :"bg-[var(--kenbe-surface-elevated)] text-[var(--kenbe-muted)] hover:text-[var(--foreground)]"
 }`}
 >
 All Departments
 </button>
 {HAITI_DEPARTMENTS.map((dept) => (
 <button
 key={dept.name}
 onClick={() => handleDepartmentChange(dept.name)}
 className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
 activeDepartment === dept.name
 ?"bg-kenbe-dark text-white shadow-sm"
 :"bg-[var(--kenbe-surface-elevated)] text-[var(--kenbe-muted)] hover:text-[var(--foreground)]"
 }`}
 >
 {dept.name}
 </button>
 ))}
 <button
 onClick={() => handleDepartmentChange("Nationwide")}
 className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
 activeDepartment ==="Nationwide"
 ?"bg-kenbe-dark text-white shadow-sm"
 :"bg-[var(--kenbe-surface-elevated)] text-[var(--kenbe-muted)] hover:text-[var(--foreground)]"
 }`}
 >
 🌐 Nationwide
 </button>
 </div>
 </div>

 {/* Department Info Card */}
 {selectedDept && (
 <div className="mb-4 kenbe-card p-4 animate-fade-in-up">
 <div className="flex items-start gap-3">
 <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--kenbe-surface-hover)]">
 <Building2 className="h-5 w-5 text-kenbe-dark"/>
 </div>
 <div className="min-w-0 flex-1">
 <div className="flex items-center gap-2 flex-wrap">
 <h3 className="font-bold text-sm">
 {selectedDept.name}
 </h3>
 <span className="text-xs text-[var(--kenbe-muted)]">
 Capital: {selectedDept.capital}
 </span>
 </div>
 <p className="mt-0.5 text-xs text-[var(--kenbe-muted)]">
 {selectedDept.description} — {selectedDept.arrondissements.length} arrondissements, {communes.length} communes
 </p>
 </div>
 </div>

 {/* Commune sub-filters */}
 {communes.length > 0 && (
 <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
 <button
 onClick={() => setActiveCommune(null)}
 className={`whitespace-nowrap rounded-md px-3 py-1 text-[11px] font-medium transition-all ${
 activeCommune === null
 ?"bg-[var(--kenbe-surface-hover)] text-kenbe-nearblack"
 :"bg-[var(--kenbe-surface-elevated)] text-[var(--kenbe-muted)] hover:text-[var(--foreground)]"
 }`}
 >
 All Communes
 </button>
 {communes.map((commune) => (
 <button
 key={commune}
 onClick={() => setActiveCommune(commune)}
 className={`whitespace-nowrap rounded-md px-3 py-1 text-[11px] font-medium transition-all ${
 activeCommune === commune
 ?"bg-[var(--kenbe-surface-hover)] text-kenbe-nearblack"
 :"bg-[var(--kenbe-surface-elevated)] text-[var(--kenbe-muted)] hover:text-[var(--foreground)]"
 }`}
 >
 {commune}
 </button>
 ))}
 </div>
 )}
 </div>
 )}

 {/* Results */}
 {recommendedBundle && (
 <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/20 p-5 animate-fade-in-up">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
 <div className="flex items-start gap-3.5">
 <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm shadow-amber-500/10">
 <Package className="h-5 w-5"/>
 </span>
 <div>
 <div className="flex items-center gap-2 flex-wrap">
 <h3 className="font-bold text-base text-zinc-950">
 {recommendedBundle.title}
 </h3>
 <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
 Recommended Care Package
 </span>
 </div>
 <p className="mt-1 text-sm text-zinc-600">
 {recommendedBundle.shortDescription}
 </p>
 <div className="mt-2.5 flex flex-wrap gap-1">
 {recommendedBundle.contents.slice(0, 5).map((item, idx) => (
 <span
 key={idx}
 className="rounded-md bg-white border border-zinc-100 px-2 py-0.5 text-[10px] text-zinc-700"
 >
 {item}
 </span>
 ))}
 {recommendedBundle.contents.length > 5 && (
 <span className="rounded-md bg-white border border-zinc-100 px-2 py-0.5 text-[10px] text-zinc-500">
 +{recommendedBundle.contents.length - 5} more
 </span>
 )}
 </div>
 </div>
 </div>
 <Link
 href={`/send?category=bundle&bundleId=${recommendedBundle.id}`}
 className="rounded-full bg-amber-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-amber-700 transition-colors shadow-sm text-center shrink-0"
 >
 Send Care Pack
 </Link>
 </div>
 </div>
 )}

 {results.length === 0 ? (
 <div className="kenbe-card p-12 text-center">
 <Search className="mx-auto h-10 w-10 text-[var(--kenbe-muted)] mb-3"/>
 <p className="font-semibold">No partners found</p>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 {activeCommune
 ? `No partners in ${activeCommune} yet. Try"All Communes"or another department.`
 :"Try adjusting your search or department filter."}
 </p>
 </div>
 ) : (
 <div className="space-y-3">
 {results.map((group) => {
 const isChain = group.isChain && group.partners.length > 1;
 const isExpanded = expandedChains.has(group.chainName);
 const displayPartners = isChain && !isExpanded
 ? [group.partners[0]]
 : group.partners;

 return (
 <div key={`${group.chainName}-${group.isChain ? 'chain' : 'partner'}-${group.partners[0].id}`} className="kenbe-card overflow-hidden">
 {/* Chain header (if chain) */}
 {isChain && (
 <button
 onClick={() => toggleChain(group.chainName)}
 className="flex w-full items-center justify-between bg-[var(--kenbe-surface-elevated)] px-5 py-3 text-left"
 >
 <div className="flex items-center gap-2">
 <span className="font-semibold text-sm">
 🏪 {group.chainName}
 </span>
 <span className="rounded-full bg-[var(--kenbe-surface-hover)] px-2 py-0.5 text-[10px] font-bold text-kenbe-dark">
 {group.partners.length} locations
 </span>
 </div>
 {isExpanded ? (
 <ChevronUp className="h-4 w-4 text-[var(--kenbe-muted)]"/>
 ) : (
 <ChevronDown className="h-4 w-4 text-[var(--kenbe-muted)]"/>
 )}
 </button>
 )}

 {/* Partner cards */}
 <div className="divide-y divide-[var(--kenbe-border)]">
 {displayPartners.map((p) => {
 const catBadge = getCategoryBadge(p.category);
 return (
 <div
 key={p.id}
 className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[var(--kenbe-surface-elevated)]"
 >
 {/* Info */}
 <div className="min-w-0 flex-1">
 <div className="flex items-center gap-2 flex-wrap">
 <span className="font-semibold text-sm truncate">
 {p.name}
 </span>
 {p.verified && (
 <CheckCircle2 className="h-3.5 w-3.5 text-kenbe-accent shrink-0"/>
 )}
 </div>
 <div className="mt-1 flex items-center gap-3 text-xs text-[var(--kenbe-muted)]">
 <span className="inline-flex items-center gap-1">
 <MapPin className="h-3 w-3"/>
 {p.location}
 </span>
 <span>•</span>
 <span>{p.department}</span>
 <span className="hidden sm:inline">•</span>
 <span className="hidden sm:inline">{p.typeDesc}</span>
 </div>
 </div>

 {/* Category badge */}
 <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[var(--kenbe-surface-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--kenbe-muted)] ring-1 ring-inset ring-[var(--kenbe-border)]">
 <CategoryIcon category={p.category} className="h-3 w-3"/> {catBadge.label}
 </span>

 {/* Rating & Actions */}
 <div className="flex flex-col items-end gap-2 shrink-0">
 <div className="flex items-center gap-1">
 <Star className="h-3.5 w-3.5 fill-sand-400 text-sand-400"/>
 <span className="text-sm font-semibold">{p.rating}</span>
 </div>
 <Link
 href={`/send?partnerId=${p.id}&category=${p.category}`}
 className="rounded-full bg-kenbe-dark px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-kenbe-dark transition-colors shadow-sm"
 >
 Send
 </Link>
 </div>
 </div>
 );
 })}
 </div>

 {/*"Show all"hint for collapsed chains */}
 {isChain && !isExpanded && group.partners.length > 1 && (
 <button
 onClick={() => toggleChain(group.chainName)}
 className="flex w-full items-center justify-center gap-1 border-t border-[var(--kenbe-border)] py-2 text-xs font-medium text-kenbe-dark hover:bg-[var(--kenbe-surface-elevated)] transition-colors"
 >
 Show {group.partners.length - 1} more location
 {group.partners.length - 1 > 1 ?"s":""}
 <ChevronDown className="h-3 w-3"/>
 </button>
 )}
 </div>
 );
 })}
 </div>
 )}

 {/* Administrative hierarchy summary */}
 <div className="mt-8 rounded-xl border border-dashed border-[var(--kenbe-border)] p-6 text-center">
 <div className="flex items-center justify-center gap-2 mb-2">
 <Info className="h-4 w-4 text-[var(--kenbe-muted)]"/>
 <span className="text-xs font-semibold uppercase tracking-wider text-[var(--kenbe-muted)]">
 Haiti Administrative Structure
 </span>
 </div>
 <div className="flex items-center justify-center gap-3 sm:gap-6 text-sm">
 <div>
 <div className="text-xl font-bold">10</div>
 <div className="text-xs text-[var(--kenbe-muted)]">Départements</div>
 </div>
 <div className="h-8 w-px bg-[var(--kenbe-border)]"/>
 <div>
 <div className="text-xl font-bold">42</div>
 <div className="text-xs text-[var(--kenbe-muted)]">Arrondissements</div>
 </div>
 <div className="h-8 w-px bg-[var(--kenbe-border)]"/>
 <div>
 <div className="text-xl font-bold">146</div>
 <div className="text-xs text-[var(--kenbe-muted)]">Communes</div>
 </div>
 <div className="h-8 w-px bg-[var(--kenbe-border)]"/>
 <div>
 <div className="text-xl font-bold">571</div>
 <div className="text-xs text-[var(--kenbe-muted)]">Sections</div>
 </div>
 </div>
 </div>
 </div>
 );
}
