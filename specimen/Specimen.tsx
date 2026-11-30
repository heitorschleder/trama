import { useActionState, useEffect, useState } from "react";
import {
  Button,
  CopyButton,
  EmptyState,
  Field,
  Input,
  LoadError,
  Money,
  Notice,
  PageHeader,
  Pager,
  SandboxTag,
  SecretReveal,
  Select,
  StatusBadge,
  SubmitButton,
  Table,
  Textarea,
  formatMinor,
  parseAmount,
  type Tone,
} from "../src";
import { THEMES, isThemeName, type ThemeName } from "./themes";

/** Sample rows for the table. Clearly sample data: ids and amounts are made up for this page. */
const SAMPLE_PAYMENTS: { id: string; method: string; status: string; tone: Tone; minor: number; created: string }[] = [
  { id: "pay_sample_01", method: "Pix", status: "Paid", tone: "success", minor: 12000, created: "29 Nov 2026, 14:02" },
  { id: "pay_sample_02", method: "Card", status: "Authorized", tone: "info", minor: 349990, created: "29 Nov 2026, 13:47" },
  { id: "pay_sample_03", method: "Card", status: "Partially refunded", tone: "warning", minor: 8550, created: "29 Nov 2026, 11:15" },
  { id: "pay_sample_04", method: "Card", status: "Declined", tone: "danger", minor: 21000, created: "28 Nov 2026, 22:30" },
  { id: "pay_sample_05", method: "Pix", status: "Expired", tone: "neutral", minor: 4500, created: "28 Nov 2026, 18:09" },
];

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

  return (
    <>
      <header className="sp-bar">
        <strong>Trama component specimen</strong>
        <label className="sp-theme">
          <span className="tr-field__label">Theme</span>
          <select
            className="tr-input"
            value={theme}
            onChange={(event) => isThemeName(event.target.value) && setTheme(event.target.value)}
          >
            <option value="vintem">Vintém (payments)</option>
            <option value="balaio">Balaio (marketplace)</option>
          </select>
        </label>
      </header>

      <main className="sp-main">
        <PageHeader
          title="Payments"
          badge={<SandboxTag description="Sandbox: sample data, no real money moves" />}
          description="Sample data for this specimen. Newest first."
          back={{ href: "#", label: "Overview" }}
        >
          <Button variant="primary">New payment link</Button>
        </PageHeader>

        <Table label="Sample payments">
          <thead>
            <tr>
              <th scope="col">Payment</th>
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
                <td>{payment.method}</td>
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
              <th scope="row" colSpan={3}>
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
            <EmptyState title="No webhook endpoints yet">Add an HTTPS endpoint to receive payment events.</EmptyState>
            <div className="tr-panel">
              <LoadError retry={() => setRetries((n) => n + 1)}>
                The specimen has no backend; in an app this names the service that failed. Retries so far: {retries}.
              </LoadError>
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
    </>
  );
}
