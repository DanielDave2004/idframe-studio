import { useTurnstile } from "../hooks/useTurnstile";

/** Turnstile is required for public AI generation when configured on Cloudflare. */
export default function Turnstile({
  siteKey,
  onToken,
  resetKey,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  resetKey: number;
}) {
  const container = useTurnstile({ siteKey, onToken, resetKey });
  if (!siteKey)
    return (
      <p className="help-text">
        Verification is disabled in local development. Configure Turnstile
        before publishing.
      </p>
    );
  return (
    <div
      className="turnstile-container"
      ref={container}
      aria-label="Human verification"
    />
  );
}
