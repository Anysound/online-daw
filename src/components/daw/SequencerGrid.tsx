"use client";

import { TRACK_CONFIGS } from "@/lib/constants";
import { StepIndicator } from "./StepIndicator";
import { TrackRow } from "./TrackRow";

export function SequencerGrid() {
  return (
    <div className="bg-zinc-900/80 rounded-xl border border-zinc-800 p-4 backdrop-blur-sm overflow-x-auto">
      <div className="min-w-fit">
        <StepIndicator />
        <div className="flex flex-col gap-[6px]">
          {TRACK_CONFIGS.map((_, index) => (
            <TrackRow key={index} trackIndex={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
