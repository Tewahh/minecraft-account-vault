import { promises as fs } from "node:fs";
import type { WrappedKey } from "../crypto/encryption";
import { manifestPath } from "./paths";

export interface VaultManifest {
  version: 1;
  createdAt: string;
  wrappedDek: WrappedKey;
}

export async function manifestExists(): Promise<boolean> {
  try {
    await fs.access(manifestPath());
    return true;
  } catch {
    return false;
  }
}

export async function readManifest(): Promise<VaultManifest> {
  const raw = await fs.readFile(manifestPath(), "utf-8");
  return JSON.parse(raw) as VaultManifest;
}

export async function writeManifest(manifest: VaultManifest): Promise<void> {
  await fs.writeFile(manifestPath(), JSON.stringify(manifest, null, 2), {
    mode: 0o600, // owner read/write only, where the OS honors POSIX modes
  });
}
