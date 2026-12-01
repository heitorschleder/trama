import { render, screen } from "@testing-library/react";
import { CreditCard } from "lucide-react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { Avatar, initials } from "../../src/components/Avatar";
import { NavItem } from "../../src/components/NavItem";

function RouterLink({ href, className, children, ...rest }: { href: string; className?: string; children?: ReactNode; "aria-current"?: "page" }) {
  return (
    <a href={href} className={className} data-router="fake" {...rest}>
      {children}
    </a>
  );
}

describe("NavItem", () => {
  it("is a link with a hidden icon and its label, not current by default", () => {
    const { container } = render(<NavItem href="/payments" label="Payments" icon={CreditCard} />);
    const link = screen.getByRole("link", { name: "Payments" });
    expect(link).toHaveAttribute("href", "/payments");
    expect(link).toHaveClass("tr-nav-item");
    expect(link).not.toHaveAttribute("aria-current");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("marks the current page, also through a router's link component", () => {
    render(<NavItem href="/payments" label="Payments" icon={CreditCard} active linkAs={RouterLink} />);
    const link = screen.getByRole("link", { name: "Payments" });
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveAttribute("data-router", "fake");
  });
});

function DroppingLink({ href, className, children }: { href: string; className?: string; children?: ReactNode }) {
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

describe("NavItem with a link wrapper that drops aria-current", () => {
  it("still shows the current entry through its class", () => {
    render(<NavItem href="/payments" label="Payments" icon={CreditCard} active linkAs={DroppingLink} />);
    expect(screen.getByRole("link", { name: "Payments" })).toHaveClass("tr-nav-item", "tr-nav-item--active");
  });
});

describe("initials", () => {
  it("keeps the accent of decomposed (NFD) names", () => {
    expect(initials("Élio Ramos".normalize("NFD"))).toBe("ÉR");
  });

  it.each([
    ["Maria da Silva", "MS"],
    ["joão", "J"],
    ["  élio   ramos ", "ÉR"],
    ["", "?"],
    ["   ", "?"],
    ["Livraria Aurora (sample)", "LA"],
    ["Café 24h", "C2"],
    ["(sample)", "?"],
  ])("%j → %s", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

describe("Avatar", () => {
  it("is an image named after the person, showing their initials", () => {
    render(<Avatar name="Ana Lima" size="lg" />);
    const avatar = screen.getByRole("img", { name: "Ana Lima" });
    expect(avatar).toHaveTextContent("AL");
    expect(avatar).toHaveClass("tr-avatar", "tr-avatar--lg");
  });

  it("is hidden when the name is already shown next to it", () => {
    const { container } = render(<Avatar name="Ana Lima" decorative />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstChild).toHaveClass("tr-avatar--md");
  });

  it("still has a name when the person has none", () => {
    render(<Avatar name="  " />);
    expect(screen.getByRole("img", { name: "Unknown" })).toHaveTextContent("?");
  });
});
