import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { Inbox, Truck, Wallet } from "lucide-react";
import { EmptyState } from "../../src/components/EmptyState";
import { Icon } from "../../src/components/Icon";
import { LoadError } from "../../src/components/LoadError";
import { Money } from "../../src/components/Money";
import { Notice } from "../../src/components/Notice";
import { PageHeader } from "../../src/components/PageHeader";
import { Pager } from "../../src/components/Pager";
import { SandboxTag } from "../../src/components/SandboxTag";
import { StatCard } from "../../src/components/StatCard";
import { StatusBadge } from "../../src/components/StatusBadge";

describe("Icon", () => {
  it("is hidden from assistive tech when it has no label", () => {
    const { container } = render(<Icon icon={Truck} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg).toHaveClass("tr-icon", "tr-icon--md");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("is an image with the given name when labelled", () => {
    render(<Icon icon={Truck} label="Shipped" size="lg" />);
    const img = screen.getByRole("img", { name: "Shipped" });
    expect(img).not.toHaveAttribute("aria-hidden");
    expect(img).toHaveClass("tr-icon", "tr-icon--lg");
  });
});

describe("StatusBadge", () => {
  it.each([
    ["success", "lucide-circle-check"],
    ["warning", "lucide-triangle-alert"],
    ["danger", "lucide-circle-x"],
    ["info", "lucide-info"],
    ["neutral", "lucide-circle-dashed"],
  ] as const)("renders the %s tone with its label and a hidden icon", (tone, iconClass) => {
    const { container } = render(<StatusBadge label="Captured" tone={tone} />);
    const badge = screen.getByText("Captured").closest(".tr-badge");
    expect(badge).toHaveClass("tr-badge", `tr-badge--${tone}`);
    expect(badge).toHaveTextContent("Captured");
    const icons = container.querySelectorAll("svg.tr-icon");
    expect(icons).toHaveLength(1);
    expect(icons[0]).toHaveClass(iconClass);
    expect(icons[0]).toHaveAttribute("aria-hidden", "true");
  });

  it("takes a specific icon for the status", () => {
    const { container } = render(<StatusBadge label="Shipped" tone="info" icon={Truck} />);
    expect(container.querySelector("svg")).toHaveClass("lucide-truck");
  });
});

describe("Notice", () => {
  it("announces errors immediately", () => {
    render(<Notice tone="error">Refund refused</Notice>);
    expect(screen.getByRole("alert")).toHaveTextContent("Refund refused");
  });

  it.each(["success", "info"] as const)("announces %s politely", (tone) => {
    render(<Notice tone={tone}>Saved</Notice>);
    expect(screen.getByRole("status")).toHaveClass("tr-notice", `tr-notice--${tone}`);
  });
});

describe("EmptyState", () => {
  it("says what is missing and how to proceed", () => {
    render(<EmptyState title="No payments yet">Create one with the API.</EmptyState>);
    expect(screen.getByText("No payments yet")).toBeInTheDocument();
    expect(screen.getByText("Create one with the API.")).toBeInTheDocument();
  });

  it("has no icon or action unless given", () => {
    const { container } = render(<EmptyState title="No payments yet">Create one with the API.</EmptyState>);
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector(".tr-empty__action")).toBeNull();
  });

  it("shows a hidden icon and the action that fills it", () => {
    const { container } = render(
      <EmptyState title="No webhook endpoints yet" icon={Inbox} action={<button type="button">Add endpoint</button>}>
        Add an HTTPS endpoint to receive payment events.
      </EmptyState>,
    );
    expect(container.querySelector("svg.lucide-inbox")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Add endpoint" }).closest(".tr-empty__action")).not.toBeNull();
  });
});

describe("StatCard", () => {
  it("shows the label, the value and the delta as text", () => {
    const { container } = render(
      <StatCard label="Volume today" value="R$ 3.500,00" icon={Wallet} delta={{ text: "+12% vs yesterday", trend: "up", tone: "positive" }} />,
    );
    expect(screen.getByText("Volume today")).toBeInTheDocument();
    expect(screen.getByText("R$ 3.500,00")).toHaveClass("tr-stat__value", "tr-num");
    const delta = screen.getByText("+12% vs yesterday").closest(".tr-stat__delta");
    expect(delta).toHaveClass("tr-stat__delta--positive");
    expect(delta?.querySelector("svg")).toHaveClass("lucide-arrow-up-right");
    expect(container.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(2);
  });

  it("marks a rise that is bad news as negative and defaults the tone to neutral", () => {
    render(
      <>
        <StatCard label="Refunds" value="4" delta={{ text: "+3 vs yesterday", trend: "up", tone: "negative" }} />
        <StatCard label="Approval rate" value="92%" delta={{ text: "No change", trend: "flat" }} />
      </>,
    );
    expect(screen.getByText("+3 vs yesterday").closest(".tr-stat__delta")).toHaveClass("tr-stat__delta--negative");
    const flat = screen.getByText("No change").closest(".tr-stat__delta");
    expect(flat).toHaveClass("tr-stat__delta--neutral");
    expect(flat?.querySelector("svg")).toHaveClass("lucide-arrow-right");
  });

  it("has no delta line without a delta", () => {
    const { container } = render(<StatCard label="Payments" value="12" />);
    expect(container.querySelector(".tr-stat__delta")).toBeNull();
  });
});

describe("SandboxTag", () => {
  it("shows the environment and explains it to every user, not only on hover", () => {
    render(<SandboxTag description="No real money moves" />);
    const tag = screen.getByText("Sandbox");
    expect(tag.closest(".tr-sandbox")).toHaveAttribute("title", "No real money moves");
    expect(screen.getByText("No real money moves")).toHaveClass("tr-visually-hidden");
  });
});

function FakeLink({ href, className, children }: { href: string; className?: string; children?: ReactNode }) {
  return (
    <a href={href} className={className} data-router="fake">
      {children}
    </a>
  );
}

describe("PageHeader", () => {
  it("renders the title as the page heading with badge and description", () => {
    render(<PageHeader title="Payments" badge={<StatusBadge label="Live" tone="info" />} description="Newest first" />);
    expect(screen.getByRole("heading", { level: 1, name: "Payments" })).toBeInTheDocument();
    expect(screen.getByText("Live")).toBeInTheDocument();
    expect(screen.getByText("Newest first")).toBeInTheDocument();
  });

  it("renders the back link with a plain anchor by default", () => {
    render(<PageHeader title="pay_1" back={{ href: "/payments", label: "Payments" }} />);
    expect(screen.getByRole("link", { name: "← Payments" })).toHaveAttribute("href", "/payments");
  });

  it("renders the back link with the router's link component", () => {
    render(<PageHeader title="pay_1" back={{ href: "/payments", label: "Payments" }} linkAs={FakeLink} />);
    expect(screen.getByRole("link", { name: "← Payments" })).toHaveAttribute("data-router", "fake");
  });

  it("renders actions passed as children", () => {
    render(
      <PageHeader title="API keys">
        <button type="button">Create key</button>
      </PageHeader>,
    );
    expect(screen.getByRole("button", { name: "Create key" })).toBeInTheDocument();
  });
});

describe("Pager", () => {
  it("renders nothing when there is no other page", () => {
    const { container } = render(<Pager />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders only the side that exists", () => {
    render(<Pager next={{ href: "/payments?startingAfter=pay_9", label: "Older payments" }} />);
    const nav = screen.getByRole("navigation", { name: "Pages" });
    expect(nav).toHaveTextContent("Older payments →");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("uses the given link component and label", () => {
    render(
      <Pager
        label="Order pages"
        previous={{ href: "/orders", label: "Newer orders" }}
        next={{ href: "/orders?page=3", label: "Older orders" }}
        linkAs={FakeLink}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Order pages" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← Newer orders" })).toHaveAttribute("data-router", "fake");
    expect(screen.getByRole("link", { name: "Older orders →" })).toHaveAttribute("href", "/orders?page=3");
  });
});

describe("Money", () => {
  it("formats minor units with tabular figures", () => {
    render(<Money minor={123456} currency="BRL" />);
    expect(screen.getByText("R$ 1.234,56")).toHaveClass("tr-num");
  });
});

describe("LoadError", () => {
  it("explains the failure and retries on request", async () => {
    const retry = vi.fn();
    render(
      <LoadError retry={retry}>
        Check that the <code>payments</code> container is up.
      </LoadError>,
    );
    expect(screen.getByRole("heading", { name: "This page could not load" })).toBeInTheDocument();
    expect(screen.getByText(/container is up/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("accepts block content without nesting paragraphs (invalid HTML, a hydration error in Next.js)", () => {
    const { container } = render(
      <LoadError retry={() => undefined}>
        <p>The payments service did not answer.</p>
        <p>Check that its container is up.</p>
      </LoadError>,
    );
    expect(container.querySelector("p p")).toBeNull();
    expect(screen.getByText("Check that its container is up.")).toBeVisible();
  });

  it("accepts a specific title", () => {
    render(
      <LoadError title="Orders are unavailable" retry={() => undefined}>
        Try again in a moment.
      </LoadError>,
    );
    expect(screen.getByRole("heading", { name: "Orders are unavailable" })).toBeInTheDocument();
  });
});
