"use client";

import { Transport } from "@/components/daw/Transport";
import { WaveformVisualizer } from "@/components/daw/WaveformVisualizer";
import { SequencerGrid } from "@/components/daw/SequencerGrid";
import { useAudioEngine } from "@/hooks/useAudioEngine";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useDraftHydration } from "@/hooks/useDraftHydration";
import { UserMenu } from "@/components/auth/UserMenu";
import { ProjectBar } from "@/components/projects/ProjectBar";

export default function Home() {
  useAudioEngine();
  useKeyboardShortcuts();
  const hydrated = useDraftHydration();

  return (
    <main className="min-h-screen bg-zinc-950 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="white"
              >
                <rect x="1" y="6" width="3" height="8" rx="0.5" />
                <rect x="5" y="3" width="3" height="11" rx="0.5" />
                <rect x="9" y="5" width="3" height="9" rx="0.5" />
                <rect x="13" y="1" width="3" height="13" rx="0.5" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-100 tracking-tight">
                Online DAW
              </h1>
              <p className="text-xs text-zinc-600">
                Beat Maker &bull; Press Space to play
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 text-xs text-zinc-600">
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 font-mono">
                Space
              </kbd>
              <span>Play/Stop</span>
              <span className="text-zinc-800 mx-1">|</span>
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 font-mono">
                Shift+Del
              </kbd>
              <span>Clear</span>
            </div>

            <UserMenu />
          </div>
        </div>

        {/* Project: имя, сохранение, список проектов.
            Ждём подъёма черновика из localStorage, чтобы не мигало
            названием "Untitled" поверх реального проекта. */}
        {hydrated ? <ProjectBar /> : <div className="h-[58px]" />}

        {/* Transport Controls */}
        <Transport />

        {/* Waveform */}
        <WaveformVisualizer />

        {/* Sequencer Grid */}
        <SequencerGrid />

        {/* Footer */}
        <div className="text-center text-xs text-zinc-700 pt-2">
          Built with React, TypeScript, Tone.js, and Zustand
        </div>
      </div>
    </main>
  );
}
