import { app } from "electron";
import path from "node:path";

/**
 * Everything the vault writes lives under Electron's per-OS userData
 * directory (on Windows: %APPDATA%/minecraft-account-vault). Nothing is
 * ever written outside this directory, and nothing here is synced to any
 * cloud service by the OS by default.
 */
export function vaultDir(): string {
  return app.getPath("userData");
}

export function manifestPath(): string {
  return path.join(vaultDir(), "vault.manifest.json");
}

export function databasePath(): string {
  return path.join(vaultDir(), "vault.db");
}
