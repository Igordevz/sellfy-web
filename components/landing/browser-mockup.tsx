"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";
import { ElectricGrid } from "./electric-grid";

interface BrowserMockupProps {
  imageSrc: string;
  imageAlt: string;
  url?: string;
  priority?: boolean;
  className?: string;
}

export function BrowserMockup({
  imageSrc,
  imageAlt,
  url,
  priority = false,
  className,
}: BrowserMockupProps) {
  const [density, setDensity] = useState<"low" | "normal">("normal");

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const update = () => setDensity(media.matches ? "low" : "normal");
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl shadow-2xl shadow-black/50",
        glassPanel(),
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md dark:border-white/[0.06] dark:bg-white/[0.03]">
        <span className="size-2.5 rounded-full bg-destructive/80" />
        <span className="size-2.5 rounded-full bg-warning/80" />
        <span className="size-2.5 rounded-full bg-primary/80" />
        {url ? (
          <span className="ml-2 truncate text-xs text-muted-foreground">{url}</span>
        ) : null}
      </div>

      <div className="relative bg-[#050605] p-2 sm:p-3">
        <ElectricGrid density={density} />
        <Image
          src={imageSrc}
          alt={imageAlt}
          width={1400}
          height={900}
          priority={priority}
          className="relative z-10 h-auto w-full rounded-lg border border-border/50 transition-opacity duration-200"
        />
      </div>
    </div>
  );
}
