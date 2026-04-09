"use client";

import { memo } from "react";

interface StepButtonProps {
  active: boolean;
  isCurrentStep: boolean;
  trackColor: string;
  stepIndex: number;
  onClick: () => void;
}

export const StepButton = memo(function StepButton({
  active,
  isCurrentStep,
  trackColor,
  stepIndex,
  onClick,
}: StepButtonProps) {
  const isGroupStart = stepIndex % 4 === 0;

  return (
    <button
      onClick={onClick}
      className={`
        w-10 h-10 min-w-[40px] min-h-[40px] rounded-md transition-all duration-75 border cursor-pointer
        ${isGroupStart ? "ml-1.5" : ""}
        ${
          active
            ? "border-white/20 shadow-lg scale-105"
            : "border-white/10 hover:border-white/20 bg-zinc-700/50 hover:bg-zinc-600/60"
        }
        ${isCurrentStep && !active ? "bg-zinc-600/70 border-white/20" : ""}
        ${isCurrentStep ? "ring-1 ring-white/30" : ""}
      `}
      style={{
        backgroundColor: active ? trackColor : undefined,
        boxShadow: active && isCurrentStep ? `0 0 12px ${trackColor}80` : undefined,
      }}
    />
  );
});
