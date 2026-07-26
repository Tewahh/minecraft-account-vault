import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";
import * as argon2 from "argon2";

/**
 * Key derivation and envelope encryption for the vault.
 *
 * Design:
 *  - The user's master password never touches disk. It is run through
 *    Argon2id (memory-hard, tuned below) with a random per-vault salt to
 *    derive a 32-byte key-encryption-key (KEK).
 *  - A separate random 32-byte data-encryption-key (DEK) is generated once,
 *    on vault creation, and is what actually encrypts the SQLite database
 *    (via SQLCipher's PRAGMA key). The DEK is "wrapped" (encrypted) by the
 *    KEK using AES-256-GCM and stored alongside the salt in a small vault
 *    manifest file — never in the database itself.
 *  - This split means changing the master password only requires
 *    re-wrapping the DEK, not re-encrypting the whole database.
 */

const ARGON2ID_OPTS: argon2.Options & { raw: true } = {
  type: argon2.argon2id,
  memoryCost: 2 ** 16, // 64 MiB
  timeCost: 4,
  parallelism: 1,
  hashLength: 32,
  raw: true,
};

export interface WrappedKey {
  saltB64: string;
  ivB64: string;
  ciphertextB64: string;
  authTagB64: string;
}

/** Derive a 32-byte key-encryption-key from the master password and a salt. */
export async function deriveKek(masterPassword: string, salt: Buffer): Promise<Buffer> {
  const derived = await argon2.hash(masterPassword, { ...ARGON2ID_OPTS, salt });
  return derived as unknown as Buffer;
}

/** Generate a fresh random 32-byte data-encryption-key for a new vault. */
export function generateDek(): Buffer {
  return randomBytes(32);
}

/** Encrypt (wrap) the DEK under a KEK derived from the master password. */
export async function wrapDek(dek: Buffer, masterPassword: string): Promise<WrappedKey> {
  const salt = randomBytes(16);
  const kek = await deriveKek(masterPassword, salt);
  const iv = randomBytes(12);

  const cipher = createCipheriv("aes-256-gcm", kek, iv);
  const ciphertext = Buffer.concat([cipher.update(dek), cipher.final()]);
  const authTag = cipher.getAuthTag();

  kek.fill(0); // best-effort: scrub the derived key from memory

  return {
    saltB64: salt.toString("base64"),
    ivB64: iv.toString("base64"),
    ciphertextB64: ciphertext.toString("base64"),
    authTagB64: authTag.toString("base64"),
  };
}

/**
 * Decrypt (unwrap) the DEK using the master password. Throws if the
 * password is wrong or the manifest has been tampered with — GCM's auth
 * tag check fails closed in both cases.
 */
export async function unwrapDek(wrapped: WrappedKey, masterPassword: string): Promise<Buffer> {
  const salt = Buffer.from(wrapped.saltB64, "base64");
  const kek = await deriveKek(masterPassword, salt);
  const iv = Buffer.from(wrapped.ivB64, "base64");
  const authTag = Buffer.from(wrapped.authTagB64, "base64");
  const ciphertext = Buffer.from(wrapped.ciphertextB64, "base64");

  const decipher = createDecipheriv("aes-256-gcm", kek, iv);
  decipher.setAuthTag(authTag);

  try {
    const dek = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return dek;
  } finally {
    kek.fill(0);
  }
}

/** Render a 32-byte key as the hex string SQLCipher's PRAGMA key expects. */
export function dekToSqlCipherKey(dek: Buffer): string {
  return `x'${dek.toString("hex")}'`;
}
