/** Axis ticks at 1, 2 or 5 × 10ⁿ steps that cover [min, max] in about `count` intervals. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) {
    if (min === 0) return [0, 1];
    const spread = Math.abs(min);
    [min, max] = [min - spread, max + spread];
  }
  const raw = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  const step = (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * power;
  // Round away float noise (0.2 * 3 = 0.6000000000000001) at the step's own precision.
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  const first = Math.floor(min / step);
  const last = Math.ceil(max / step);
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toFixed(decimals)));
}

/** A linear scale from a value domain onto a pixel range. An empty domain maps to the range start. */
export function linear([d0, d1]: [number, number], [r0, r1]: [number, number]): (value: number) => number {
  if (d0 === d1) return () => r0;
  return (value) => r0 + ((value - d0) / (d1 - d0)) * (r1 - r0);
}

/** Indices of at most `max` labels out of `count`, evenly spaced, first and last always included. */
export function pickLabels(count: number, max: number): number[] {
  if (count <= max) return Array.from({ length: count }, (_, i) => i);
  const slots = Math.max(2, max);
  const every = Math.ceil((count - 1) / (slots - 1));
  const picked: number[] = [];
  for (let i = 0; i < count - 1; i += every) picked.push(i);
  // Drop the last regular label when it would crowd the final one.
  if (picked.length > 1 && count - 1 - (picked.at(-1) ?? 0) < every / 2) picked.pop();
  picked.push(count - 1);
  return picked;
}
