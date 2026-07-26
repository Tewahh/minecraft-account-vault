import Database from "better-sqlite3-multiple-ciphers";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { databasePath } from "./paths";
import { dekToSqlCipherKey } from "../crypto/encryption";
import type {
  MinecraftAccount,
  NewMinecraftAccount,
  UpdateMinecraftAccount,
} from "../../shared/types";

// Compiled to CommonJS (see tsconfig.electron.json), so __dirname is native.
let db: Database.Database | null = null;

/** Open (or create) the encrypted database file using the unwrapped DEK. */
export function openDatabase(dek: Buffer): void {
  const instance = new Database(databasePath());
  // better-sqlite3-multiple-ciphers speaks SQLCipher's PRAGMA key dialect.
  instance.pragma(`key = "${dekToSqlCipherKey(dek)}"`);
  instance.pragma("cipher_compatibility = 4");

  // Fail fast if the key is wrong, instead of silently opening garbage.
  try {
    instance.pragma("cipher_integrity_check");
  } catch (err) {
    instance.close();
    throw new Error("Failed to unlock database — incorrect key or corrupt file.");
  }

  instance.pragma("journal_mode = WAL");
  instance.pragma("foreign_keys = ON");

  const schema = readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
  instance.exec(schema);

  db = instance;
}

export function closeDatabase(): void {
  db?.close();
  db = null;
}

export function isOpen(): boolean {
  return db !== null;
}

function requireDb(): Database.Database {
  if (!db) throw new Error("Vault is locked.");
  return db;
}

function rowToAccount(row: any): MinecraftAccount {
  return {
    id: row.id,
    label: row.label,
    microsoftEmail: row.microsoft_email,
    gamertag: row.gamertag,
    minecraftUsername: row.minecraft_username,
    minecraftUuid: row.minecraft_uuid,
    skinUrl: row.skin_url,
    notes: row.notes,
    tags: JSON.parse(row.tags ?? "[]"),
    password: row.password,
    recoveryEmail: row.recovery_email,
    recoveryCodes: row.recovery_codes,
    twoFactorSecret: row.two_factor_secret,
    dateOfBirth: row.date_of_birth,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastVerifiedAt: row.last_verified_at,
  };
}

export function listAccounts(): MinecraftAccount[] {
  const rows = requireDb()
    .prepare("SELECT * FROM accounts ORDER BY label COLLATE NOCASE ASC")
    .all();
  return rows.map(rowToAccount);
}

export function getAccount(id: string): MinecraftAccount | null {
  const row = requireDb().prepare("SELECT * FROM accounts WHERE id = ?").get(id);
  return row ? rowToAccount(row) : null;
}

export function createAccount(input: NewMinecraftAccount): MinecraftAccount {
  const now = new Date().toISOString();
  const account: MinecraftAccount = {
    ...input,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
    lastVerifiedAt: null,
  };

  requireDb()
    .prepare(
      `INSERT INTO accounts (
        id, label, microsoft_email, gamertag, minecraft_username, minecraft_uuid,
        skin_url, notes, tags, password, recovery_email, recovery_codes,
        two_factor_secret, date_of_birth, created_at, updated_at, last_verified_at
      ) VALUES (
        @id, @label, @microsoftEmail, @gamertag, @minecraftUsername, @minecraftUuid,
        @skinUrl, @notes, @tags, @password, @recoveryEmail, @recoveryCodes,
        @twoFactorSecret, @dateOfBirth, @createdAt, @updatedAt, @lastVerifiedAt
      )`
    )
    .run({ ...account, tags: JSON.stringify(account.tags) });

  return account;
}

export function updateAccount(input: UpdateMinecraftAccount): MinecraftAccount {
  const existing = getAccount(input.id);
  if (!existing) throw new Error(`No account with id ${input.id}`);

  const merged: MinecraftAccount = {
    ...existing,
    ...input,
    updatedAt: new Date().toISOString(),
  };

  requireDb()
    .prepare(
      `UPDATE accounts SET
        label = @label,
        microsoft_email = @microsoftEmail,
        gamertag = @gamertag,
        minecraft_username = @minecraftUsername,
        minecraft_uuid = @minecraftUuid,
        skin_url = @skinUrl,
        notes = @notes,
        tags = @tags,
        password = @password,
        recovery_email = @recoveryEmail,
        recovery_codes = @recoveryCodes,
        two_factor_secret = @twoFactorSecret,
        date_of_birth = @dateOfBirth,
        updated_at = @updatedAt
      WHERE id = @id`
    )
    .run({ ...merged, tags: JSON.stringify(merged.tags) });

  return merged;
}

export function deleteAccount(id: string): void {
  requireDb().prepare("DELETE FROM accounts WHERE id = ?").run(id);
}
