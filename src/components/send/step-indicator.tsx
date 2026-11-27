"use client";

import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: number;
  steps: string[];
}

export default function StepIndicator({ currentStep, steps }: StepIndicatorProps) {
  return (
    <nav aria-label="Progress" className="w-full px-2">
      <ol className="flex items-center justify-between">
        {steps.map((label, index) => {
          const stepNum = index + 1;
          const isCompleted = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;
          const isFuture = stepNum > currentStep;

          return (
            <li
              key={label}
              className={cn(
                "flex items-center",
                index < steps.length - 1 && "flex-1"
              )}
            >
              {/* Step circle + label */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative">
                  {/* Pulsing ring for current step */}
                  {isCurrent && (
                    <span className="absolute inset-0 rounded-full bg-kenbe-dark/20 animate-ping" />
                  )}

                  <div
                    className={cn(
                      "relative z-10 flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300",
                      isCompleted &&
                        "bg-kenbe-dark text-kenbe-accent shadow-md shadow-kenbe-dark/25",
                      isCurrent &&
                        "bg-kenbe-dark text-kenbe-accent ring-4 ring-kenbe-dark/20 shadow-md shadow-kenbe-dark/25",
                      isFuture &&
                        "bg-[var(--kenbe-surface-hover)] text-kenbe-charcoal"
                    )}
                  >
                    {isCompleted ? (
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={3}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4.5 12.75l6 6 9-13.5"
                        />
                      </svg>
                    ) : (
                      stepNum
                    )}
                  </div>
                </div>

                {/* Step label */}
                <span
                  className={cn(
                    "text-xs font-medium whitespace-nowrap transition-colors duration-300",
                    isCompleted && "text-kenbe-dark",
                    isCurrent && "text-kenbe-dark",
                    isFuture && "text-kenbe-charcoal"
                  )}
                >
                  {label}
                </span>
              </div>

              {/* Connecting line */}
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "mx-3 mt-[-1.25rem] h-0.5 flex-1 rounded-full transition-colors duration-500",
                    isCompleted
                      ? "bg-kenbe-dark"
                      : "bg-[var(--kenbe-border)]"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
