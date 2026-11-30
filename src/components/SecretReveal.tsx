import { CopyButton } from "./CopyButton.js";

/** A credential the API returns once (an API key, a signing secret). It is shown here and nowhere else. */
export function SecretReveal({ title, secret }: { title: string; secret: string }) {
  return (
    <div className="tr-reveal" role="status">
      <strong>{title}</strong>
      <div className="tr-reveal__value">
        <code>{secret}</code>
        <CopyButton value={secret} />
      </div>
      <span>Store it now. It is not shown again.</span>
    </div>
  );
}
