"use client";

import { CARE_CATEGORIES, type CareCategory } from "@/lib/constants";
import { CategoryIcon } from "@/components/ui/category-icon";

interface StepCategoryProps {
  onSelect: (category: CareCategory) => void;
}

export default function StepCategory({ onSelect }: StepCategoryProps) {
  return (
    <div className="animate-fade-in-up">
      {/* Heading */}
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          What do you need to send?
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Choose a category that best fits your transfer
        </p>
      </div>

      {/* Category grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARE_CATEGORIES.map((cat, index) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className="kenbe-card group cursor-pointer p-5 text-left opacity-0 animate-fade-in-up"
            style={{
              animationDelay: `${index * 80}ms`,
              animationFillMode: "forwards",
              borderLeftWidth: "4px",
              borderLeftColor: cat.color,
            }}
          >
            <div className="flex items-start gap-4">
              {/* Icon */}
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl transition-transform duration-200 group-hover:scale-110"
                style={{ background: `color-mix(in srgb, ${cat.color} 12%, transparent)` }}
              >
                <CategoryIcon category={cat.id} />
              </span>

              {/* Text */}
              <div className="min-w-0">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
                  {cat.label}
                </h3>
                <p className="mt-1 text-sm leading-snug text-zinc-500 dark:text-zinc-400">
                  {cat.description}
                </p>
              </div>
            </div>

            {/* Arrow indicator */}
            <div className="mt-3 flex justify-end">
              <svg
                className="h-5 w-5 text-zinc-300 transition-all duration-200 group-hover:translate-x-1 group-hover:text-zinc-500 dark:text-zinc-600 dark:group-hover:text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
