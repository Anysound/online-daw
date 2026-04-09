"use client";

import { memo, useCallback } from "react";
import { useSequencerStore } from "@/store/sequencerStore";
import { StepButton } from "./StepButton";
import { TrackControls } from "./TrackControls";

interface TrackRowProps {
  trackIndex: number;
}

export const TrackRow = memo(function TrackRow({ trackIndex }: TrackRowProps) {
  const track = useSequencerStore((s) => s.tracks[trackIndex]);
  const currentStep = useSequencerStore((s) => s.currentStep);
  const toggleStep = useSequencerStore((s) => s.toggleStep);

  const handleToggle = useCallback(
    (stepIndex: number) => {
      toggleStep(track.id, stepIndex);
    },
    [toggleStep, track.id]
  );

  if (!track) return null;

  return (
    <div className="flex items-center gap-0">
      <TrackControls
        trackId={track.id}
        name={track.name}
        color={track.color}
      />
      <div className="flex gap-1">
        {track.steps.map((active, stepIndex) => (
          <StepButton
            key={stepIndex}
            active={active}
            isCurrentStep={currentStep === stepIndex}
            trackColor={track.color}
            stepIndex={stepIndex}
            onClick={() => handleToggle(stepIndex)}
          />
        ))}
      </div>
    </div>
  );
});
