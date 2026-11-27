"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Send,
  Clock,
  FileText,
  Search,
  Building,
  Upload,
  MapPin,
  MessageSquare,
  Receipt,
  QrCode,
  ShieldCheck,
  LayoutDashboard,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

type NavSection = {
 label: string;
 icon: React.ComponentType<{ className?: string }>;
 basePath: string;
 links: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
};

const NAV_SECTIONS: NavSection[] = [
 {
 label:"Sender",
 icon: Send,
 basePath:"/dashboard",
 links: [
 { href:"/dashboard", label:"Dashboard", icon: LayoutDashboard },
 { href:"/dashboard#categories", label:"Send Care", icon: Send },
 { href:"/dashboard/tracker", label:"Tracker", icon: Clock },
 { href:"/dashboard/history", label:"History", icon: FileText },
 { href:"/dashboard/partners", label:"Find Partner", icon: Search },
 ],
 },
 {
 label:"Partner",
 icon: Building,
 basePath:"/partner",
 links: [
 { href:"/partner/dashboard", label:"Dashboard", icon: LayoutDashboard },
 { href:"/partner/verify", label:"Verify", icon: Upload },
 ],
 },
 {
 label:"Receiver",
 icon: MapPin,
 basePath:"/receiver",
 links: [
 { href:"/receiver/dashboard", label:"Dashboard", icon: LayoutDashboard },
 { href:"/receiver/notifications", label:"Messages", icon: MessageSquare },
 { href:"/receiver/receipts", label:"Receipts", icon: Receipt },
 { href:"/receiver/qr", label:"Scan QR", icon: QrCode },
 ],
 },
];

export default function DashboardLayout({
 children,
}: {
 children: React.ReactNode;
}) {
 const pathname = usePathname();

 // Determine active section
 const activeSection = NAV_SECTIONS.find(
 (s) =>
 pathname.startsWith(s.basePath) ||
 s.links.some((l) => pathname === l.href)
 );

 return (
    <div className="min-h-screen bg-black text-[#C9C9CD] flex flex-col transition-colors duration-200">
      {/* Top nav bar */}
      <nav className="sticky top-0 z-50 border-b border-[#1F1F1F] bg-black/95 backdrop-blur-md transition-colors duration-200">
        <div className="flex items-center gap-3 px-4 sm:px-6 py-2.5 overflow-x-auto">
          {/* Logo */}
          <Logo />

          <div className="h-5 w-px bg-[var(--kenbe-border-nav)] mx-1" />

          {/* Section Tabs */}
          {NAV_SECTIONS.map((section) => {
            const isActive =
              pathname.startsWith(section.basePath) ||
              section.links.some((l) => pathname === l.href);
            return (
              <Link
                key={section.label}
                href={section.links[0].href}
                className={`flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm font-semibold transition-all shrink-0 ${
                  isActive
                    ? "bg-kenbe-dark text-kenbe-accent dark:bg-kenbe-accent dark:text-kenbe-dark-brand"
                    : "text-kenbe-charcoal hover:text-kenbe-dark hover:bg-[var(--kenbe-surface-hover)] dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800"
                }`}
              >
                <section.icon className="h-4 w-4" />
                {section.label}
              </Link>
            );
          })}

          <Link
            href="/admin/transactions"
            className={`flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm font-semibold transition-all shrink-0 ${
              pathname.startsWith("/admin")
                ? "bg-kenbe-error text-white"
                : "text-kenbe-charcoal hover:text-kenbe-error dark:text-zinc-400"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden sm:inline">Admin</span>
          </Link>

          <div className="flex-1" />

          {/* Theme Toggle option */}
          <ThemeToggle className="mr-1 shrink-0" />

          <Link
            href="/dashboard#categories"
            className="kenbe-btn-primary-sm shrink-0 whitespace-nowrap"
          >
            Send Care
          </Link>
        </div>

        {/* Sub-navigation for active section */}
        {activeSection && (
          <div className="flex items-center gap-1 px-4 sm:px-6 py-1.5 overflow-x-auto border-t border-[#1F1F1F] bg-[#191C1F]">
            {activeSection.links.map((link) => {
              const isLinkActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 rounded-card px-3 py-1.5 text-xs font-semibold transition-all shrink-0 ${
                    isLinkActive
                      ? "bg-[#2B2E31] text-white border-b-[2px] border-white"
                      : "text-[#C9C9CD] hover:text-white hover:bg-[#2B2E31]"
                  }`}
                >
                  <link.icon className="h-3.5 w-3.5" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      <main className="flex-1">{children}</main>
    </div>
  );
}
