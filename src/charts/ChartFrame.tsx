"use client";

import { useId, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

/** A legend entry: the series name next to a swatch of its colour (and its dash, for lines). */
export type LegendEntry = { name: string; color: string; dashed?: boolean; shape?: "line" | "square"; detail?: string };

/** What the active point shows: tooltip content near (x, y) in plot pixels, and the same as one line of text. */
export type ActivePoint = { x: number; y: number; content: ReactNode; text: string };

export type FrameProps = {
  title: string;
  description?: string;
  legend?: LegendEntry[];
  /** Accessible name of the plot: what it shows and how to read it. */
  summary: string;
  count: number;
  active: number | null;
  onActive: (index: number | null) => void;
  /** Index nearest to a pointer at (x, y) in plot pixels. */
  indexAt: (x: number, y: number) => number;
  point: ActivePoint | null;
  table: { head: string[]; rows: string[][] };
  empty: string;
  width: number;
  plotRef: (element: HTMLDivElement | null) => void;
  children: ReactNode;
};

/** Where the tooltip hangs from its point: centred, or opening inwards near the plot's ends. */
function align(x: number, width: number): "start" | "middle" | "end" {
  return x < width / 3 ? "start" : x > (2 * width) / 3 ? "end" : "middle";
}

const EDGE = 8;

/**
 * The parts every chart shares: caption, legend, a focusable plot read with the arrow keys, a tooltip,
 * a polite live region that reads the active point, and the data as a table for screen readers.
 */
export function ChartFrame({ title, description, legend, summary, count, active, onActive, indexAt, point, table, empty, width, plotRef, children }: FrameProps) {
  const titleId = useId();
  function onKeyDown(event: KeyboardEvent) {
    const last = count - 1;
    const keys: Record<string, () => number | null> = {
      ArrowRight: () => (active === null ? 0 : Math.min(active + 1, last)),
      ArrowDown: () => (active === null ? 0 : Math.min(active + 1, last)),
      ArrowLeft: () => (active === null ? 0 : Math.max(active - 1, 0)),
      ArrowUp: () => (active === null ? 0 : Math.max(active - 1, 0)),
      Home: () => 0,
      End: () => last,
      Escape: () => null,
    };
    const next = keys[event.key];
    if (!next) return;
    event.preventDefault();
    onActive(next());
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    onActive(indexAt(event.clientX - box.left, event.clientY - box.top));
  }

  return (
    <figure className="tr-chart" aria-labelledby={titleId}>
      <figcaption className="tr-chart__caption">
        <span id={titleId} className="tr-chart__title">
          {title}
        </span>
        {description && <span className="tr-chart__description">{description}</span>}
      </figcaption>
      {legend && legend.length > 0 && count > 0 && (
        <ul className="tr-chart__legend">
          {legend.map((entry) => (
            <li key={entry.name}>
              <svg className="tr-chart__swatch" width="16" height="10" aria-hidden="true" focusable="false">
                {entry.shape === "square" ? (
                  <rect x="3" y="0" width="10" height="10" rx="2" fill={entry.color} />
                ) : (
                  <line x1="0" y1="5" x2="16" y2="5" stroke={entry.color} strokeWidth="3" strokeDasharray={entry.dashed ? "4 2" : undefined} />
                )}
              </svg>
              <span>{entry.name}</span>
              {entry.detail && <span className="tr-chart__legend-detail tr-num">{entry.detail}</span>}
            </li>
          ))}
        </ul>
      )}
      {count === 0 ? (
        <p className="tr-chart__empty">{empty}</p>
      ) : (
        <div
          ref={plotRef}
          className="tr-chart__plot"
          tabIndex={0}
          role="img"
          aria-label={summary}
          onKeyDown={onKeyDown}
          onBlur={() => onActive(null)}
          onPointerMove={onPointerMove}
          onPointerLeave={() => onActive(null)}
        >
          {children}
          {point && (
            <div
              className={`tr-chart__tooltip tr-chart__tooltip--${align(point.x, width)}`}
              style={{ left: Math.min(Math.max(point.x, EDGE), Math.max(width - EDGE, EDGE)), top: point.y }}
            >
              {point.content}
            </div>
          )}
        </div>
      )}
      <p className="tr-visually-hidden" aria-live="polite">
        {point?.text ?? ""}
      </p>
      {count > 0 && (
        // The wrapper hides it: a table grows to fit its cells whatever width it is given.
        <div className="tr-visually-hidden">
          <table>
            <caption>{title}</caption>
            <thead>
              <tr>
                {table.head.map((cell) => (
                  <th key={cell} scope="col">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map(([first, ...rest], i) => (
                <tr key={i}>
                  <th scope="row">{first}</th>
                  {rest.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </figure>
  );
}

/** Default number format: Brazilian grouping, as the apps' amounts and counts are shown. */
export const defaultFormat = (value: number) => new Intl.NumberFormat("pt-BR").format(value);

/** Rough width of a tick label in px at --text-xs (12 px), enough to size the axis gutter. */
export const textWidth = (text: string) => Math.ceil(text.length * 6.6);

/** The CSS colour of series slot `index` (0-based). */
export const slot = (index: number) => `var(--color-chart-${index + 1})`;
