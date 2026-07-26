import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

interface CallbackResult {
  code: string;
  state: string;
}

export interface OAuthCallbackListener {
  /** Resolves once the loopback server is actually listening, with its port. */
  portReady: Promise<number>;
  /** Resolves with the authorization code once Microsoft redirects back. */
  result: Promise<CallbackResult>;
  /** Force-close the server early, e.g. if the caller aborts. */
  close: () => void;
}

/**
 * Starts a one-shot HTTP server on 127.0.0.1 (an ephemeral port), waits for
 * the single redirect Microsoft's login page sends back, then shuts down.
 * Never binds to a non-loopback address, and never serves more than the one
 * request it's waiting for.
 */
export function listenForOAuthCallback(
  expectedPath: string,
  timeoutMs = 5 * 60 * 1000
): OAuthCallbackListener {
  let server: Server;
  let port = 0;

  const portReady = new Promise<number>((resolveReady) => {
    server = createServer((req, res) => {
      const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
      if (url.pathname !== expectedPath) {
        res.writeHead(404).end();
        return;
      }

      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const errorDescription = url.searchParams.get("error_description");

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(renderResultPage(!!code, errorDescription));

      clearTimeout(timer);
      server.close();

      if (code && state) {
        resolveResult({ code, state });
      } else {
        rejectResult(new Error(errorDescription ?? "Sign-in was cancelled or denied."));
      }
    });

    server.listen(0, "127.0.0.1", () => {
      port = (server.address() as AddressInfo).port;
      resolveReady(port);
    });
  });

  let resolveResult!: (value: CallbackResult) => void;
  let rejectResult!: (reason: Error) => void;
  const result = new Promise<CallbackResult>((resolve, reject) => {
    resolveResult = resolve;
    rejectResult = reject;
  });

  const timer = setTimeout(() => {
    server?.close();
    rejectResult(new Error("Sign-in timed out. Please try again."));
  }, timeoutMs);

  return {
    portReady,
    result,
    close: () => {
      clearTimeout(timer);
      server?.close();
    },
  };
}

function renderResultPage(success: boolean, errorDescription: string | null): string {
  const title = success ? "Signed in" : "Sign-in failed";
  const message = success
    ? "You can close this window and return to Minecraft Account Vault."
    : errorDescription ?? "Something went wrong. You can close this window and try again.";

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>${title}</title>
<style>
  body { font-family: system-ui, sans-serif; background: #101216; color: #E8EAED; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
  div { text-align: center; max-width: 320px; }
  h1 { font-size: 16px; margin-bottom: 6px; }
  p { font-size: 13px; color: #9096A3; }
</style></head>
<body><div><h1>${title}</h1><p>${message}</p></div></body></html>`;
}
