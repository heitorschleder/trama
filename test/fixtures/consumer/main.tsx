// Type-checks against the packed tarball, the way an app would see the package.
import {
  EmptyState,
  Field,
  Icon,
  Input,
  NavItem,
  PageHeader,
  StatCard,
  StatusBadge,
  type IconComponent,
  type LinkLike,
  type StatDelta,
  type Tone,
} from "@heitorschleder/trama";
import { CreditCard, Inbox, Truck } from "lucide-react";
import type { ReactNode } from "react";

const RouterLink: LinkLike = ({ href, children }: { href: string; children?: ReactNode }) => <a href={href}>{children}</a>;
const tone: Tone = "success";
const shipped: IconComponent = Truck;
const delta: StatDelta = { text: "+2 vs yesterday", trend: "up", tone: "negative" };

export const page = (
  <>
    <NavItem href="/payments" label="Payments" icon={CreditCard} active linkAs={RouterLink} />
    <PageHeader title="Payments" back={{ href: "/", label: "Home" }} linkAs={RouterLink} badge={<StatusBadge label="Captured" tone={tone} />} />
    <StatusBadge label="Shipped" tone="info" icon={shipped} />
    <StatCard label="Refunds today" value="2" delta={delta} />
    <Icon icon={Truck} label="Shipped" size="lg" />
    <EmptyState title="No payments yet" icon={Inbox} action={<button type="button">New payment</button>}>
      Create one with the API.
    </EmptyState>
    <Field id="amount" label="Amount" error="Enter an amount.">
      {(control) => <Input {...control} name="amount" />}
    </Field>
  </>
);
