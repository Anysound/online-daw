import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { TOTAL_STEPS, MIN_BPM, MAX_BPM, DEFAULT_BPM } from "@/lib/constants";
import { clamp } from "@/lib/utils";
import {
  createInitialTracks,
  sanitizeProjectName,
  sanitizeSnapshot,
} from "@/lib/pattern";
import type { PatternSnapshot, SequencerStore } from "./types";

/**
 * Ключ в localStorage. Черновик живёт здесь и у гостя, и у залогиненного:
 * так работа не теряется при закрытии вкладки до нажатия "Сохранить",
 * а после регистрации гостевой бит оказывается на месте и его можно
 * записать в аккаунт одной кнопкой.
 */
const STORAGE_KEY = "online-daw:draft";

export const useSequencerStore = create<SequencerStore>()(
  persist(
    (set) => ({
      tracks: createInitialTracks(),
      transportState: "stopped",
      bpm: DEFAULT_BPM,
      currentStep: -1,
      swing: 0,

      projectId: null,
      projectName: "Untitled",
      dirty: false,

      toggleStep: (trackId, stepIndex) =>
        set((state) => ({
          dirty: true,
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

      setBpm: (bpm) => set({ bpm: clamp(bpm, MIN_BPM, MAX_BPM), dirty: true }),

      setVolume: (trackId, volume) =>
        set((state) => ({
          dirty: true,
          tracks: state.tracks.map((track) =>
            track.id === trackId ? { ...track, volume: clamp(volume, 0, 1) } : track
          ),
        })),

      toggleMute: (trackId) =>
        set((state) => ({
          dirty: true,
          tracks: state.tracks.map((track) =>
            track.id === trackId ? { ...track, mute: !track.mute } : track
          ),
        })),

      toggleSolo: (trackId) =>
        set((state) => ({
          dirty: true,
          tracks: state.tracks.map((track) =>
            track.id === trackId ? { ...track, solo: !track.solo } : track
          ),
        })),

      play: () => set({ transportState: "playing" }),

      stop: () => set({ transportState: "stopped", currentStep: -1 }),

      setCurrentStep: (step) => set({ currentStep: step }),

      clearPattern: () =>
        set((state) => ({
          dirty: true,
          tracks: state.tracks.map((track) => ({
            ...track,
            steps: new Array(TOTAL_STEPS).fill(false),
          })),
        })),

      randomizePattern: () =>
        set((state) => ({
          dirty: true,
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

      setSwing: (swing) => set({ swing: clamp(swing, 0, 100), dirty: true }),

      setProjectName: (name) => set({ projectName: name, dirty: true }),

      loadSnapshot: (snapshot, meta) =>
        set({
          tracks: snapshot.tracks,
          bpm: snapshot.bpm,
          swing: snapshot.swing,
          currentStep: -1,
          projectId: meta?.id ?? null,
          projectName: meta ? sanitizeProjectName(meta.name) : "Untitled",
          dirty: false,
        }),

      markSaved: ({ id, name }) =>
        set({ projectId: id, projectName: name, dirty: false }),

      newProject: () =>
        set({
          tracks: createInitialTracks(),
          bpm: DEFAULT_BPM,
          swing: 0,
          currentStep: -1,
          projectId: null,
          projectName: "Untitled",
          dirty: false,
        }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Транспорт и позицию плейхеда не сохраняем: они не часть проекта.
      partialize: (state) => ({
        tracks: state.tracks,
        bpm: state.bpm,
        swing: state.swing,
        projectId: state.projectId,
        projectName: state.projectName,
        dirty: state.dirty,
      }),
      // Читаем localStorage вручную после монтирования, иначе серверный HTML
      // и первый клиентский рендер расходятся (hydration mismatch).
      skipHydration: true,
      merge: (persisted, current) => {
        const snapshot = sanitizeSnapshot(persisted);
        const raw = (persisted ?? {}) as Record<string, unknown>;
        return {
          ...current,
          ...snapshot,
          projectId: typeof raw.projectId === "string" ? raw.projectId : null,
          projectName:
            typeof raw.projectName === "string"
              ? sanitizeProjectName(raw.projectName)
              : "Untitled",
          dirty: raw.dirty === true,
        };
      },
    }
  )
);

/** Текущий паттерн для отправки на сервер. */
export function getPatternSnapshot(): PatternSnapshot {
  const { bpm, swing, tracks } = useSequencerStore.getState();
  return { bpm, swing, tracks };
}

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
