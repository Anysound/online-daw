export interface Track {
  id: string;
  name: string;
  color: string;
  steps: boolean[];
  volume: number;
  mute: boolean;
  solo: boolean;
}

export type TransportState = "stopped" | "playing";

/** Музыкальная часть состояния - ровно то, что сохраняется в проект. */
export interface PatternSnapshot {
  bpm: number;
  swing: number;
  tracks: Track[];
}

/** Строка из таблицы projects в том виде, в каком её видит клиент. */
export interface ProjectSummary {
  id: string;
  name: string;
  updatedAt: string;
}

export interface SequencerState {
  tracks: Track[];
  transportState: TransportState;
  bpm: number;
  currentStep: number;
  swing: number;

  /** id проекта в базе, null - паттерн ещё нигде не сохранён. */
  projectId: string | null;
  projectName: string;
  /** Есть ли несохранённые изменения. */
  dirty: boolean;
}

export interface SequencerActions {
  toggleStep: (trackId: string, stepIndex: number) => void;
  setBpm: (bpm: number) => void;
  setVolume: (trackId: string, volume: number) => void;
  toggleMute: (trackId: string) => void;
  toggleSolo: (trackId: string) => void;
  play: () => void;
  stop: () => void;
  setCurrentStep: (step: number) => void;
  clearPattern: () => void;
  randomizePattern: () => void;
  setSwing: (swing: number) => void;

  setProjectName: (name: string) => void;
  /** Загрузить паттерн из базы или из localStorage. */
  loadSnapshot: (
    snapshot: PatternSnapshot,
    meta?: { id: string | null; name: string }
  ) => void;
  /** Отметить, что текущее состояние записано в базу. */
  markSaved: (meta: { id: string; name: string }) => void;
  /** Начать новый пустой проект. */
  newProject: () => void;
}

export type SequencerStore = SequencerState & SequencerActions;
