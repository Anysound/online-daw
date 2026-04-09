"use client";

import { useSequencerStore } from "@/store/sequencerStore";
import { memo } from "react";

interface TrackControlsProps {
  trackId: string;
  name: string;
  color: string;
}

export const TrackControls = memo(function TrackControls({
  trackId,
  name,
  color,
}: TrackControlsProps) {
  const volume = useSequencerStore(
    (s) => s.tracks.find((t) => t.id === trackId)?.volume ?? 0.8
  );
  const mute = useSequencerStore(
    (s) => s.tracks.find((t) => t.id === trackId)?.mute ?? false
  );
  const solo = useSequencerStore(
    (s) => s.tracks.find((t) => t.id === trackId)?.solo ?? false
  );
  const toggleMute = useSequencerStore((s) => s.toggleMute);
  const toggleSolo = useSequencerStore((s) => s.toggleSolo);
  const setVolume = useSequencerStore((s) => s.setVolume);

  return (
    <div className="flex items-center gap-2 min-w-[180px] pr-3">
      {/* Track name */}
      <div
        className="w-2 h-8 rounded-full shrink-0"
        style={{ backgroundColor: color }}
      />
      <span className="text-sm font-medium text-zinc-300 w-16 truncate">
        {name}
      </span>

      {/* Mute/Solo */}
      <button
        onClick={() => toggleMute(trackId)}
        className={`text-xs font-bold w-6 h-6 rounded transition-colors ${
          mute
            ? "bg-red-500/80 text-white"
            : "bg-zinc-700 text-zinc-400 hover:bg-zinc-600"
        }`}
      >
        M
      </button>
      <button
        onClick={() => toggleSolo(trackId)}
        className={`text-xs font-bold w-6 h-6 rounded transition-colors ${
          solo
            ? "bg-yellow-500/80 text-black"
            : "bg-zinc-700 text-zinc-400 hover:bg-zinc-600"
        }`}
      >
        S
      </button>

      {/* Volume slider */}
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => setVolume(trackId, parseFloat(e.target.value))}
        className="w-16 h-1 accent-zinc-400 cursor-pointer"
      />
    </div>
  );
});
