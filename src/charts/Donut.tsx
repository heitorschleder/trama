"use client";

import { useRef, useState } from "react";
import type { Datum } from "./BarChart.js";
import { ChartFrame, defaultFormat, slot } from "./ChartFrame.js";
import { useChartWidth } from "./useChartWidth.js";

const SLOTS = 4;
const SIZE = 168;
const OUTER = SIZE / 2 - 6;
const INNER = OUTER * 0.62;
const OTHER_COLOUR = "var(--color-border-strong)";

const percent = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Positive slices, at most four: past that the three largest stay and the rest become "Other". */
function slices(data: Datum[]): (Datum & { colour: string })[] {
  const positive = data.filter((d) => d.value > 0);
  if (positive.length <= SLOTS) return positive.map((d, i) => ({ ...d, colour: slot(i) }));
  const kept = [...positive].sort((a, b) => b.value - a.value).slice(0, SLOTS - 1);
  const rest = positive.filter((d) => !kept.includes(d)).reduce((sum, d) => sum + d.value, 0);
  return [...kept.map((d, i) => ({ ...d, colour: slot(i) })), { label: "Other", value: rest, colour: OTHER_COLOUR }];
}

const polar = (r: number, angle: number) => [SIZE / 2 + r * Math.sin(angle), SIZE / 2 - r * Math.cos(angle)] as const;

/** A ring sector from angle a0 to a1 (radians, clockwise from 12 o'clock); a full turn draws the whole ring. */
function sector(a0: number, a1: number, outer: number): string {
  if (a1 - a0 >= 2 * Math.PI - 1e-9) {
    const c = SIZE / 2;
    return `M${c},${c - outer} A${outer},${outer} 0 1 1 ${c},${c + outer} A${outer},${outer} 0 1 1 ${c},${c - outer} Z M${c},${c - INNER} A${INNER},${INNER} 0 1 0 ${c},${c + INNER} A${INNER},${INNER} 0 1 0 ${c},${c - INNER} Z`;
  }
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = polar(outer, a0);
  const [x1, y1] = polar(outer, a1);
  const [x2, y2] = polar(INNER, a1);
  const [x3, y3] = polar(INNER, a0);
  return `M${x0},${y0} A${outer},${outer} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${INNER},${INNER} 0 ${large} 0 ${x3},${y3} Z`;
}

/**
 * Parts of a whole (payment method mix). Up to four slices in the chart slot colours, the rest folded
 * into "Other"; the legend names each slice with its value and share, and the total sits in the middle.
 */
export function Donut({
  title,
  description,
  data,
  formatValue = defaultFormat,
  xLabel = "Label",
  empty = "No data for this period.",
}: {
  title: string;
  description?: string;
  data: Datum[];
  formatValue?: (value: number) => string;
  /** Names the slices in the data table. */
  xLabel?: string;
  empty?: string;
}) {
  const plotRef = useRef<HTMLDivElement>(null);
  const width = useChartWidth(plotRef);
  const [active, setActive] = useState<number | null>(null);
  const parts = slices(data);
  const total = parts.reduce((sum, d) => sum + d.value, 0);
  const share = (value: number) => `${percent.format((value / total) * 100)} %`;
  const detail = (d: Datum) => `${formatValue(d.value)} · ${share(d.value)}`;

  const turn = (value: number) => (value / total) * 2 * Math.PI;
  const arcs = parts.map((d, i) => {
    const a0 = turn(parts.slice(0, i).reduce((sum, p) => sum + p.value, 0));
    return { a0, a1: a0 + turn(d.value) };
  });

  const datum = active === null ? undefined : parts[active];
  const arc = active === null ? undefined : arcs[active];
  const point =
    datum && arc
      ? {
          x: polar((OUTER + INNER) / 2, (arc.a0 + arc.a1) / 2)[0],
          y: polar((OUTER + INNER) / 2, (arc.a0 + arc.a1) / 2)[1],
          text: `${datum.label}: ${formatValue(datum.value)}, ${share(datum.value)}`,
          content: (
            <>
              <strong>{datum.label}</strong>
              <span className="tr-num">{detail(datum)}</span>
            </>
          ),
        }
      : null;

  function indexAt(x: number, y: number): number {
    const angle = (Math.atan2(x - SIZE / 2, SIZE / 2 - y) + 2 * Math.PI) % (2 * Math.PI);
    const found = arcs.findIndex((a) => angle >= a.a0 && angle < a.a1);
    return found === -1 ? arcs.length - 1 : found;
  }

  return (
    <ChartFrame
      title={title}
      description={description}
      legend={parts.map((d) => ({ name: d.label, color: d.colour, shape: "square", detail: detail(d) }))}
      summary={`${title}. ${parts.length} parts, total ${formatValue(total)}. Arrow keys read each part; the data is also in a table.`}
      count={parts.length}
      active={active}
      onActive={setActive}
      indexAt={indexAt}
      point={point}
      table={{ head: [xLabel, "Value", "Share"], rows: parts.map((d) => [d.label, formatValue(d.value), share(d.value)]) }}
      empty={empty}
      width={Math.min(width, SIZE)}
      plotRef={plotRef}
    >
      <svg width={SIZE} height={SIZE} aria-hidden="true" focusable="false">
        {parts.map((d, i) => (
          <path key={d.label} className={i === active ? "tr-chart__segment tr-chart__segment--active" : "tr-chart__segment"} d={sector(arcs[i]?.a0 ?? 0, arcs[i]?.a1 ?? 0, i === active ? OUTER + 4 : OUTER)} fill={d.colour} fillRule="evenodd" />
        ))}
        <text className="tr-chart__center" x={SIZE / 2} y={SIZE / 2} textAnchor="middle">
          <tspan className="tr-chart__center-value" x={SIZE / 2} dy="-0.1em">
            {formatValue(total)}
          </tspan>
          <tspan className="tr-chart__tick" x={SIZE / 2} dy="1.4em">
            Total
          </tspan>
        </text>
      </svg>
    </ChartFrame>
  );
}
