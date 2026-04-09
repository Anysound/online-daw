"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useSequencerStore } from "@/store/sequencerStore";
import { getWaveformData } from "@/audio/analyzer";

export function useWaveform(canvasRef: RefObject<HTMLCanvasElement | null>) {
  const animationRef = useRef<number>(0);
  const transportState = useSequencerStore((s) => s.transportState);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      const width = rect.width;
      const height = rect.height;

      // Background
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = "#1a1a2e";
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 4; i++) {
        const y = (height / 4) * (i + 0.5);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Center line
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      if (transportState === "playing") {
        const data = getWaveformData();
        const sliceWidth = width / data.length;

        // Glow effect
        ctx.shadowColor = "#06b6d4";
        ctx.shadowBlur = 8;

        // Waveform
        ctx.strokeStyle = "#06b6d4";
        ctx.lineWidth = 2;
        ctx.beginPath();

        let x = 0;
        for (let i = 0; i < data.length; i++) {
          const v = data[i];
          const y = (v + 1) / 2 * height;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [canvasRef, transportState]);
}
