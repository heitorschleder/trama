import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ColorSchemeToggle, colorSchemeScript } from "../../src/components/ColorSchemeToggle";

const KEY = "trama-color-scheme";
const html = document.documentElement;

beforeEach(() => {
  localStorage.clear();
  html.removeAttribute("data-color-scheme");
});

afterEach(() => vi.restoreAllMocks());

describe("ColorSchemeToggle", () => {
  it("offers System, Light and Dark in a labelled group, System by default", () => {
    render(<ColorSchemeToggle />);
    const group = screen.getByRole("group", { name: "Color scheme" });
    expect(group).toBeInTheDocument();
    for (const name of ["System", "Light", "Dark"]) expect(screen.getByRole("radio", { name })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
    expect(group.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(3);
  });

  it("starts from the stored choice", () => {
    localStorage.setItem(KEY, "dark");
    render(<ColorSchemeToggle label="Appearance" />);
    expect(screen.getByRole("group", { name: "Appearance" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
  });

  it("pins the scheme on <html> and remembers it; System clears both", async () => {
    const user = userEvent.setup();
    render(<ColorSchemeToggle />);
    await user.click(screen.getByRole("radio", { name: "Dark" }));
    expect(html).toHaveAttribute("data-color-scheme", "dark");
    expect(localStorage.getItem(KEY)).toBe("dark");

    await user.click(screen.getByRole("radio", { name: "Light" }));
    expect(html).toHaveAttribute("data-color-scheme", "light");
    expect(localStorage.getItem(KEY)).toBe("light");

    await user.click(screen.getByRole("radio", { name: "System" }));
    expect(html).not.toHaveAttribute("data-color-scheme");
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("still switches when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const user = userEvent.setup();
    render(<ColorSchemeToggle />);
    await user.click(screen.getByRole("radio", { name: "Dark" }));
    expect(html).toHaveAttribute("data-color-scheme", "dark");
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
  });
});

describe("colorSchemeScript", () => {
  const run = () => new Function(colorSchemeScript)();

  it("applies the stored choice before the page paints", () => {
    localStorage.setItem(KEY, "light");
    run();
    expect(html).toHaveAttribute("data-color-scheme", "light");
  });

  it("ignores anything that is not light or dark", () => {
    localStorage.setItem(KEY, "purple");
    run();
    expect(html).not.toHaveAttribute("data-color-scheme");
  });

  it("does not throw when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(run).not.toThrow();
    expect(html).not.toHaveAttribute("data-color-scheme");
  });
});
