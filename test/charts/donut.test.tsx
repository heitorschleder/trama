import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Donut } from "../../src/charts/Donut";

describe("Donut", () => {
  it("draws a segment per slice with name, value and share in the legend, and the total inside", () => {
    const { container } = render(<Donut title="Payment methods" data={[{ label: "Pix", value: 75 }, { label: "Card", value: 25 }]} />);
    expect(screen.getByRole("figure", { name: "Payment methods" })).toBeInTheDocument();
    expect(container.querySelectorAll(".tr-chart__segment")).toHaveLength(2);
    const legend = container.querySelector(".tr-chart__legend") as HTMLElement;
    expect(legend).toHaveTextContent("Pix75 · 75,0 %");
    expect(legend).toHaveTextContent("Card25 · 25,0 %");
    expect(container.querySelector(".tr-chart__center")).toHaveTextContent("100Total");
  });

  it("folds everything past the third largest slice into Other", () => {
    const data = [1, 2, 3, 40, 30, 20].map((value, i) => ({ label: `S${i}`, value }));
    const { container } = render(<Donut title="Reasons" data={data} />);
    expect(container.querySelectorAll(".tr-chart__segment")).toHaveLength(4);
    const legend = within(container.querySelector(".tr-chart__legend") as HTMLElement);
    expect(legend.getByText("S3")).toBeInTheDocument();
    expect(legend.getByText("Other")).toBeInTheDocument();
    expect(legend.getByText("6 · 6,3 %")).toBeInTheDocument();
  });

  it("keeps four slices as they are", () => {
    const data = [4, 3, 2, 1].map((value, i) => ({ label: `S${i}`, value }));
    const { container } = render(<Donut title="Four" data={data} />);
    expect(container.querySelectorAll(".tr-chart__segment")).toHaveLength(4);
    expect(screen.queryByText("Other")).toBeNull();
  });

  it("draws a single slice as a full ring", () => {
    const { container } = render(<Donut title="Methods" data={[{ label: "Pix", value: 9 }, { label: "Card", value: 0 }]} />);
    const segments = container.querySelectorAll(".tr-chart__segment");
    expect(segments).toHaveLength(1);
    expect(segments[0]?.getAttribute("d")).toMatch(/A/);
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("reads each slice with the keyboard and lists them in a table", async () => {
    const user = userEvent.setup();
    const { container } = render(<Donut title="Payment methods" xLabel="Method" data={[{ label: "Pix", value: 75 }, { label: "Card", value: 25 }]} />);
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(container.querySelector(".tr-chart__tooltip")).toHaveTextContent("Card25 · 25,0 %");
    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent("Card: 25, 25,0 %");
    const rows = within(screen.getByRole("table", { name: "Payment methods" })).getAllByRole("row");
    expect(rows.map((r) => r.textContent)).toEqual(["MethodValueShare", "Pix7575,0 %", "Card2525,0 %"]);
  });

  it("says when there is nothing to show", () => {
    render(<Donut title="Methods" data={[{ label: "Pix", value: 0 }]} empty="No payments yet." />);
    expect(screen.getByText("No payments yet.")).toBeInTheDocument();
  });
});
