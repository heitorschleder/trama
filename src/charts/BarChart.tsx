"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChartFrame, defaultFormat, slot, textWidth } from "./ChartFrame.js";
import { linear, niceTicks, pickLabels } from "./scale.js";
import { useChartWidth } from "./useChartWidth.js";

export type Datum = { label: string; value: number };

const ROW = 36;
const BAR = 12;
const RADIUS = 4;

/** A bar from the baseline, rounded at its free end only (`up` for vertical bars, else to the right). */
function barPath(x: number, y: number, w: number, h: number, up: boolean): string {
  const r = Math.min(RADIUS, w / 2, h / 2);
  return up
    ? `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`
    : `M${x},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x} Z`;
}

/**
 * One measure across categories, in the product's chart colour. `vertical` suits ordered categories
 * (days); `horizontal` puts each name above its bar, for long names (decline reasons, products).
 * Negative values draw no bar but keep their real value in the tooltip and the table.
 */
export function BarChart({
  title,
  description,
  data,
  formatValue = defaultFormat,
  tickFormat,
  layout = "vertical",
  xLabel = "Label",
  height = 220,
  empty = "No data for this period.",
}: {
  title: string;
  description?: string;
  data: Datum[];
  formatValue?: (value: number) => string;
  /** Value-axis ticks, when shorter than `formatValue` reads better (R$ 3.000 against R$ 3.000,00). */
  tickFormat?: (value: number) => string;
  layout?: "vertical" | "horizontal";
  /** Names the categories in the data table. */
  xLabel?: string;
  /** Vertical layout only; horizontal bars take 36 px per row. */
  height?: number;
  empty?: string;
}) {
  const plotRef = useRef<HTMLDivElement>(null);
  const width = useChartWidth(plotRef);
  const [active, setActive] = useState<number | null>(null);
  const count = data.length;
  const max = Math.max(0, ...data.map((d) => d.value));
  const ticks = niceTicks(0, max);
  const top = ticks.at(-1) ?? 1;
  const horizontal = layout === "horizontal";

  let geometry: { bars: { x: number; y: number; w: number; h: number }[]; svgHeight: number; tip: (i: number) => { x: number; y: number }; indexAt: (x: number, y: number) => number; axis: ReactNode };

  if (horizontal) {
    const valueGutter = Math.max(...data.map((d) => textWidth(formatValue(d.value)))) + 8;
    const length = linear([0, top], [0, Math.max(width - valueGutter, 1)]);
    const bars = data.map((d, i) => ({ x: 0, y: i * ROW + 18, w: length(Math.max(d.value, 0)), h: BAR }));
    geometry = {
      bars,
      svgHeight: count * ROW + 4,
      tip: (i) => ({ x: Math.max((bars[i]?.w ?? 0) / 2, 1), y: bars[i]?.y ?? 0 }),
      indexAt: (_x, y) => Math.min(count - 1, Math.max(0, Math.floor(y / ROW))),
      axis: data.map((d, i) => (
        <g key={i}>
          <text className="tr-chart__label" x={0} y={i * ROW + 12}>
            {d.label}
          </text>
          <text className="tr-chart__tick" x={(bars[i]?.w ?? 0) + 6} y={i * ROW + 18 + BAR / 2} dy="0.32em">
            {formatValue(d.value)}
          </text>
        </g>
      )),
    };
  } else {
    const tickTexts = ticks.map(tickFormat ?? formatValue);
    const margin = { top: 10, right: 4, bottom: 24, left: Math.max(...tickTexts.map(textWidth)) + 10 };
    const plotWidth = Math.max(width - margin.left - margin.right, 1);
    const band = plotWidth / Math.max(count, 1);
    const barWidth = Math.max(Math.min(band * 0.72, 48), 1);
    const y = linear([0, top], [height - margin.bottom, margin.top]);
    const bars = data.map((d, i) => {
      const value = Math.max(d.value, 0);
      return { x: margin.left + i * band + (band - barWidth) / 2, y: y(value), w: barWidth, h: y(0) - y(value) };
    });
    const labels = pickLabels(count, Math.max(2, Math.floor(plotWidth / 72)));
    geometry = {
      bars,
      svgHeight: height,
      tip: (i) => ({ x: (bars[i]?.x ?? 0) + barWidth / 2, y: bars[i]?.y ?? 0 }),
      indexAt: (x) => Math.min(count - 1, Math.max(0, Math.floor((x - margin.left) / band))),
      axis: (
        <>
          {ticks.map((tick, i) => (
            <g key={tick}>
              <line className={tick === 0 ? "tr-chart__baseline" : "tr-chart__grid"} x1={margin.left} x2={width - margin.right} y1={y(tick)} y2={y(tick)} />
              <text className="tr-chart__tick" x={margin.left - 6} y={y(tick)} dy="0.32em" textAnchor="end">
                {tickTexts[i]}
              </text>
            </g>
          ))}
          {labels.map((i) => {
            // The outer labels line up with their bar's outer edge, so they stay inside the plot.
            const bar = bars[i];
            const [x, anchor] = count > 1 && i === 0 ? ([bar?.x ?? 0, "start"] as const) : count > 1 && i === count - 1 ? ([(bar?.x ?? 0) + barWidth, "end"] as const) : ([margin.left + i * band + band / 2, "middle"] as const);
            return (
              <text key={i} className="tr-chart__tick" x={x} y={height - margin.bottom + 16} textAnchor={anchor}>
                {data[i]?.label}
              </text>
            );
          })}
        </>
      ),
    };
  }

  const datum = active === null ? undefined : data[active];
  const point =
    active === null || !datum
      ? null
      : {
          ...geometry.tip(active),
          text: `${datum.label}: ${formatValue(datum.value)}`,
          content: (
            <>
              <strong>{datum.label}</strong>
              <span className="tr-num">{formatValue(datum.value)}</span>
            </>
          ),
        };

  return (
    <ChartFrame
      title={title}
      description={description}
      summary={`${title}. ${count} bars. Arrow keys read each bar; the data is also in a table.`}
      count={count}
      active={active}
      onActive={setActive}
      indexAt={geometry.indexAt}
      point={point}
      table={{ head: [xLabel, "Value"], rows: data.map((d) => [d.label, formatValue(d.value)]) }}
      empty={empty}
      width={width}
      plotRef={plotRef}
    >
      <svg width={width} height={geometry.svgHeight} aria-hidden="true" focusable="false">
        {geometry.axis}
        {geometry.bars.map((bar, i) => (
          <path
            key={i}
            className={i === active ? "tr-chart__bar tr-chart__bar--active" : "tr-chart__bar"}
            d={bar.h > 0 && bar.w > 0 ? barPath(bar.x, bar.y, bar.w, bar.h, !horizontal) : ""}
            fill={slot(0)}
          />
        ))}
      </svg>
    </ChartFrame>
  );
}
