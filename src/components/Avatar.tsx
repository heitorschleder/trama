/**
 * First letter of the first and last word, upper-cased for Portuguese names; "?" when there is no name.
 * Words that do not start with a letter or digit, such as "(sample)", are skipped.
 */
export function initials(name: string): string {
  const words = name.normalize("NFC").trim().split(/\s+/).filter((word) => /^[\p{L}\p{N}]/u.test(word));
  const first = words[0];
  if (!first) return "?";
  const letter = (word: string) => Array.from(word)[0] ?? "";
  const last = words.length > 1 ? words[words.length - 1] : undefined;
  return (letter(first) + (last ? letter(last) : "")).toLocaleUpperCase("pt-BR");
}

/**
 * A person's initials in a circle. It is an image named after the person; pass `decorative` when the
 * name is already written next to it, so screen readers do not hear it twice.
 */
export function Avatar({ name, size = "md", decorative = false }: { name: string; size?: "sm" | "md" | "lg"; decorative?: boolean }) {
  const className = `tr-avatar tr-avatar--${size}`;
  return decorative ? (
    <span className={className} aria-hidden="true">
      {initials(name)}
    </span>
  ) : (
    <span className={className} role="img" aria-label={name.trim() || "Unknown"}>
      {initials(name)}
    </span>
  );
}
