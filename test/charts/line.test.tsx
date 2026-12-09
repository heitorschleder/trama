import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LineChart } from "../../src/charts/LineChart";
import { formatMinor } from "../../src/money";

const LABELS = ["1 Dec", "2 Dec", "3 Dec"];
const money = (v: number) => formatMinor(v, "BRL");

describe("LineChart", () => {
  it("is a figure named by its title, one line per series, axis ticks formatted", () => {
    const { container } = render(
      <LineChart title="Volume per day" description="Captured payments, sample data" labels={LABELS} series={[{ name: "Volume", values: [12000, 30000, 18000] }]} formatValue={money} yLabel="BRL" />,
    );
    expect(screen.getByRole("figure", { name: "Volume per day" })).toBeInTheDocument();
    expect(screen.getByText("Captured payments, sample data")).toBeInTheDocument();
    expect(container.querySelectorAll("path.tr-chart__line")).toHaveLength(1);
    const ticks = [...container.querySelectorAll(".tr-chart__tick")].map((t) => t.textContent);
    expect(ticks).toContain("R$ 0,00");
    expect(ticks).toContain("1 Dec");
    expect(ticks).toContain("3 Dec");
    expect(screen.getByText("BRL")).toBeInTheDocument();
    // One series: no legend, the title names it.
    expect(container.querySelector(".tr-chart__legend")).toBeNull();
  });

  it("names several series in a legend, dashing every line after the first", () => {
    const { container } = render(
      <LineChart title="Conversations" labels={LABELS} series={[{ name: "Bot", values: [1, 2, 3] }, { name: "Handed off", values: [0, 1, 1] }]} />,
    );
    const legend = container.querySelector(".tr-chart__legend") as HTMLElement;
    expect(within(legend).getByText("Bot")).toBeInTheDocument();
    expect(within(legend).getByText("Handed off")).toBeInTheDocument();
    const lines = container.querySelectorAll("path.tr-chart__line");
    expect(lines[0]).not.toHaveAttribute("stroke-dasharray");
    expect(lines[1]).toHaveAttribute("stroke-dasharray");
  });

  it("has every value in a table for screen readers", () => {
    render(<LineChart title="Volume per day" labels={LABELS} xLabel="Day" series={[{ name: "Volume", values: [12000, 30000, 18000] }]} formatValue={money} />);
    const table = screen.getByRole("table", { name: "Volume per day" });
    const rows = within(table).getAllByRole("row");
    expect(rows.map((r) => r.textContent)).toEqual(["DayVolume", "1 DecR$ 120,00", "2 DecR$ 300,00", "3 DecR$ 180,00"]);
  });

  it("reads one point at a time with the arrow keys", async () => {
    const user = userEvent.setup();
    const { container } = render(<LineChart title="Volume per day" labels={LABELS} series={[{ name: "Volume", values: [12000, 30000, 18000] }]} formatValue={money} />);
    const plot = screen.getByRole("img", { name: /Volume per day/ });
    expect(plot).toHaveAttribute("tabindex", "0");
    await user.tab();
    expect(plot).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    const tooltip = () => container.querySelector(".tr-chart__tooltip");
    expect(tooltip()).toHaveTextContent("1 Dec");
    expect(tooltip()).toHaveTextContent("R$ 120,00");
    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent("1 Dec: Volume R$ 120,00");
    await user.keyboard("{ArrowRight}");
    expect(tooltip()).toHaveTextContent("2 Dec");
    await user.keyboard("{End}");
    expect(tooltip()).toHaveTextContent("3 Dec");
    await user.keyboard("{ArrowRight}");
    expect(tooltip()).toHaveTextContent("3 Dec");
    await user.keyboard("{Home}");
    expect(tooltip()).toHaveTextContent("1 Dec");
    await user.keyboard("{Escape}");
    expect(tooltip()).toBeNull();
  });

  it("follows the pointer and hides when it leaves", () => {
    const { container } = render(<LineChart title="Volume" labels={LABELS} series={[{ name: "Volume", values: [1, 2, 3] }]} />);
    const plot = screen.getByRole("img", { name: /Volume/ });
    fireEvent.pointerMove(plot, { clientX: 10_000, clientY: 50 });
    expect(container.querySelector(".tr-chart__tooltip")).toHaveTextContent("3 Dec");
    fireEvent.pointerLeave(plot);
    expect(container.querySelector(".tr-chart__tooltip")).toBeNull();
  });

  it("formats axis ticks apart from values when asked", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LineChart title="Volume" labels={LABELS} series={[{ name: "Volume", values: [12000, 30000, 18000] }]} formatValue={money} tickFormat={(v) => `R$ ${v / 100}`} />,
    );
    const ticks = [...container.querySelectorAll(".tr-chart__tick")].map((t) => t.textContent);
    expect(ticks).toContain("R$ 100");
    expect(ticks).not.toContain("R$ 100,00");
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(container.querySelector(".tr-chart__tooltip")).toHaveTextContent("R$ 120,00");
  });

  it("says when there is nothing to plot", () => {
    const { container } = render(<LineChart title="Volume" labels={[]} series={[{ name: "Volume", values: [] }]} empty="No payments in this range." />);
    expect(screen.getByText("No payments in this range.")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
  });

  it.each([
    ["one point", ["1 Dec"], [500]],
    ["all zeros", LABELS, [0, 0, 0]],
    ["negative values", LABELS, [-200, 100, 50]],
  ])("draws %s without NaN", (_case, labels, values) => {
    const { container } = render(<LineChart title="Net" labels={labels} series={[{ name: "Net", values }]} />);
    expect(container.querySelector("svg")).not.toBeNull();
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("leaves gaps where a series has no value, and says so", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LineChart title="Month" labels={["1", "2", "3", "4"]} series={[{ name: "This month", values: [5, Number.NaN, 7] }, { name: "Last month", values: [4, 4, 4, 4] }]} />,
    );
    const path = container.querySelector("path.tr-chart__line")?.getAttribute("d") ?? "";
    expect(path.match(/M/g)).toHaveLength(2);
    expect(path.match(/L/g) ?? []).toHaveLength(0);
    const rows = within(screen.getByRole("table", { name: "Month" })).getAllByRole("row");
    expect(rows[2]?.textContent).toBe("2No data4");
    expect(rows[4]?.textContent).toBe("4No data4");
    await user.tab();
    await user.keyboard("{End}");
    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent("4: This month no data, Last month 4");
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("keeps the tooltip inside the plot at both ends", async () => {
    const user = userEvent.setup();
    const { container } = render(<LineChart title="Volume" labels={LABELS} series={[{ name: "Volume", values: [1, 2, 3] }]} />);
    await user.tab();
    await user.keyboard("{Home}");
    const tooltip = () => container.querySelector(".tr-chart__tooltip");
    expect(tooltip()).toHaveClass("tr-chart__tooltip--start");
    await user.keyboard("{ArrowRight}");
    expect(tooltip()).not.toHaveClass("tr-chart__tooltip--start");
    expect(tooltip()).not.toHaveClass("tr-chart__tooltip--end");
    await user.keyboard("{End}");
    expect(tooltip()).toHaveClass("tr-chart__tooltip--end");
  });

  it("measures its width once data arrives after an empty first render", () => {
    const observers: { callback: ResizeObserverCallback; targets: Element[] }[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        targets: Element[] = [];
        constructor(public callback: ResizeObserverCallback) {
          observers.push(this);
        }
        observe(target: Element) {
          this.targets.push(target);
        }
        disconnect() {}
        unobserve() {}
      },
    );
    const { container, rerender } = render(<LineChart title="Volume" labels={[]} series={[{ name: "Volume", values: [] }]} />);
    rerender(<LineChart title="Volume" labels={LABELS} series={[{ name: "Volume", values: [1, 2, 3] }]} />);
    const plot = container.querySelector(".tr-chart__plot");
    const observer = observers.find((o) => o.targets.includes(plot as Element));
    expect(observer).toBeDefined();
    act(() => observer?.callback([{ contentRect: { width: 358 } } as ResizeObserverEntry], {} as ResizeObserver));
    expect(container.querySelector("svg")).toHaveAttribute("width", "358");
  });

  it("takes at most four series", () => {
    const series = [1, 2, 3, 4, 5].map((n) => ({ name: `S${n}`, values: [n] }));
    expect(() => render(<LineChart title="Too many" labels={["a"]} series={series} />)).toThrow("LineChart takes at most 4 series");
  });
});

afterEach(() => vi.unstubAllGlobals());
