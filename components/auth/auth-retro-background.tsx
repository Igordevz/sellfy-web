"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  BarChart3,
  BookOpen,
  CreditCard,
  GraduationCap,
  Package,
  ShoppingBag,
  ShoppingCart,
  Wallet,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";

interface Node {
  id: string;
  label: string;
  icon: LucideIcon;
  side: "left" | "right";
  top: string;
  iconColor: string;
}

const nodes: Node[] = [
  {
    id: "pix",
    label: "Pix",
    icon: Zap,
    side: "left",
    top: "16%",
    iconColor: "text-[#2F5711] dark:text-[#9FE870]",
  },
  {
    id: "card",
    label: "Cartão de Crédito",
    icon: CreditCard,
    side: "left",
    top: "30%",
    iconColor: "text-[#5E5CE6]",
  },
  {
    id: "checkout",
    label: "Checkout",
    icon: ShoppingCart,
    side: "left",
    top: "46%",
    iconColor: "text-[#FF9F0A]",
  },
  {
    id: "marketplace",
    label: "Marketplace",
    icon: ShoppingBag,
    side: "left",
    top: "62%",
    iconColor: "text-[#BF5AF2]",
  },
  {
    id: "saques",
    label: "Saques",
    icon: Wallet,
    side: "left",
    top: "76%",
    iconColor: "text-[#30D158]",
  },
  {
    id: "produtos",
    label: "Produtos",
    icon: Package,
    side: "right",
    top: "18%",
    iconColor: "text-[#2F5711] dark:text-[#9FE870]",
  },
  {
    id: "dashboard",
    label: "Dashboard",
    icon: BarChart3,
    side: "right",
    top: "32%",
    iconColor: "text-[#5E5CE6]",
  },
  {
    id: "ebooks",
    label: "E-books",
    icon: BookOpen,
    side: "right",
    top: "48%",
    iconColor: "text-[#FF9F0A]",
  },
  {
    id: "cursos",
    label: "Cursos",
    icon: GraduationCap,
    side: "right",
    top: "64%",
    iconColor: "text-[#EDC843]",
  },
];

interface ConnectorPath {
  id: string;
  d: string;
}

function getCardBorderPoint(
  card: DOMRect,
  container: DOMRect,
  targetX: number,
  targetY: number,
): { x: number; y: number } {
  const centerX = (card.left + card.right) / 2 - container.left;
  const centerY = (card.top + card.bottom) / 2 - container.top;
  const left = card.left - container.left;
  const right = card.right - container.left;
  const top = card.top - container.top;
  const bottom = card.bottom - container.top;

  const dx = targetX - centerX;
  const dy = targetY - centerY;

  if (dx === 0 && dy === 0) {
    return { x: centerX, y: centerY };
  }

  const scaleX =
    dx === 0
      ? Infinity
      : dx > 0
        ? (right - centerX) / dx
        : (left - centerX) / dx;
  const scaleY =
    dy === 0
      ? Infinity
      : dy > 0
        ? (bottom - centerY) / dy
        : (top - centerY) / dy;

  const scale = Math.min(Math.abs(scaleX), Math.abs(scaleY));

  return {
    x: centerX + dx * scale,
    y: centerY + dy * scale,
  };
}

function buildConnectorPath(
  container: DOMRect,
  card: DOMRect,
  node: DOMRect,
  side: "left" | "right",
): string {
  const endX =
    side === "left" ? node.right - container.left : node.left - container.left;
  const endY = node.top + node.height / 2 - container.top;
  const chipCenterX = (node.left + node.right) / 2 - container.left;

  const cardCenterX = (card.left + card.right) / 2 - container.left;
  const cardCenterY = (card.top + card.bottom) / 2 - container.top;

  const start = getCardBorderPoint(card, container, chipCenterX, endY);

  const span = Math.hypot(endX - start.x, endY - start.y);
  if (span < 4) {
    return `M ${start.x} ${start.y} L ${endX} ${endY}`;
  }

  const pull = 0.68;
  const controlX = start.x + (cardCenterX - start.x) * pull;
  const controlY = start.y + (cardCenterY - start.y) * pull;

  return `M ${start.x} ${start.y} Q ${controlX} ${controlY} ${endX} ${endY}`;
}

export function AuthRetroBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const nodesAnimatedRef = useRef(false);
  const [paths, setPaths] = useState<ConnectorPath[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const updatePaths = useCallback(() => {
    const root = rootRef.current;
    const card = document.querySelector<HTMLElement>("[data-auth-card]");
    if (!root || !card) return;

    const containerRect = root.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    if (containerRect.width === 0 || containerRect.height === 0) return;

    setSize({ w: containerRect.width, h: containerRect.height });

    const nextPaths = nodes
      .map((node) => {
        const el = nodeRefs.current[node.id];
        if (!el) return null;

        const nodeRect = el.getBoundingClientRect();
        return {
          id: node.id,
          d: buildConnectorPath(containerRect, cardRect, nodeRect, node.side),
        };
      })
      .filter((path): path is ConnectorPath => path !== null);

    setPaths(nextPaths);
  }, []);

  useLayoutEffect(() => {
    updatePaths();

    const root = rootRef.current;
    const card = document.querySelector("[data-auth-card]");
    if (!root) return;

    const observer = new ResizeObserver(() => updatePaths());
    observer.observe(root);
    if (card) observer.observe(card);
    Object.values(nodeRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    window.addEventListener("resize", updatePaths);

    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(updatePaths);
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", updatePaths);
    };
  }, [updatePaths]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || nodesAnimatedRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) {
      nodesAnimatedRef.current = true;
      return;
    }

    const frame = requestAnimationFrame(() => {
      const nodes = root.querySelectorAll<HTMLElement>("[data-auth-node]");
      if (nodes.length === 0) return;

      nodesAnimatedRef.current = true;
      gsap.fromTo(
        nodes,
        { scale: 0.9, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: "back.out(1.4)",
          delay: 0.2,
        },
      );
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || paths.length === 0) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    root
      .querySelectorAll<SVGPathElement>("[data-auth-line]")
      .forEach((line, index) => {
        const length = line.getTotalLength();
        if (length <= 0) return;

        gsap.set(line, { strokeDasharray: length });

        if (line.dataset.animated === "true" || prefersReducedMotion) {
          gsap.set(line, { strokeDashoffset: 0 });
          if (prefersReducedMotion) line.dataset.animated = "true";
          return;
        }

        gsap.fromTo(
          line,
          { strokeDashoffset: length },
          {
            strokeDashoffset: 0,
            duration: 0.9,
            delay: 0.08 + index * 0.05,
            ease: "power2.out",
            onComplete: () => {
              line.dataset.animated = "true";
            },
          },
        );
      });
  }, [paths]);

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0 z-[1] hidden md:block"
      aria-hidden
    >
      {size.w > 0 && size.h > 0 ? (
        <svg
          className="absolute inset-0 h-full w-full overflow-visible"
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
        >
          {paths.map((path) => (
            <path
              key={path.id}
              data-auth-line
              d={path.d}
              fill="none"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="stroke-[#1a3a0c]/75 dark:stroke-[#2F5711]/55"
            />
          ))}
        </svg>
      ) : null}

      {nodes.map((node) => {
        const Icon = node.icon;
        return (
          <div
            key={node.id}
            ref={(el) => {
              nodeRefs.current[node.id] = el;
              if (el) requestAnimationFrame(updatePaths);
            }}
            data-auth-node
            className={cn(
              "absolute flex items-center gap-2 rounded-full px-3.5 py-2 opacity-100",
              glassPanel(),
              node.side === "left"
                ? "left-[3%] xl:left-[7%]"
                : "right-[3%] xl:right-[7%]",
            )}
            style={{ top: node.top }}
          >
            <Icon
              className={cn("size-4 shrink-0", node.iconColor)}
              strokeWidth={2.25}
            />
            <span className="whitespace-nowrap text-sm font-medium text-foreground">
              {node.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
