import {
  GraduationCap,
  HeartPulse,
  ShoppingCart,
  Smartphone,
  Package,
  Gift,
  HelpCircle,
  LucideIcon
} from "lucide-react";
import type { CareCategory } from "@/lib/constants";

export const CATEGORY_ICONS: Record<CareCategory, LucideIcon> = {
  school: GraduationCap,
  medical: HeartPulse,
  grocery: ShoppingCart,
  topup: Smartphone,
  bundle: Package,
  gift: Gift,
};

interface CategoryIconProps {
  category: CareCategory | string;
  className?: string;
}

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const Icon = CATEGORY_ICONS[category as CareCategory] || HelpCircle;
  return <Icon className={className} />;
}
