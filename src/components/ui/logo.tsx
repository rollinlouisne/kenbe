"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  textClassName?: string;
  iconSize?: number;
}

export function Logo({ className, textClassName, iconSize = 18 }: LogoProps) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 shrink-0 group", className)}>
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black group-hover:scale-105 transition-transform duration-200">
        <Heart className="fill-current" style={{ width: iconSize, height: iconSize }} />
      </div>
      <span className={cn("font-medium text-lg text-white tracking-tight transition-colors duration-200", textClassName)}>
        Kenbe
      </span>
    </Link>
  );
}
