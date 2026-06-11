"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

const GRID_STEP = 36;
const VIEW_W = 400;
const VIEW_H = 300;

interface Pulse {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  duration: number;
  delay: number;
}

function buildPulses(count: number): Pulse[] {
  const horizontalRows = Math.floor(VIEW_H / GRID_STEP);
  const verticalCols = Math.floor(VIEW_W / GRID_STEP);
  const pulses: Pulse[] = [];

  for (let i = 0; i < count; i++) {
    const horizontal = i % 2 === 0;
    if (horizontal) {
      const row = 1 + (i % Math.max(horizontalRows - 2, 1));
      const y = row * GRID_STEP;
      const startCol = i % 3;
      const span = 2 + (i % 4);
      pulses.push({
        id: `h-${i}`,
        x1: startCol * GRID_STEP,
        y1: y,
        x2: Math.min((startCol + span) * GRID_STEP, VIEW_W),
        y2: y,
        duration: 1.4 + (i % 5) * 0.3,
        delay: (i % 6) * 0.25,
      });
    } else {
      const col = 1 + (i % Math.max(verticalCols - 2, 1));
      const x = col * GRID_STEP;
      const startRow = i % 2;
      const span = 2 + (i % 3);
      pulses.push({
        id: `v-${i}`,
        x1: x,
        y1: startRow * GRID_STEP,
        x2: x,
        y2: Math.min((startRow + span) * GRID_STEP, VIEW_H),
        duration: 1.6 + (i % 4) * 0.35,
        delay: (i % 5) * 0.3,
      });
    }
  }

  return pulses;
}

interface ElectricGridProps {
  className?: string;
  density?: "low" | "normal";
}

export function ElectricGrid({ className, density = "normal" }: ElectricGridProps) {
  const rootRef = useRef<SVGSVGElement>(null);
  const pulseCount = density === "low" ? 6 : 10;
  const pulses = useMemo(() => buildPulses(pulseCount), [pulseCount]);

  const gridLines = useMemo(() => {
    const lines: { x1: number; y1: number; x2: number; y2: number; key: string }[] = [];
    for (let x = 0; x <= VIEW_W; x += GRID_STEP) {
      lines.push({ x1: x, y1: 0, x2: x, y2: VIEW_H, key: `v-${x}` });
    }
    for (let y = 0; y <= VIEW_H; y += GRID_STEP) {
      lines.push({ x1: 0, y1: y, x2: VIEW_W, y2: y, key: `h-${y}` });
    }
    return lines;
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const pulseLines = root.querySelectorAll<SVGLineElement>("[data-electric-pulse]");

      pulseLines.forEach((line) => {
        const length = line.getTotalLength();
        gsap.set(line, {
          strokeDasharray: length,
          strokeDashoffset: length,
          opacity: 0.85,
        });

        gsap.to(line, {
          strokeDashoffset: -length,
          duration: Number(line.dataset.duration ?? 2),
          delay: Number(line.dataset.delay ?? 0),
          repeat: -1,
          ease: "none",
        });
      });
    }, root);

    return () => ctx.revert();
  }, [pulses]);

  return (
    <svg
      ref={rootRef}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="none"
      className={cn("absolute inset-0 h-full w-full", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="electricPulse" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9FE870" stopOpacity="0" />
          <stop offset="35%" stopColor="#9FE870" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#9FE870" stopOpacity="1" />
          <stop offset="100%" stopColor="#9FE870" stopOpacity="0" />
        </linearGradient>
        <filter id="electricGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g opacity="0.35">
        {gridLines.map((line) => (
          <line
            key={line.key}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="rgba(159,232,112,0.18)"
            strokeWidth="0.75"
          />
        ))}
      </g>

      <g filter="url(#electricGlow)">
        {pulses.map((pulse) => (
          <line
            key={pulse.id}
            data-electric-pulse
            data-duration={pulse.duration}
            data-delay={pulse.delay}
            x1={pulse.x1}
            y1={pulse.y1}
            x2={pulse.x2}
            y2={pulse.y2}
            stroke="url(#electricPulse)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </g>
    </svg>
  );
}
