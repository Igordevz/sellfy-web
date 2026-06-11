"use client";

export function CalculatorIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <circle cx="160" cy="140" r="118" className="fill-primary/8" />
      <circle cx="160" cy="140" r="88" className="fill-primary/10" />

      <g className="calc-float-coin">
        <circle cx="92" cy="78" r="22" className="fill-primary/25 stroke-primary/50" strokeWidth="2" />
        <text x="92" y="84" textAnchor="middle" className="fill-primary-foreground text-[14px] font-bold">
          %
        </text>
      </g>

      <g className="calc-float-coin" style={{ animationDelay: "0.4s" }}>
        <circle cx="238" cy="96" r="18" className="fill-chart-4/30 stroke-chart-4/60" strokeWidth="2" />
        <text x="238" y="101" textAnchor="middle" className="fill-foreground text-[11px] font-semibold">
          R$
        </text>
      </g>

      <rect
        x="78"
        y="108"
        width="164"
        height="118"
        rx="22"
        className="fill-card stroke-border"
        strokeWidth="1.5"
      />
      <rect x="98" y="128" width="124" height="14" rx="7" className="fill-primary/20" />
      <rect x="98" y="152" width="92" height="10" rx="5" className="fill-muted" />
      <rect x="98" y="170" width="108" height="10" rx="5" className="fill-muted" />

      <rect x="98" y="194" width="124" height="22" rx="11" className="fill-primary" />
      <text x="160" y="209" textAnchor="middle" className="fill-primary-foreground text-[11px] font-bold">
        4% Sellfy
      </text>

      <path
        d="M118 228 C138 246 182 246 202 228"
        className="stroke-primary/60"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="160" cy="236" r="6" className="fill-primary" />

      <g className="calc-float-coin">
        <rect x="52" y="176" width="44" height="44" rx="12" className="fill-secondary stroke-border" strokeWidth="1.5" />
        <path
          d="M64 198 H84 M74 188 V208"
          className="stroke-primary"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>

      <g className="calc-float-coin">
        <rect x="224" y="168" width="48" height="48" rx="14" className="fill-primary/15 stroke-primary/30" strokeWidth="1.5" />
        <path
          d="M236 192 L248 180 L260 192 L248 204 Z"
          className="fill-primary/80"
        />
      </g>
    </svg>
  );
}
