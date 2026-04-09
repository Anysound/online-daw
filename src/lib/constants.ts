export const TOTAL_STEPS = 16;
export const DEFAULT_BPM = 120;
export const MIN_BPM = 60;
export const MAX_BPM = 200;

export interface TrackConfig {
  id: string;
  name: string;
  color: string;
  synthType: "kick" | "snare" | "hihat" | "clap" | "openhat" | "tom" | "rim" | "perc";
}

export const TRACK_CONFIGS: TrackConfig[] = [
  { id: "kick", name: "Kick", color: "#ef4444", synthType: "kick" },
  { id: "snare", name: "Snare", color: "#f97316", synthType: "snare" },
  { id: "hihat", name: "Hi-Hat", color: "#eab308", synthType: "hihat" },
  { id: "clap", name: "Clap", color: "#22c55e", synthType: "clap" },
  { id: "openhat", name: "Open Hat", color: "#06b6d4", synthType: "openhat" },
  { id: "tom", name: "Tom", color: "#3b82f6", synthType: "tom" },
  { id: "rim", name: "Rim", color: "#8b5cf6", synthType: "rim" },
  { id: "perc", name: "Perc", color: "#ec4899", synthType: "perc" },
];
