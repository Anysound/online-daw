"use client";

import { useEffect, useRef } from "react";
import { useSequencerStore } from "@/store/sequencerStore";
import { initAudio, startTransport, stopTransport, updateBpm } from "@/audio/engine";
import { initAnalyzer } from "@/audio/analyzer";

export function useAudioEngine() {
  const transportState = useSequencerStore((s) => s.transportState);
  const bpm = useSequencerStore((s) => s.bpm);
  const prevTransportState = useRef(transportState);
  const audioReady = useRef(false);

  useEffect(() => {
    initAnalyzer();
  }, []);

  useEffect(() => {
    if (transportState === "playing" && prevTransportState.current === "stopped") {
      (async () => {
        if (!audioReady.current) {
          await initAudio();
          audioReady.current = true;
        }
        startTransport();
      })();
    } else if (transportState === "stopped" && prevTransportState.current === "playing") {
      stopTransport();
    }
    prevTransportState.current = transportState;
  }, [transportState]);

  useEffect(() => {
    if (transportState === "playing") {
      updateBpm(bpm);
    }
  }, [bpm, transportState]);
}
