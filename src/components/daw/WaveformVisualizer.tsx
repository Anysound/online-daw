"use client";

import { useRef } from "react";
import { useWaveform } from "@/hooks/useWaveform";

export function WaveformVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useWaveform(canvasRef);

  return (
    <div className="bg-zinc-900/80 rounded-xl border border-zinc-800 overflow-hidden backdrop-blur-sm">
      <canvas
        ref={canvasRef}
        className="w-full h-[80px] block"
      />
    </div>
  );
}
