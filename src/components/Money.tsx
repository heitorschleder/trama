import { formatMinor } from "../money.js";

/** An amount in integer minor units, with figures that line up in table columns. */
export function Money({ minor, currency }: { minor: number; currency: string }) {
  return <span className="tr-num">{formatMinor(minor, currency)}</span>;
}
