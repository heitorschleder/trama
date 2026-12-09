"use client";

import { useState } from "react";
import { ChartFrame, defaultFormat, slot, textWidth, type LegendEntry } from "./ChartFrame.js";
import { linear, niceTicks, pickLabels } from "./scale.js";
import { useChartWidth } from "./useChartWidth.js";

export type Series = { name: string; values: number[] };

const MAX_SERIES = 4;
const NO_DATA = "No data";

/** The value at `index`, or undefined when the series has none there (shorter series, NaN, Infinity). */
function at(series: Series, index: number): number | undefined {
  const value = series.values[index];
  return value !== undefined && Number.isFinite(value) ? value : undefined;
}

/** Path through the defined values; a missing value ends the segment, so a gap never reads as zero. */
function linePath(series: Series, count: number, x: (i: number) => number, y: (v: number) => number): string {
  const parts: string[] = [];
  for (let i = 0; i < count; i++) {
    const value = at(series, i);
    if (value === undefined) continue;
    parts.push(`${i > 0 && at(series, i - 1) !== undefined ? "L" : "M"}${x(i)},${y(value)}`);
  }
  return parts.join(" ");
}

/** A defined value with no defined neighbour draws no line, so it gets a marker instead. */
const isolated = (series: Series, i: number, count: number) =>
  at(series, i) !== undefined && (i === 0 || at(series, i - 1) === undefined) && (i === count - 1 || at(series, i + 1) === undefined);

/**
 * Values over an ordered axis (days, weeks). Up to four series, each in its chart slot colour; every
 * series after the first is dashed and the legend names them, so colour is never the only cue.
 * A value that is missing (series shorter than `labels`, NaN) leaves a gap and reads "No data".
 */
export function LineChart({
  title,
  description,
  labels,
  series,
  formatValue = defaultFormat,
  tickFormat,
  xLabel = "Label",
  yLabel,
  height = 220,
  empty = "No data for this period.",
}: {
  title: string;
  description?: string;
  labels: string[];
  series: Series[];
  formatValue?: (value: number) => string;
  /** Value-axis ticks, when shorter than `formatValue` reads better (R$ 3.000 against R$ 3.000,00). */
  tickFormat?: (value: number) => string;
  /** Names the categories in the data table (and under the axis when it is not the default). */
  xLabel?: string;
  /** Unit or measure, shown above the value axis. */
  yLabel?: string;
  height?: number;
  empty?: string;
}) {
  if (series.length > MAX_SERIES) throw new Error(`LineChart takes at most ${MAX_SERIES} series`);
  const [width, plotRef] = useChartWidth();
  const [active, setActive] = useState<number | null>(null);
  const count = labels.length;

  const values = series.flatMap((s) => labels.map((_, i) => at(s, i)).filter((v) => v !== undefined));
  const ticks = niceTicks(Math.min(0, ...values), Math.max(0, ...values));
  const tickTexts = ticks.map(tickFormat ?? formatValue);
  const showXTitle = xLabel !== "Label";
  const margin = {
    top: yLabel ? 24 : 10,
    right: 12,
    bottom: showXTitle ? 40 : 24,
    left: Math.max(...tickTexts.map(textWidth)) + 10,
  };
  const plotWidth = Math.max(width - margin.left - margin.right, 1);
  const y = linear([ticks[0] ?? 0, ticks.at(-1) ?? 1], [height - margin.bottom, margin.top]);
  const x = (i: number) => margin.left + (count <= 1 ? plotWidth / 2 : (i * plotWidth) / (count - 1));
  const xTicks = pickLabels(count, Math.max(2, Math.floor(plotWidth / 72)));

  const show = (s: Series, i: number) => {
    const value = at(s, i);
    return value === undefined ? NO_DATA : formatValue(value);
  };
  const valueText = (i: number) => series.map((s) => `${s.name} ${at(s, i) === undefined ? NO_DATA.toLowerCase() : show(s, i)}`).join(", ");
  const activeYs = active === null ? [] : series.map((s) => at(s, active)).filter((v) => v !== undefined).map(y);
  const point =
    active === null
      ? null
      : {
          x: x(active),
          y: activeYs.length > 0 ? Math.min(...activeYs) : y(ticks[0] ?? 0),
          text: `${labels[active]}: ${valueText(active)}`,
          content: (
            <>
              <strong>{labels[active]}</strong>
              {series.map((s, i) => (
                <span key={s.name} className="tr-chart__tooltip-row">
                  {series.length > 1 && <span className="tr-chart__dot" style={{ background: slot(i) }} />}
                  {series.length > 1 && <span>{s.name}</span>}
                  <span className="tr-num">{show(s, active)}</span>
                </span>
              ))}
            </>
          ),
        };

  const legend: LegendEntry[] | undefined = series.length > 1 ? series.map((s, i) => ({ name: s.name, color: slot(i), dashed: i > 0 })) : undefined;

  return (
    <ChartFrame
      title={title}
      description={description}
      legend={legend}
      summary={`${title}. ${count} points from ${labels[0]} to ${labels.at(-1)}. Arrow keys read each point; the data is also in a table.`}
      count={count}
      active={active}
      onActive={setActive}
      indexAt={(px) => (count <= 1 ? 0 : Math.min(count - 1, Math.max(0, Math.round(((px - margin.left) / plotWidth) * (count - 1)))))}
      point={point}
      table={{ head: [xLabel, ...series.map((s) => s.name)], rows: labels.map((label, i) => [label, ...series.map((s) => show(s, i))]) }}
      empty={empty}
      width={width}
      plotRef={plotRef}
    >
      <svg width={width} height={height} aria-hidden="true" focusable="false">
        {yLabel && (
          <text className="tr-chart__tick" x={0} y={12}>
            {yLabel}
          </text>
        )}
        {ticks.map((tick, i) => (
          <g key={tick}>
            <line className={tick === 0 ? "tr-chart__baseline" : "tr-chart__grid"} x1={margin.left} x2={width - margin.right} y1={y(tick)} y2={y(tick)} />
            <text className="tr-chart__tick" x={margin.left - 6} y={y(tick)} dy="0.32em" textAnchor="end">
              {tickTexts[i]}
            </text>
          </g>
        ))}
        {xTicks.map((i) => (
          <text key={i} className="tr-chart__tick" x={x(i)} y={height - margin.bottom + 16} textAnchor={count > 1 && i === 0 ? "start" : count > 1 && i === count - 1 ? "end" : "middle"}>
            {labels[i]}
          </text>
        ))}
        {showXTitle && (
          <text className="tr-chart__tick" x={margin.left + plotWidth / 2} y={height - 4} textAnchor="middle">
            {xLabel}
          </text>
        )}
        {active !== null && <line className="tr-chart__guide" x1={x(active)} x2={x(active)} y1={margin.top} y2={height - margin.bottom} />}
        {series.map((s, i) => (
          <path
            key={s.name}
            className="tr-chart__line"
            d={linePath(s, count, x, y)}
            stroke={slot(i)}
            strokeDasharray={i > 0 ? "6 4" : undefined}
          />
        ))}
        {series.map((s, i) =>
          labels.map((_, j) => (isolated(s, j, count) ? <circle key={`${i}-${j}`} className="tr-chart__marker" cx={x(j)} cy={y(at(s, j) ?? 0)} r={3} fill={slot(i)} /> : null)),
        )}
        {active !== null &&
          series.map((s, i) => {
            const value = at(s, active);
            return value === undefined ? null : <circle key={i} className="tr-chart__marker" cx={x(active)} cy={y(value)} r={4} fill={slot(i)} />;
          })}
      </svg>
    </ChartFrame>
  );
}
