import { create } from "zustand";
import { TOTAL_STEPS, TRACK_CONFIGS, MIN_BPM, MAX_BPM, DEFAULT_BPM } from "@/lib/constants";
import { clamp } from "@/lib/utils";
import type { SequencerStore, Track } from "./types";

function createInitialTracks(): Track[] {
  return TRACK_CONFIGS.map((config) => ({
    id: config.id,
    name: config.name,
    color: config.color,
    steps: new Array(TOTAL_STEPS).fill(false),
    volume: 0.8,
    mute: false,
    solo: false,
  }));
}

export const useSequencerStore = create<SequencerStore>((set, get) => ({
  tracks: createInitialTracks(),
  transportState: "stopped",
  bpm: DEFAULT_BPM,
  currentStep: -1,
  swing: 0,

  toggleStep: (trackId, stepIndex) =>
    set((state) => ({
      tracks: state.tracks.map((track) =>
        track.id === trackId
          ? {
              ...track,
              steps: track.steps.map((step, i) =>
                i === stepIndex ? !step : step
              ),
            }
          : track
      ),
    })),

  setBpm: (bpm) => set({ bpm: clamp(bpm, MIN_BPM, MAX_BPM) }),

  setVolume: (trackId, volume) =>
    set((state) => ({
      tracks: state.tracks.map((track) =>
        track.id === trackId
          ? { ...track, volume: clamp(volume, 0, 1) }
          : track
      ),
    })),

  toggleMute: (trackId) =>
    set((state) => ({
      tracks: state.tracks.map((track) =>
        track.id === trackId ? { ...track, mute: !track.mute } : track
      ),
    })),

  toggleSolo: (trackId) =>
    set((state) => ({
      tracks: state.tracks.map((track) =>
        track.id === trackId ? { ...track, solo: !track.solo } : track
      ),
    })),

  play: () => set({ transportState: "playing" }),

  stop: () => set({ transportState: "stopped", currentStep: -1 }),

  setCurrentStep: (step) => set({ currentStep: step }),

  clearPattern: () =>
    set((state) => ({
      tracks: state.tracks.map((track) => ({
        ...track,
        steps: new Array(TOTAL_STEPS).fill(false),
      })),
    })),

  randomizePattern: () =>
    set((state) => ({
      tracks: state.tracks.map((track) => {
        const density = getDensity(track.id);
        return {
          ...track,
          steps: new Array(TOTAL_STEPS)
            .fill(false)
            .map(() => Math.random() < density),
        };
      }),
    })),

  setSwing: (swing) => set({ swing: clamp(swing, 0, 100) }),
}));

function getDensity(trackId: string): number {
  const densities: Record<string, number> = {
    kick: 0.25,
    snare: 0.2,
    hihat: 0.5,
    clap: 0.1,
    openhat: 0.15,
    tom: 0.15,
    rim: 0.1,
    perc: 0.2,
  };
  return densities[trackId] ?? 0.2;
}
