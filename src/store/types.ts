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

export interface SequencerState {
  tracks: Track[];
  transportState: TransportState;
  bpm: number;
  currentStep: number;
  swing: number;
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
}

export type SequencerStore = SequencerState & SequencerActions;
