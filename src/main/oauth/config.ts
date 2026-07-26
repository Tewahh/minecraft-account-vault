import { app } from "electron";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Signing in with Microsoft requires an Azure AD "app registration" that
 * you create yourself (it's free, takes ~2 minutes, and ties the sign-in
 * to your own identity rather than a shared/third-party one). See the
 * "Microsoft sign-in setup" section in README.md for the exact steps.
 *
 * The resulting client ID is read at runtime from a small JSON file in the
 * app's userData directory — never checked into the repo, never bundled
 * into the built app.
 */

interface MsalConfig {
  clientId: string;
}

function configPath(): string {
  return path.join(app.getPath("userData"), "msal.config.json");
}

export async function readClientId(): Promise<string | null> {
  try {
    const raw = await fs.readFile(configPath(), "utf-8");
    const parsed = JSON.parse(raw) as Partial<MsalConfig>;
    const clientId = parsed.clientId?.trim();
    return clientId ? clientId : null;
  } catch {
    return null;
  }
}

export function getConfigPathForDisplay(): string {
  return configPath();
}
