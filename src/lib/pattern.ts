import { TOTAL_STEPS, TRACK_CONFIGS, MIN_BPM, MAX_BPM, DEFAULT_BPM } from "@/lib/constants";
import { clamp } from "@/lib/utils";
import type { PatternSnapshot, Track } from "@/store/types";

export function createInitialTracks(): Track[] {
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

export function createInitialSnapshot(): PatternSnapshot {
  return { bpm: DEFAULT_BPM, swing: 0, tracks: createInitialTracks() };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

/**
 * Приводит произвольный JSON (из localStorage или из jsonb в базе) к валидному
 * паттерну. Набор дорожек всегда пересобирается из TRACK_CONFIGS, поэтому
 * повреждённые или устаревшие данные не могут сломать аудио-движок.
 */
export function sanitizeSnapshot(input: unknown): PatternSnapshot {
  const raw = asRecord(input);
  if (!raw) return createInitialSnapshot();

  const rawTracks = Array.isArray(raw.tracks) ? raw.tracks : [];
  const byId = new Map<string, Record<string, unknown>>();
  for (const item of rawTracks) {
    const track = asRecord(item);
    const id = track?.id;
    if (typeof id === "string") byId.set(id, track!);
  }

  const tracks: Track[] = TRACK_CONFIGS.map((config) => {
    const stored = byId.get(config.id);
    const steps = new Array(TOTAL_STEPS).fill(false) as boolean[];

    if (stored && Array.isArray(stored.steps)) {
      for (let i = 0; i < TOTAL_STEPS; i += 1) {
        steps[i] = stored.steps[i] === true;
      }
    }

    return {
      id: config.id,
      name: config.name,
      color: config.color,
      steps,
      volume:
        typeof stored?.volume === "number" && Number.isFinite(stored.volume)
          ? clamp(stored.volume, 0, 1)
          : 0.8,
      mute: stored?.mute === true,
      solo: stored?.solo === true,
    };
  });

  const bpm =
    typeof raw.bpm === "number" && Number.isFinite(raw.bpm)
      ? Math.round(clamp(raw.bpm, MIN_BPM, MAX_BPM))
      : DEFAULT_BPM;

  const swing =
    typeof raw.swing === "number" && Number.isFinite(raw.swing)
      ? clamp(raw.swing, 0, 100)
      : 0;

  return { bpm, swing, tracks };
}

export function isEmptyPattern(snapshot: PatternSnapshot): boolean {
  return snapshot.tracks.every((track) => track.steps.every((step) => !step));
}

export function sanitizeProjectName(name: string): string {
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (!trimmed) return "Untitled";
  return trimmed.slice(0, 80);
}
