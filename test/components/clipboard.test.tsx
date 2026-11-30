import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "../../src/components/CopyButton";
import { SecretReveal } from "../../src/components/SecretReveal";

function setClipboard(value: Clipboard | undefined) {
  Object.defineProperty(navigator, "clipboard", { value, configurable: true });
}

afterEach(() => vi.restoreAllMocks());

describe("CopyButton", () => {
  it("copies the value and says so", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText } as unknown as Clipboard);
    render(<CopyButton value="00020126pix" label="Copy Pix code" />);
    await user.click(screen.getByRole("button", { name: "Copy Pix code" }));
    expect(writeText).toHaveBeenCalledWith("00020126pix");
    expect(screen.getByRole("button")).toHaveTextContent("Copied");
  });

  it("tells the user to select the text when the browser refuses", async () => {
    const user = userEvent.setup();
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error("denied")) } as unknown as Clipboard);
    render(<CopyButton value="x" />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(screen.getByRole("button")).toHaveTextContent("Copy failed — select the text");
  });

  it("tells the user to select the text when there is no clipboard (insecure context)", async () => {
    const user = userEvent.setup();
    setClipboard(undefined);
    render(<CopyButton value="x" />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(screen.getByRole("button")).toHaveTextContent("Copy failed — select the text");
  });
});

describe("SecretReveal", () => {
  it("shows the secret once with a copy button and a warning", () => {
    render(<SecretReveal title="New API key" secret="sk_test_123" />);
    const region = screen.getByRole("status");
    expect(region).toHaveTextContent("New API key");
    expect(region).toHaveTextContent("sk_test_123");
    expect(region).toHaveTextContent("Store it now. It is not shown again.");
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });
});
