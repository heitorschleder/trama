import {
  ArrowLeftRight,
  CreditCard,
  Inbox,
  KeyRound,
  LayoutDashboard,
  QrCode,
  ReceiptText,
  Truck,
  Webhook,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import {
  Avatar,
  BarChart,
  Button,
  ColorSchemeToggle,
  Donut,
  LineChart,
  Sparkline,
  CopyButton,
  EmptyState,
  Field,
  Icon,
  Input,
  LoadError,
  Money,
  NavItem,
  Notice,
  PageHeader,
  Pager,
  SandboxTag,
  SecretReveal,
  Select,
  StatCard,
  StatusBadge,
  SubmitButton,
  Table,
  Textarea,
  formatMinor,
  parseAmount,
  type StatDelta,
  type Tone,
} from "../src";
import { THEMES, isThemeName, type ThemeName } from "./themes";

type Method = "Pix" | "Card";

/** Sample rows for the table. Clearly sample data: names, ids and amounts are made up for this page. */
const SAMPLE_PAYMENTS: { id: string; customer: string; method: Method; status: string; tone: Tone; minor: number; day: string; created: string }[] = [
  { id: "pay_sample_01", customer: "Marina Duarte", method: "Pix", status: "Paid", tone: "success", minor: 12000, day: "29 Nov", created: "29 Nov 2026, 14:02" },
  { id: "pay_sample_02", customer: "Caio Fernandes", method: "Card", status: "Authorized", tone: "info", minor: 349990, day: "29 Nov", created: "29 Nov 2026, 13:47" },
  { id: "pay_sample_03", customer: "Lúcia Prado", method: "Card", status: "Partially refunded", tone: "warning", minor: 8550, day: "29 Nov", created: "29 Nov 2026, 11:15" },
  { id: "pay_sample_04", customer: "Otávio Reis", method: "Card", status: "Declined", tone: "danger", minor: 21000, day: "28 Nov", created: "28 Nov 2026, 22:30" },
  { id: "pay_sample_05", customer: "Bia", method: "Pix", status: "Expired", tone: "neutral", minor: 4500, day: "28 Nov", created: "28 Nov 2026, 18:09" },
  { id: "pay_sample_06", customer: "Renato Alves", method: "Pix", status: "Paid", tone: "success", minor: 62000, day: "28 Nov", created: "28 Nov 2026, 09:41" },
];

/**
 * Two sample weeks for the charts, clearly sample data: amounts in centavos per day, by method, and
 * decline counts by reason. Fixed numbers, so screenshots and tests see the same page every time.
 */
const SAMPLE_DAYS = ["16 Nov", "17 Nov", "18 Nov", "19 Nov", "20 Nov", "21 Nov", "22 Nov", "23 Nov", "24 Nov", "25 Nov", "26 Nov", "27 Nov", "28 Nov", "29 Nov"];
const SAMPLE_PIX = [182000, 164500, 210300, 198000, 241200, 305400, 288100, 176900, 190200, 226800, 219500, 262300, 318700, 296400];
const SAMPLE_CARD = [121500, 98400, 133200, 142900, 151000, 204700, 187300, 109800, 117600, 139100, 148200, 171600, 226400, 201900];
const SAMPLE_PAYMENTS_PER_DAY = [38, 31, 44, 42, 49, 63, 58, 35, 37, 46, 45, 52, 67, 61];
const SAMPLE_DECLINES = [
  { label: "Insufficient funds", value: 23 },
  { label: "Suspected fraud (antifraud rules)", value: 9 },
  { label: "Card expired", value: 6 },
  { label: "Issuer unavailable", value: 2 },
];
const brl = (minor: number) => formatMinor(minor, "BRL");
/** Axis ticks in whole reais: R$ 3.000 reads faster than R$ 3.000,00 at axis size. */
const brlShort = (minor: number) => `R$ ${new Intl.NumberFormat("pt-BR").format(Math.round(minor / 100))}`;

function Reports() {
  const total = SAMPLE_PIX.map((pix, i) => pix + (SAMPLE_CARD[i] ?? 0));
  return (
    <section className="tr-section" aria-labelledby="reports">
      <h2 id="reports">Reports</h2>
      <p className="tr-muted sp-intro">Sample data, 16–29 Nov. Focus a chart and use the arrow keys to read each point.</p>
      <div className="sp-charts">
        <div className="tr-panel sp-chart-wide">
          <LineChart
            title="Volume per day by method"
            description="Captured payments, in reais"
            labels={SAMPLE_DAYS}
            xLabel="Day"
            series={[
              { name: "Pix", values: SAMPLE_PIX },
              { name: "Card", values: SAMPLE_CARD },
            ]}
            formatValue={brl}
            tickFormat={brlShort}
          />
        </div>
        <div className="tr-panel">
          <BarChart title="Payments per day" data={SAMPLE_DAYS.map((label, i) => ({ label, value: SAMPLE_PAYMENTS_PER_DAY[i] ?? 0 }))} xLabel="Day" />
        </div>
        <div className="tr-panel">
          <Donut
            title="Method mix"
            description="Share of volume"
            xLabel="Method"
            data={[
              { label: "Pix", value: SAMPLE_PIX.reduce((a, b) => a + b, 0) },
              { label: "Card", value: SAMPLE_CARD.reduce((a, b) => a + b, 0) },
            ]}
            formatValue={brlShort}
          />
        </div>
        <div className="tr-panel">
          <BarChart title="Decline reasons" layout="horizontal" xLabel="Reason" data={SAMPLE_DECLINES} />
        </div>
        <div className="tr-panel">
          <BarChart title="Refunds" data={[]} empty="No refunds in this period." />
        </div>
        <div className="tr-panel sp-trend">
          <span className="tr-muted">Volume, 14 days</span>
          <Sparkline label="Volume, 16–29 Nov" values={total} formatValue={brl} />
        </div>
      </div>
    </section>
  );
}

const METHOD_ICONS: Record<Method, LucideIcon> = { Pix: QrCode, Card: CreditCard };

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "#overview", label: "Overview", icon: LayoutDashboard },
  { href: "#payments", label: "Payments", icon: ArrowLeftRight },
  { href: "#refunds", label: "Refunds", icon: ReceiptText },
  { href: "#keys", label: "API keys", icon: KeyRound },
  { href: "#webhooks", label: "Webhooks", icon: Webhook },
];

/** Summary figures computed from the sample rows: the last day against the one before. */
function summary() {
  const on = (day: string) => SAMPLE_PAYMENTS.filter((p) => p.day === day);
  const [today, before] = [on("29 Nov"), on("28 Nov")];
  const volume = (rows: typeof SAMPLE_PAYMENTS) => rows.filter((p) => p.tone !== "danger" && p.tone !== "neutral").reduce((sum, p) => sum + p.minor, 0);
  const declined = (rows: typeof SAMPLE_PAYMENTS) => rows.filter((p) => p.tone === "danger").length;
  const count = (now: number, then: number, goodWhenUp: boolean): StatDelta => {
    const diff = now - then;
    const trend = diff > 0 ? "up" : diff < 0 ? "down" : "flat";
    const tone = diff === 0 ? "neutral" : diff > 0 === goodWhenUp ? "positive" : "negative";
    return { text: diff === 0 ? "Same as 28 Nov" : `${diff > 0 ? "+" : "−"}${Math.abs(diff)} vs 28 Nov`, trend, tone };
  };
  return {
    volume: volume(today),
    volumeBefore: volume(before),
    payments: today.length,
    paymentsDelta: count(today.length, before.length, true),
    declined: declined(today),
    declinedDelta: count(declined(today), declined(before), false),
  };
}

function useTheme(): [ThemeName, (theme: ThemeName) => void] {
  const [theme, setTheme] = useState<ThemeName>(() => {
    const requested = new URLSearchParams(window.location.search).get("theme");
    return isThemeName(requested) ? requested : "vintem";
  });
  useEffect(() => {
    let style = document.getElementById("trama-theme");
    if (!style) {
      style = document.createElement("style");
      style.id = "trama-theme";
      document.head.append(style);
    }
    style.textContent = THEMES[theme];
    const url = new URL(window.location.href);
    url.searchParams.set("theme", theme);
    window.history.replaceState(null, "", url);
  }, [theme]);
  return [theme, setTheme];
}

const REFUNDABLE_MINOR = 12000;

type RefundState = {
  error?: string;
  done?: string;
  /** What was submitted, given back as defaultValue: React resets a form after its action runs. */
  values: { amount: string; reason: string; note: string };
};

const EMPTY: RefundState = { values: { amount: "", reason: "requested_by_customer", note: "" } };

/** Validates like the real refund form (format, then what is left); this page has no backend and says so. */
async function refund(_previous: RefundState, data: FormData): Promise<RefundState> {
  const values = {
    amount: String(data.get("amount") ?? ""),
    reason: String(data.get("reason") ?? ""),
    note: String(data.get("note") ?? ""),
  };
  const amount = parseAmount(values.amount);
  if (!amount.ok) return { error: amount.error, values };
  if (amount.minor > REFUNDABLE_MINOR) {
    return { error: `That is more than this payment has left: only ${formatMinor(REFUNDABLE_MINOR, "BRL")} is left.`, values };
  }
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return {
    done: `Specimen only: a refund of ${formatMinor(amount.minor, "BRL")} would be sent now. Nothing was sent.`,
    values: EMPTY.values,
  };
}

function RefundForm() {
  const [state, action] = useActionState(refund, EMPTY);
  return (
    <form action={action} className="sp-form" noValidate>
      {state.done && <Notice tone="success">{state.done}</Notice>}
      {state.error && <Notice tone="error">The refund was not sent. Check the amount below.</Notice>}
      <Field id="amount" label="Refund amount" hint={`Up to ${formatMinor(REFUNDABLE_MINOR, "BRL")} left on this payment.`} error={state.error}>
        {(control) => <Input {...control} name="amount" inputMode="decimal" autoComplete="off" defaultValue={state.values.amount} />}
      </Field>
      <Field id="reason" label="Reason">
        {(control) => (
          <Select {...control} name="reason" defaultValue={state.values.reason}>
            <option value="requested_by_customer">Requested by customer</option>
            <option value="duplicate">Duplicate charge</option>
            <option value="fraudulent">Fraudulent</option>
          </Select>
        )}
      </Field>
      <Field id="note" label="Internal note" hint="Optional. Only your team sees it.">
        {(control) => <Textarea {...control} name="note" rows={3} defaultValue={state.values.note} />}
      </Field>
      <div>
        <SubmitButton pendingLabel="Refunding…">Refund</SubmitButton>
      </div>
    </form>
  );
}

export function Specimen() {
  const [theme, setTheme] = useTheme();
  const [retries, setRetries] = useState(0);
  const stats = summary();

  return (
    <>
      <header className="sp-bar">
        <strong>Trama component specimen</strong>
        <SandboxTag description="Sample data on this page; nothing is sent anywhere" />
        <ColorSchemeToggle />
        <label className="sp-theme">
          <span className="tr-field__label">Theme</span>
          <select
            className="tr-input"
            value={theme}
            onChange={(event) => isThemeName(event.target.value) && setTheme(event.target.value)}
          >
            <option value="vintem">Vintém (payments)</option>
            <option value="balaio">Balaio (marketplace)</option>
            <option value="prosa">Prosa (support)</option>
          </select>
        </label>
      </header>

      <div className="sp-layout">
        <nav className="sp-nav" aria-label="Specimen navigation">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <NavItem href={item.href} label={item.label} icon={item.icon} active={item.label === "Payments"} />
              </li>
            ))}
          </ul>
        </nav>
        <main className="sp-main">
          <PageHeader
            title="Payments"
            description="Sample data for this specimen. Newest first."
            back={{ href: "#", label: "Overview" }}
          >
            <Button variant="primary">New payment link</Button>
          </PageHeader>

          <div className="tr-stat-row sp-stats">
            <StatCard
              label="Volume, 29 Nov"
              icon={Wallet}
              value={<Money minor={stats.volume} currency="BRL" />}
              delta={{ text: `vs ${formatMinor(stats.volumeBefore, "BRL")} on 28 Nov`, trend: stats.volume > stats.volumeBefore ? "up" : stats.volume < stats.volumeBefore ? "down" : "flat", tone: "neutral" }}
            />
            <StatCard label="Payments, 29 Nov" icon={ArrowLeftRight} value={stats.payments} delta={stats.paymentsDelta} />
            <StatCard label="Declined, 29 Nov" icon={CreditCard} value={stats.declined} delta={stats.declinedDelta} />
          </div>

          <Table label="Sample payments">
            <thead>
              <tr>
                <th scope="col">Payment</th>
                <th scope="col">Customer</th>
                <th scope="col">Method</th>
                <th scope="col">Status</th>
                <th scope="col" className="tr-num">
                  Amount
                </th>
                <th scope="col" className="tr-num">
                  Created
                </th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_PAYMENTS.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <a href="#" className="tr-mono">
                      {payment.id}
                    </a>
                  </td>
                  <td>
                    <span className="sp-person">
                      <Avatar name={payment.customer} size="sm" decorative />
                      {payment.customer}
                    </span>
                  </td>
                  <td>
                    <span className="sp-method">
                      <Icon icon={METHOD_ICONS[payment.method]} />
                      {payment.method}
                    </span>
                  </td>
                  <td>
                    <StatusBadge label={payment.status} tone={payment.tone} />
                  </td>
                  <td className="tr-num">
                    <Money minor={payment.minor} currency="BRL" />
                  </td>
                  <td className="tr-num">{payment.created}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={4}>
                  Total
                </th>
                <td className="tr-num">
                  <Money minor={SAMPLE_PAYMENTS.reduce((sum, p) => sum + p.minor, 0)} currency="BRL" />
                </td>
                <td />
              </tr>
            </tfoot>
          </Table>
          <Pager previous={{ href: "#", label: "Newer payments" }} next={{ href: "#", label: "Older payments" }} />

          <Reports />

          <section className="tr-section" aria-labelledby="forms">
            <h2 id="forms">Form, validation and pending state</h2>
            <p className="tr-muted sp-intro">
              Submit with an empty or invalid amount to see the field error; a valid amount shows the pending label for a moment.
            </p>
            <RefundForm />
          </section>

          <section className="tr-section" aria-labelledby="feedback">
            <h2 id="feedback">Feedback</h2>
            <div className="tr-stack">
              <Notice tone="error">The refund was refused: only R$ 120,00 is left on this payment.</Notice>
              <Notice tone="info">Webhooks are retried for 24 hours with exponential backoff.</Notice>
              <SecretReveal title="New API key (sample)" secret="sk_sandbox_sample_4f9c2a7e" />
              <div className="tr-row">
                <span className="tr-mono">00020126580014br.gov.bcb.pix0136sample</span>
                <CopyButton value="00020126580014br.gov.bcb.pix0136sample" label="Copy Pix code" />
              </div>
            </div>
          </section>

          <section className="tr-section" aria-labelledby="buttons">
            <h2 id="buttons">Buttons</h2>
            <div className="tr-row">
              <Button variant="primary">Capture</Button>
              <Button>Download receipt</Button>
              <Button variant="danger">Revoke key</Button>
              <Button variant="dangerSolid">Delete endpoint</Button>
              <Button disabled>Refund (nothing left)</Button>
            </div>
          </section>

          <section className="tr-section" aria-labelledby="states">
            <h2 id="states">Empty and error states</h2>
            <div className="sp-grid">
              <EmptyState title="No webhook endpoints yet" icon={Inbox} action={<Button variant="primary">Add endpoint</Button>}>
                Add an HTTPS endpoint to receive payment events.
              </EmptyState>
              <div className="tr-panel">
                <LoadError retry={() => setRetries((n) => n + 1)}>
                  The specimen has no backend; in an app this names the service that failed. Retries so far: {retries}.
                </LoadError>
              </div>
            </div>
          </section>

          <section className="tr-section" aria-labelledby="statuses">
            <h2 id="statuses">Statuses, icons and people</h2>
            <div className="tr-stack">
              <div className="tr-row">
                <StatusBadge label="Paid" tone="success" />
                <StatusBadge label="Awaiting capture" tone="warning" />
                <StatusBadge label="Declined" tone="danger" />
                <StatusBadge label="Shipped" tone="info" icon={Truck} />
                <StatusBadge label="Expired" tone="neutral" />
              </div>
              <div className="tr-row sp-icons">
                <Icon icon={Truck} size="sm" label="Truck, small" />
                <Icon icon={Truck} size="md" label="Truck, medium" />
                <Icon icon={Truck} size="lg" label="Truck, large" />
                <Icon icon={Truck} size="xl" label="Truck, extra large" />
              </div>
              <div className="tr-row sp-icons">
                <Avatar name="Marina Duarte" size="sm" />
                <Avatar name="Caio Fernandes" />
                <Avatar name="Lúcia Prado" size="lg" />
              </div>
            </div>
          </section>

          <section className="tr-section" aria-labelledby="details">
            <h2 id="details">Details</h2>
            <dl className="tr-details tr-panel">
              <dt>Payment</dt>
              <dd className="tr-mono">pay_sample_02</dd>
              <dt>Amount</dt>
              <dd>
                <Money minor={349990} currency="BRL" />
              </dd>
              <dt>Status</dt>
              <dd>
                <StatusBadge label="Authorized" tone="info" />
              </dd>
            </dl>
          </section>
        </main>
      </div>
    </>
  );
}
