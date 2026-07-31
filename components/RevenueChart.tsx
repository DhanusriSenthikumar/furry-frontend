"use client";

import { useState } from "react";
import type { RevenuePoint } from "@/lib/types";

const WIDTH = 640;
const HEIGHT = 220;
const PAD_LEFT = 48;
const PAD_RIGHT = 12;
const PAD_TOP = 16;
const PAD_BOTTOM = 28;

export default function RevenueChart({ points }: { points: RevenuePoint[] }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (points.length === 0) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">No revenue data in the last 30 days yet.</p>;
  }

  const maxRevenue = Math.max(...points.map((p) => p.revenue), 1);
  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const x = (i: number) => PAD_LEFT + (points.length === 1 ? plotWidth / 2 : (i / (points.length - 1)) * plotWidth);
  const y = (v: number) => PAD_TOP + plotHeight - (v / maxRevenue) * plotHeight;

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(p.revenue)}`).join(" ");
  const areaPath = `${linePath} L ${x(points.length - 1)} ${PAD_TOP + plotHeight} L ${x(0)} ${PAD_TOP + plotHeight} Z`;

  const gridLines = [0, 0.5, 1];
  const tickIndices = points.length <= 6 ? points.map((_, i) => i) : [0, Math.floor((points.length - 1) / 2), points.length - 1];

  return (
    <div className="viz-root">
      <style>{`
        .viz-root {
          --surface-1: #fcfcfb;
          --text-primary: #0b0b0b;
          --text-secondary: #52514e;
          --text-muted: #898781;
          --grid: #e1e0d9;
          --baseline: #c3c2b7;
          --series-1: #2a78d6;
          --series-1-fill: rgba(42, 120, 214, 0.12);
        }
        @media (prefers-color-scheme: dark) {
          :root:where(:not([data-theme="light"])) .viz-root {
            --surface-1: #1a1a19;
            --text-primary: #ffffff;
            --text-secondary: #c3c2b7;
            --text-muted: #898781;
            --grid: #2c2c2a;
            --baseline: #383835;
            --series-1: #3987e5;
            --series-1-fill: rgba(57, 135, 229, 0.16);
          }
        }
        :root[data-theme="dark"] .viz-root {
          --surface-1: #1a1a19;
          --text-primary: #ffffff;
          --text-secondary: #c3c2b7;
          --text-muted: #898781;
          --grid: #2c2c2a;
          --baseline: #383835;
          --series-1: #3987e5;
          --series-1-fill: rgba(57, 135, 229, 0.16);
        }
      `}</style>

      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Revenue over the last 30 days">
        {gridLines.map((frac) => {
          const gy = PAD_TOP + plotHeight * (1 - frac);
          return (
            <g key={frac}>
              <line x1={PAD_LEFT} x2={WIDTH - PAD_RIGHT} y1={gy} y2={gy} stroke="var(--grid)" strokeWidth={1} />
              <text x={PAD_LEFT - 8} y={gy + 4} textAnchor="end" fontSize={10} fill="var(--text-muted)">
                ${Math.round(maxRevenue * frac)}
              </text>
            </g>
          );
        })}

        <line
          x1={PAD_LEFT}
          x2={WIDTH - PAD_RIGHT}
          y1={PAD_TOP + plotHeight}
          y2={PAD_TOP + plotHeight}
          stroke="var(--baseline)"
          strokeWidth={1}
        />

        <path d={areaPath} fill="var(--series-1-fill)" stroke="none" />
        <path d={linePath} fill="none" stroke="var(--series-1)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p, i) => (
          <circle
            key={p.date}
            cx={x(i)}
            cy={y(p.revenue)}
            r={hoverIndex === i ? 4 : 0}
            fill="var(--series-1)"
            stroke="var(--surface-1)"
            strokeWidth={2}
          />
        ))}

        {tickIndices.map((i) => (
          <text key={i} x={x(i)} y={HEIGHT - 8} textAnchor="middle" fontSize={10} fill="var(--text-muted)">
            {points[i].date.slice(5)}
          </text>
        ))}

        {points.map((p, i) => (
          <rect
            key={`hit-${p.date}`}
            x={x(i) - plotWidth / points.length / 2}
            y={PAD_TOP}
            width={plotWidth / points.length}
            height={plotHeight}
            fill="transparent"
            onMouseEnter={() => setHoverIndex(i)}
            onMouseLeave={() => setHoverIndex((prev) => (prev === i ? null : prev))}
          />
        ))}
      </svg>

      {hoverIndex !== null && (
        <p className="text-sm text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">{points[hoverIndex].date}</span>
          {" — "}${points[hoverIndex].revenue.toFixed(2)}
        </p>
      )}

      <details className="mt-2">
        <summary className="cursor-pointer text-xs text-[var(--text-muted)]">View as table</summary>
        <table className="mt-2 w-full text-xs">
          <thead>
            <tr className="text-left text-[var(--text-muted)]">
              <th className="pr-4 font-normal">Date</th>
              <th className="font-normal">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.date}>
                <td className="pr-4 py-0.5 text-[var(--text-secondary)]">{p.date}</td>
                <td className="py-0.5 tabular-nums text-[var(--text-primary)]">${p.revenue.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
