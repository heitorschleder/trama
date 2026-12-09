import { defaultFormat, slot } from "./ChartFrame.js";
import { linear } from "./scale.js";

/**
 * A small trend line next to a figure (in a StatCard). No axes, tooltip or focus: the figure beside it
 * names the measure, and the accessible name reads the numbers (first, last, low, high).
 */
export function Sparkline({
  label,
  values,
  formatValue = defaultFormat,
  width = 96,
  height = 28,
}: {
  label: string;
  values: number[];
  formatValue?: (value: number) => string;
  width?: number;
  height?: number;
}) {
  if (values.length < 2) return null;
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const x = linear([0, values.length - 1], [2, width - 4]);
  // A flat series sits in the middle rather than on the floor.
  const y = low === high ? () => height / 2 : linear([low, high], [height - 4, 4]);
  const last = values.length - 1;
  const name = `${label}: ${formatValue(values[0] ?? 0)} to ${formatValue(values[last] ?? 0)}, low ${formatValue(low)}, high ${formatValue(high)}`;
  return (
    <svg className="tr-sparkline" width={width} height={height} role="img" aria-label={name} focusable="false">
      <path className="tr-sparkline__line" d={values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(v)}`).join(" ")} stroke={slot(0)} />
      <circle cx={x(last)} cy={y(values[last] ?? 0)} r={2.5} fill={slot(0)} />
    </svg>
  );
}
