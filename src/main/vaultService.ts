import { generateDek, wrapDek, unwrapDek } from "./crypto/encryption";
import { manifestExists, readManifest, writeManifest } from "./db/manifest";
import { openDatabase, closeDatabase, isOpen } from "./db/db";
import type { VaultStatus } from "../shared/types";

/**
 * Owns the vault's lock state for this process. The derived/unwrapped DEK
 * only ever lives in the main process's memory, for the duration the vault
 * is unlocked, and is dropped on lock/quit — it is never sent to the
 * renderer or written to disk.
 */
export async function getStatus(): Promise<VaultStatus> {
  return {
    initialized: await manifestExists(),
    unlocked: isOpen(),
  };
}

export async function createVault(masterPassword: string): Promise<VaultStatus> {
  if (await manifestExists()) {
    throw new Error("A vault already exists. Unlock it instead of creating a new one.");
  }
  if (masterPassword.length < 8) {
    throw new Error("Master password must be at least 8 characters.");
  }

  const dek = generateDek();
  const wrappedDek = await wrapDek(dek, masterPassword);

  await writeManifest({
    version: 1,
    createdAt: new Date().toISOString(),
    wrappedDek,
  });

  openDatabase(dek);
  dek.fill(0);

  return getStatus();
}

export async function unlock(
  masterPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const manifest = await readManifest();
    const dek = await unwrapDek(manifest.wrappedDek, masterPassword);
    openDatabase(dek);
    dek.fill(0);
    return { ok: true };
  } catch {
    // Deliberately vague: don't reveal whether the vault is missing vs.
    // the password is wrong.
    return { ok: false, error: "Incorrect password or unreadable vault." };
  }
}

export function lock(): void {
  closeDatabase();
}
