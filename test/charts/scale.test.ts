import { describe, expect, it } from "vitest";
import { linear, niceTicks, pickLabels } from "../../src/charts/scale";

describe("niceTicks", () => {
  it("rounds to 1, 2 or 5 times a power of ten", () => {
    expect(niceTicks(0, 37)).toEqual([0, 10, 20, 30, 40]);
    expect(niceTicks(0, 120_000)).toEqual([0, 50_000, 100_000, 150_000]);
    expect(niceTicks(0, 0.8)).toEqual([0, 0.2, 0.4, 0.6, 0.8]);
  });

  it("gives an axis to all-zero data", () => {
    expect(niceTicks(0, 0)).toEqual([0, 1]);
  });

  it("covers negative values with equal steps", () => {
    const ticks = niceTicks(-5, 12);
    expect(ticks[0]).toBeLessThanOrEqual(-5);
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(12);
    const steps = new Set(ticks.slice(1).map((t, i) => t - (ticks[i] ?? 0)));
    expect(steps.size).toBe(1);
  });

  it("puts a constant value inside the axis", () => {
    const ticks = niceTicks(5, 5);
    expect(ticks[0]).toBeLessThan(5);
    expect(ticks.at(-1)).toBeGreaterThan(5);
  });
});

describe("linear", () => {
  it("maps a domain onto a range, inverted too", () => {
    expect(linear([0, 10], [100, 0])(5)).toBe(50);
    expect(linear([0, 10], [0, 200])(10)).toBe(200);
  });

  it("maps an empty domain to the start of the range", () => {
    expect(linear([3, 3], [10, 90])(3)).toBe(10);
  });
});

describe("pickLabels", () => {
  it("thins labels evenly and keeps the first and last", () => {
    const picked = pickLabels(30, 6);
    expect(picked.length).toBeLessThanOrEqual(6);
    expect(picked[0]).toBe(0);
    expect(picked.at(-1)).toBe(29);
  });

  it("never crowds the last label against the one before", () => {
    const picked = pickLabels(14, 11);
    const gaps = picked.slice(1).map((p, i) => p - (picked[i] ?? 0));
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(2);
    expect(picked.at(-1)).toBe(13);
  });

  it("keeps every label when they fit", () => {
    expect(pickLabels(3, 6)).toEqual([0, 1, 2]);
    expect(pickLabels(1, 6)).toEqual([0]);
    expect(pickLabels(0, 6)).toEqual([]);
  });
});
