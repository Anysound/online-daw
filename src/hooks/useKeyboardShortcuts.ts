"use client";

import { useEffect } from "react";
import { useSequencerStore } from "@/store/sequencerStore";

export function useKeyboardShortcuts() {
  const play = useSequencerStore((s) => s.play);
  const stop = useSequencerStore((s) => s.stop);
  const transportState = useSequencerStore((s) => s.transportState);
  const clearPattern = useSequencerStore((s) => s.clearPattern);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.code) {
        case "Space":
          e.preventDefault();
          if (transportState === "playing") {
            stop();
          } else {
            play();
          }
          break;
        case "Delete":
        case "Backspace":
          if (e.shiftKey) {
            e.preventDefault();
            clearPattern();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [play, stop, transportState, clearPattern]);
}
