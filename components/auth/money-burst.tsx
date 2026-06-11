"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

type ParticleType = "bill" | "coin" | "symbol";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  type: ParticleType;
  width: number;
  height: number;
  color: string;
  borderColor?: string;
  life: number;
  maxLife: number;
}

interface MoneyBurstProps {
  active: boolean;
  className?: string;
}

const BILL_COLORS = ["#9FE870", "#2F5711", "#7ed957"];
const COIN_COLORS = ["#EDC843", "#D4AF37"];

function createParticles(
  originX: number,
  originY: number,
  count: number,
  isDark: boolean,
): Particle[] {
  const particles: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 5 + Math.random() * 11;
    const typeRoll = Math.random();

    let type: ParticleType;
    if (typeRoll < 0.45) type = "bill";
    else if (typeRoll < 0.8) type = "coin";
    else type = "symbol";

    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.25,
      opacity: 1,
      type,
      width: type === "bill" ? 10 + Math.random() * 4 : 8,
      height: type === "bill" ? 16 + Math.random() * 4 : 8,
      color:
        type === "bill"
          ? BILL_COLORS[Math.floor(Math.random() * BILL_COLORS.length)]
          : type === "coin"
            ? COIN_COLORS[Math.floor(Math.random() * COIN_COLORS.length)]
            : isDark
              ? "#9FE870"
              : "#1a3a0c",
      borderColor: type === "coin" ? "#B8941F" : undefined,
      life: 0,
      maxLife: 150 + Math.random() * 90,
    });
  }

  return particles;
}

function drawParticle(ctx: CanvasRenderingContext2D, particle: Particle) {
  ctx.save();
  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.rotation);
  ctx.globalAlpha = particle.opacity;

  if (particle.type === "bill") {
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.roundRect(
      -particle.width / 2,
      -particle.height / 2,
      particle.width,
      particle.height,
      2,
    );
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(-particle.width / 2 + 2, -1, particle.width - 4, 2);
  } else if (particle.type === "coin") {
    ctx.beginPath();
    ctx.arc(0, 0, particle.width / 2, 0, Math.PI * 2);
    ctx.fillStyle = particle.color;
    ctx.fill();
    ctx.strokeStyle = particle.borderColor ?? "#B8941F";
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.fillStyle = particle.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("R$", 0, 0);
  }

  ctx.restore();
}

function runBurst(
  card: HTMLElement,
  container: HTMLDivElement,
  reducedMotion: boolean,
): () => void {
  const cardRect = card.getBoundingClientRect();
  const originX = cardRect.left + cardRect.width / 2;
  const originY = cardRect.top + cardRect.height / 2;
  const isDark = document.documentElement.classList.contains("dark");
  const particleCount = reducedMotion ? 8 : 72;

  const canvas = document.createElement("canvas");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.className = "pointer-events-none fixed inset-0";
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return () => {};
  }

  const particles = createParticles(originX, originY, particleCount, isDark);
  const gravity = reducedMotion ? 0.12 : 0.22;
  const drag = 0.985;
  let running = true;

  const tick = () => {
    if (!running) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let alive = 0;

    for (const particle of particles) {
      particle.life += 1;
      particle.vx *= drag;
      particle.vy = particle.vy * drag + gravity;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rotation += particle.rotationSpeed;

      const lifeRatio = particle.life / particle.maxLife;
      particle.opacity = lifeRatio > 0.65 ? Math.max(0, 1 - (lifeRatio - 0.65) / 0.35) : 1;

      if (particle.opacity > 0.01 && particle.life < particle.maxLife) {
        drawParticle(ctx, particle);
        alive += 1;
      }
    }

    if (alive === 0) {
      running = false;
      gsap.ticker.remove(tick);
      canvas.remove();
    }
  };

  gsap.ticker.add(tick);

  const timeout = window.setTimeout(
    () => {
      running = false;
      gsap.ticker.remove(tick);
      canvas.remove();
    },
    reducedMotion ? 900 : 2800,
  );

  return () => {
    running = false;
    gsap.ticker.remove(tick);
    window.clearTimeout(timeout);
    canvas.remove();
  };
}

export function MoneyBurst({ active, className }: MoneyBurstProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    if (!active) return;

    const card = document.querySelector<HTMLElement>("[data-auth-card]");
    const container = containerRef.current;
    if (!card || !container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        cleanupRef.current?.();
        cleanupRef.current = runBurst(card, container, reducedMotion);
      });
    });

    return () => {
      cancelAnimationFrame(frame);
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, [active]);

  return (
    <div
      ref={containerRef}
      className={cn("pointer-events-none absolute inset-0 z-[5] overflow-visible", className)}
      aria-hidden
    />
  );
}
