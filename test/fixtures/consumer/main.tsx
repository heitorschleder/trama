// Type-checks against the packed tarball, the way an app would see the package.
import { Field, Input, PageHeader, StatusBadge, type LinkLike, type Tone } from "@heitorschleder/trama";
import type { ReactNode } from "react";

const RouterLink: LinkLike = ({ href, children }: { href: string; children?: ReactNode }) => <a href={href}>{children}</a>;
const tone: Tone = "success";

export const page = (
  <>
    <PageHeader title="Payments" back={{ href: "/", label: "Home" }} linkAs={RouterLink} badge={<StatusBadge label="Captured" tone={tone} />} />
    <Field id="amount" label="Amount" error="Enter an amount.">
      {(control) => <Input {...control} name="amount" />}
    </Field>
  </>
);
