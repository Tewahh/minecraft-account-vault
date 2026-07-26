import { shell } from "electron";
import { generatePkcePair, generateState } from "./pkce";
import { listenForOAuthCallback } from "./callbackServer";

// "consumers" restricts sign-in to personal Microsoft accounts, which is
// what every Minecraft account is tied to.
const AUTHORIZE_ENDPOINT = "https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize";
const TOKEN_ENDPOINT = "https://login.microsoftonline.com/consumers/oauth2/v2.0/token";
const SCOPE = "XboxLive.signin offline_access openid profile email";
const CALLBACK_PATH = "/oauth/callback";

export interface MicrosoftTokens {
  accessToken: string;
  idToken: string | null;
}

/**
 * Runs one full interactive sign-in: opens the user's default browser to
 * Microsoft's real login page (never an embedded/hidden webview, so there's
 * nothing about the credential entry this app could intercept), waits for
 * the redirect back to a loopback server, and exchanges the resulting code
 * for tokens.
 */
export async function signInWithMicrosoft(clientId: string): Promise<MicrosoftTokens> {
  const { verifier, challenge } = generatePkcePair();
  const state = generateState();

  const listener = listenForOAuthCallback(CALLBACK_PATH);
  const port = await listener.portReady;
  const redirectUri = `http://localhost:${port}${CALLBACK_PATH}`;

  const authUrl = new URL(AUTHORIZE_ENDPOINT);
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_mode", "query");
  authUrl.searchParams.set("scope", SCOPE);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("prompt", "select_account");

  await shell.openExternal(authUrl.toString());

  let callback;
  try {
    callback = await listener.result;
  } catch (err) {
    throw err instanceof Error ? err : new Error("Sign-in failed.");
  }

  if (callback.state !== state) {
    throw new Error("Sign-in response didn't match the request. Please try again.");
  }

  const tokenResponse = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      grant_type: "authorization_code",
      code: callback.code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
      scope: SCOPE,
    }),
  });

  if (!tokenResponse.ok) {
    const body = await tokenResponse.text();
    throw new Error(`Microsoft rejected the sign-in (${tokenResponse.status}): ${body.slice(0, 200)}`);
  }

  const tokenJson = (await tokenResponse.json()) as {
    access_token: string;
    id_token?: string;
  };

  return {
    accessToken: tokenJson.access_token,
    idToken: tokenJson.id_token ?? null,
  };
}

/**
 * Best-effort, unverified decode of the id_token's email claim, purely to
 * prefill a form field. This is not a security check — the token was
 * already used and discarded, and nothing trusts this value beyond display.
 */
export function readEmailClaim(idToken: string | null): string | null {
  if (!idToken) return null;
  try {
    const payload = idToken.split(".")[1];
    const json = Buffer.from(payload, "base64url").toString("utf-8");
    const claims = JSON.parse(json) as { email?: string; preferred_username?: string };
    return claims.email ?? claims.preferred_username ?? null;
  } catch {
    return null;
  }
}
