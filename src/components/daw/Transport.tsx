"use client";

import { useSequencerStore } from "@/store/sequencerStore";
import { MIN_BPM, MAX_BPM } from "@/lib/constants";

export function Transport() {
  const transportState = useSequencerStore((s) => s.transportState);
  const bpm = useSequencerStore((s) => s.bpm);
  const play = useSequencerStore((s) => s.play);
  const stop = useSequencerStore((s) => s.stop);
  const setBpm = useSequencerStore((s) => s.setBpm);
  const clearPattern = useSequencerStore((s) => s.clearPattern);
  const randomizePattern = useSequencerStore((s) => s.randomizePattern);

  const isPlaying = transportState === "playing";

  return (
    <div className="flex items-center justify-between flex-wrap gap-4 bg-zinc-900/80 rounded-xl border border-zinc-800 p-4 backdrop-blur-sm">
      {/* Left: Play/Stop */}
      <div className="flex items-center gap-3">
        <button
          onClick={isPlaying ? stop : play}
          className={`
            w-12 h-12 rounded-lg flex items-center justify-center text-xl
            transition-all font-bold
            ${
              isPlaying
                ? "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/25"
                : "bg-cyan-500 hover:bg-cyan-400 text-black shadow-lg shadow-cyan-500/25"
            }
          `}
          title={isPlaying ? "Stop (Space)" : "Play (Space)"}
        >
          {isPlaying ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
              <rect x="2" y="2" width="14" height="14" rx="2" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <polygon points="4,2 18,10 4,18" />
            </svg>
          )}
        </button>

        {/* Status */}
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isPlaying ? "bg-green-400 animate-pulse" : "bg-zinc-600"
            }`}
          />
          <span className="text-xs text-zinc-500 font-mono uppercase">
            {isPlaying ? "Playing" : "Stopped"}
          </span>
        </div>
      </div>

      {/* Center: BPM */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setBpm(bpm - 1)}
          className="w-8 h-8 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center text-lg font-bold transition-colors"
        >
          -
        </button>
        <div className="flex flex-col items-center">
          <input
            type="number"
            value={bpm}
            min={MIN_BPM}
            max={MAX_BPM}
            onChange={(e) => setBpm(parseInt(e.target.value) || MIN_BPM)}
            className="w-16 bg-black/50 border border-zinc-700 rounded-md text-center text-xl font-mono text-cyan-400 focus:outline-none focus:border-cyan-500 py-1"
          />
          <span className="text-[10px] text-zinc-600 uppercase tracking-wider mt-1">
            BPM
          </span>
        </div>
        <button
          onClick={() => setBpm(bpm + 1)}
          className="w-8 h-8 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center text-lg font-bold transition-colors"
        >
          +
        </button>

        {/* BPM slider */}
        <input
          type="range"
          min={MIN_BPM}
          max={MAX_BPM}
          value={bpm}
          onChange={(e) => setBpm(parseInt(e.target.value))}
          className="w-32 h-1 accent-cyan-500 cursor-pointer hidden sm:block"
        />
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={randomizePattern}
          className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm transition-colors border border-zinc-700"
        >
          Randomize
        </button>
        <button
          onClick={clearPattern}
          className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-red-900/50 text-zinc-300 hover:text-red-300 text-sm transition-colors border border-zinc-700 hover:border-red-800"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
