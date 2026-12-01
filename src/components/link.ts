import type { ElementType, ReactNode } from "react";

/** Any component that renders a link from href: "a", Next.js Link, a router's Link. */
export type LinkLike = ElementType<{ href: string; className?: string; children?: ReactNode; "aria-current"?: "page" }>;

export type LinkTarget = { href: string; label: string };
