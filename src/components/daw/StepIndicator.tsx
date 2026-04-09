"use client";

import { memo } from "react";
import { useSequencerStore } from "@/store/sequencerStore";
import { TOTAL_STEPS } from "@/lib/constants";

export const StepIndicator = memo(function StepIndicator() {
  const currentStep = useSequencerStore((s) => s.currentStep);

  return (
    <div className="flex gap-1 ml-[180px] pl-3 mb-2">
      {Array.from({ length: TOTAL_STEPS }, (_, i) => {
        const isGroupStart = i % 4 === 0;
        return (
          <div
            key={i}
            className={`
              w-10 min-w-[40px] flex items-center justify-center
              ${isGroupStart ? "ml-1.5" : ""}
            `}
          >
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] text-zinc-600 font-mono">
                {i + 1}
              </span>
              <div
                className={`w-2 h-2 rounded-full transition-all duration-75 ${
                  currentStep === i
                    ? "bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.6)]"
                    : "bg-zinc-800"
                }`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
});
