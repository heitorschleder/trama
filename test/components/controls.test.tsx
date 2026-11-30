import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, buttonClass } from "../../src/components/Button";
import { Field } from "../../src/components/Field";
import { Input, Select, Textarea } from "../../src/components/Input";
import { SubmitButton } from "../../src/components/SubmitButton";
import { Table } from "../../src/components/Table";

describe("Button", () => {
  it("is a plain button by default, so it never submits a form by accident", () => {
    render(<Button>Cancel</Button>);
    const button = screen.getByRole("button", { name: "Cancel" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("tr-button", "tr-button--secondary");
  });

  it("applies the variant and passes native props through", async () => {
    const onClick = vi.fn();
    render(
      <Button variant="danger" onClick={onClick} className="extra" aria-describedby="why">
        Revoke
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Revoke" });
    expect(button).toHaveClass("tr-button", "tr-button--danger", "extra");
    expect(button).toHaveAttribute("aria-describedby", "why");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("gives links the button look through buttonClass", () => {
    expect(buttonClass()).toBe("tr-button tr-button--secondary");
    expect(buttonClass("primary")).toBe("tr-button tr-button--primary");
  });
});

describe("SubmitButton", () => {
  it("is disabled and shows the pending label while the action runs, so one click sends one request", async () => {
    const user = userEvent.setup();
    let finish: () => void = () => undefined;
    const action = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(
      <form action={action}>
        <SubmitButton pendingLabel="Refunding…">Refund</SubmitButton>
      </form>,
    );

    await user.click(screen.getByRole("button", { name: "Refund" }));
    const pending = await screen.findByRole("button", { name: "Refunding…" });
    expect(pending).toBeDisabled();
    await user.click(pending);
    expect(action).toHaveBeenCalledOnce();

    await act(async () => finish());
    expect(await screen.findByRole("button", { name: "Refund" })).toBeEnabled();
  });

  it("uses the accessible label only when idle", () => {
    render(
      <form>
        <SubmitButton pendingLabel="Removing…" ariaLabel="Remove endpoint https://shop.example/hooks" variant="danger">
          Remove
        </SubmitButton>
      </form>,
    );
    const button = screen.getByRole("button", { name: "Remove endpoint https://shop.example/hooks" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toHaveClass("tr-button--danger");
  });
});

describe("Field", () => {
  it("labels the control and wires hint and error for assistive tech", () => {
    render(
      <Field id="amount" label="Amount" hint="In reais, e.g. 20,00" error="Enter an amount.">
        {(control) => <Input {...control} name="amount" />}
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Amount" });
    expect(input).toHaveAttribute("id", "amount");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "amount-hint amount-error");
    expect(input).toHaveAccessibleDescription("In reais, e.g. 20,00 Enter an amount.");
    expect(screen.getByText("Enter an amount.")).toHaveAttribute("id", "amount-error");
  });

  it("does not mark a valid control invalid", () => {
    render(
      <Field id="title" label="Title" hint="Shown to shoppers">
        {(control) => <Input {...control} />}
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Title" });
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).toHaveAttribute("aria-describedby", "title-hint");
  });

  it("adds no description when there is neither hint nor error", () => {
    render(<Field id="sku" label="SKU">{(control) => <Input {...control} />}</Field>);
    expect(screen.getByRole("textbox", { name: "SKU" })).not.toHaveAttribute("aria-describedby");
  });
});

describe("Input, Textarea, Select", () => {
  it("add the input class and keep the caller's props", () => {
    render(
      <>
        <Input aria-label="Search" className="tr-mono" defaultValue="pix" />
        <Textarea aria-label="Description" rows={4} />
        <Select aria-label="Status" defaultValue="paid">
          <option value="paid">Paid</option>
        </Select>
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveClass("tr-input", "tr-mono");
    expect(screen.getByRole("textbox", { name: "Description" })).toHaveAttribute("rows", "4");
    expect(screen.getByRole("combobox", { name: "Status" })).toHaveClass("tr-input");
  });
});

describe("Table", () => {
  it("wraps the table in a named, keyboard-scrollable region", () => {
    render(
      <Table label="Payments">
        <tbody>
          <tr>
            <td>pay_1</td>
          </tr>
        </tbody>
      </Table>,
    );
    const region = screen.getByRole("region", { name: "Payments" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region.querySelector("table")).toHaveClass("tr-table");
  });

  it("is a plain wrapper without a label", () => {
    const { container } = render(
      <Table>
        <tbody>
          <tr>
            <td>x</td>
          </tr>
        </tbody>
      </Table>,
    );
    expect(screen.queryByRole("region")).toBeNull();
    expect(container.firstElementChild).toHaveClass("tr-table-wrap");
  });
});
