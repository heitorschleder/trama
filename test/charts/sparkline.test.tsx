import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sparkline } from "../../src/charts/Sparkline";
import { formatMinor } from "../../src/money";

describe("Sparkline", () => {
  it("is an image whose name carries the numbers", () => {
    render(<Sparkline label="Volume, last 7 days" values={[1200, 900, 3000, 2500]} formatValue={(v) => formatMinor(v, "BRL")} />);
    const img = screen.getByRole("img", { name: "Volume, last 7 days: R$ 12,00 to R$ 25,00, low R$ 9,00, high R$ 30,00" });
    expect(img.querySelector("path.tr-sparkline__line")).not.toBeNull();
    expect(img.querySelectorAll("circle")).toHaveLength(1);
  });

  it("draws nothing for fewer than two values", () => {
    const { container } = render(<Sparkline label="Volume" values={[5]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("draws a flat series without NaN", () => {
    const { container } = render(<Sparkline label="Volume" values={[0, 0, 0]} />);
    expect(container.innerHTML).not.toContain("NaN");
  });
});
