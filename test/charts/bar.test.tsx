import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BarChart } from "../../src/charts/BarChart";

const REASONS = [
  { label: "Insufficient funds", value: 14 },
  { label: "Suspected fraud", value: 6 },
  { label: "Card expired", value: 3 },
];

describe("BarChart", () => {
  it("draws one bar per item with value ticks and thinned category labels", () => {
    const { container } = render(<BarChart title="Declines per day" data={REASONS} />);
    expect(screen.getByRole("figure", { name: "Declines per day" })).toBeInTheDocument();
    expect(container.querySelectorAll(".tr-chart__bar")).toHaveLength(3);
    const ticks = [...container.querySelectorAll(".tr-chart__tick")].map((t) => t.textContent);
    expect(ticks).toContain("0");
    expect(ticks).toContain("Insufficient funds");
  });

  it("lays long category names above horizontal bars, each with its value", () => {
    const { container } = render(<BarChart title="Decline reasons" data={REASONS} layout="horizontal" />);
    const svg = container.querySelector("svg") as SVGElement;
    for (const { label } of REASONS) expect(within(svg as unknown as HTMLElement).getByText(label)).toBeInTheDocument();
    expect(within(svg as unknown as HTMLElement).getByText("14")).toBeInTheDocument();
    expect(svg).toHaveAttribute("height", String(3 * 36 + 4));
  });

  it("reads each bar with the keyboard and lists every value in a table", async () => {
    const user = userEvent.setup();
    const { container } = render(<BarChart title="Decline reasons" data={REASONS} xLabel="Reason" />);
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(container.querySelector(".tr-chart__tooltip")).toHaveTextContent("Suspected fraud6");
    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent("Suspected fraud: 6");
    const rows = within(screen.getByRole("table", { name: "Decline reasons" })).getAllByRole("row");
    expect(rows.map((r) => r.textContent)).toEqual(["ReasonValue", "Insufficient funds14", "Suspected fraud6", "Card expired3"]);
  });

  it("marks the active bar", async () => {
    const user = userEvent.setup();
    const { container } = render(<BarChart title="Decline reasons" data={REASONS} />);
    await user.tab();
    await user.keyboard("{End}");
    const bars = container.querySelectorAll(".tr-chart__bar");
    expect(bars[2]).toHaveClass("tr-chart__bar--active");
    expect(bars[0]).not.toHaveClass("tr-chart__bar--active");
  });

  it("formats value ticks apart from values when asked", () => {
    const { container } = render(<BarChart title="Declines" data={REASONS} tickFormat={(v) => `${v} un.`} />);
    const ticks = [...container.querySelectorAll(".tr-chart__tick")].map((t) => t.textContent);
    expect(ticks).toContain("0 un.");
  });

  it("keeps the first and last category labels inside the plot", () => {
    const { container } = render(<BarChart title="Per day" data={REASONS} />);
    const labels = [...container.querySelectorAll("text.tr-chart__tick")].filter((t) => REASONS.some((r) => r.label === t.textContent));
    expect(labels[0]).toHaveAttribute("text-anchor", "start");
    expect(labels.at(-1)).toHaveAttribute("text-anchor", "end");
  });

  it("says when there is nothing to plot", () => {
    render(<BarChart title="Decline reasons" data={[]} empty="No declines in this range." />);
    expect(screen.getByText("No declines in this range.")).toBeInTheDocument();
  });

  it.each(["vertical", "horizontal"] as const)("draws zeros and negatives without NaN (%s)", (layout) => {
    const { container } = render(<BarChart title="Net" layout={layout} data={[{ label: "a", value: 0 }, { label: "b", value: -3 }, { label: "c", value: 0 }]} />);
    expect(container.innerHTML).not.toContain("NaN");
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
