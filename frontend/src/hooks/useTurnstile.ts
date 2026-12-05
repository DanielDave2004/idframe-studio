import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, opts: Record<string, unknown>) => string;
      remove: (id: string) => void;
      reset: (id: string) => void;
    };
  }
}

export function useTurnstile({
  siteKey,
  onToken,
  resetKey,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  resetKey: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const lastReset = useRef(resetKey);
  const tokenCallback = useRef(onToken);
  useEffect(() => {
    tokenCallback.current = onToken;
  }, [onToken]);

  useEffect(() => {
    const element = container.current;
    if (!siteKey || !element) return;
    let cancelled = false;
    const clearToken = () => {
      if (!cancelled) tokenCallback.current("");
    };
    const mount = () => {
      if (cancelled || widget.current !== undefined || !window.turnstile)
        return;
      const size = element.clientWidth < 300 ? "compact" : "normal";
      element.dataset.size = size;
      widget.current = window.turnstile.render(element, {
        sitekey: siteKey,
        size,
        theme: "auto",
        retry: "auto",
        "refresh-expired": "auto",
        callback: (token: string) => {
          if (!cancelled) tokenCallback.current(token);
        },
        "expired-callback": clearToken,
        "timeout-callback": clearToken,
        "error-callback": clearToken,
      });
    };
    let script = document.querySelector<HTMLScriptElement>(
      "script[data-idframe-turnstile]",
    );
    if (!script && !window.turnstile) {
      script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.dataset.idframeTurnstile = "true";
      document.head.appendChild(script);
    }
    if (window.turnstile) mount();
    else script?.addEventListener("load", mount);
    return () => {
      cancelled = true;
      script?.removeEventListener("load", mount);
      if (widget.current !== undefined)
        window.turnstile?.remove(widget.current);
      widget.current = undefined;
      tokenCallback.current("");
    };
  }, [siteKey]);

  // A consumed token needs a new challenge, not a destroyed iframe.
  useEffect(() => {
    if (lastReset.current === resetKey) return;
    lastReset.current = resetKey;
    if (widget.current !== undefined) window.turnstile?.reset(widget.current);
  }, [resetKey]);
  return container;
}
