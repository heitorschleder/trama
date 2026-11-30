/**
 * Marks the environment as a sandbox. The description says what that means for this product
 * ("no real money moves"); it is a tooltip for mouse users and read out to screen readers.
 */
export function SandboxTag({ description }: { description: string }) {
  return (
    <span className="tr-sandbox" title={description}>
      Sandbox
      <span className="tr-visually-hidden">{description}</span>
    </span>
  );
}
