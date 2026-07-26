/**
 * Shared types between the Electron main process and the renderer.
 * Keep this file free of Node/Electron/DOM-specific imports so it can be
 * consumed from either side.
 */

export interface MinecraftAccount {
  id: string; // uuid, generated locally
  label: string; // user-defined nickname, e.g. "Main", "Alt 1"
  microsoftEmail: string | null; // pulled from OAuth profile, or manually entered
  gamertag: string | null; // Xbox gamertag, pulled from Xbox Live profile
  minecraftUsername: string | null; // pulled from api.minecraftservices.com
  minecraftUuid: string | null;
  skinUrl: string | null;
  notes: string | null; // free-text, manually editable
  tags: string[];
  // Fields the Microsoft/Xbox APIs never expose — always manually entered,
  // stored encrypted at rest, never logged.
  password: string | null;
  recoveryEmail: string | null;
  recoveryCodes: string | null;
  twoFactorSecret: string | null;
  dateOfBirth: string | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  lastVerifiedAt: string | null; // last time OAuth profile data was refreshed
}

export type NewMinecraftAccount = Omit<
  MinecraftAccount,
  "id" | "createdAt" | "updatedAt" | "lastVerifiedAt"
>;

export type UpdateMinecraftAccount = Partial<NewMinecraftAccount> & { id: string };

/** Whether the vault database file exists and is currently unlocked. */
export interface VaultStatus {
  initialized: boolean; // a vault database file exists on disk
  unlocked: boolean; // the current session has a derived key in memory
}

/** Fields pulled from a successful Microsoft -> Xbox Live -> Minecraft sign-in. */
export interface MicrosoftSignInResult {
  microsoftEmail: string | null;
  gamertag: string | null;
  minecraftUsername: string;
  minecraftUuid: string;
  skinUrl: string | null;
}

/**
 * The full surface the preload script exposes to the renderer via
 * contextBridge, as `window.vault`. Every method is a thin wrapper over
 * ipcRenderer.invoke — no direct Node/Electron access reaches the renderer.
 */
export interface VaultBridge {
  status: () => Promise<VaultStatus>;
  createVault: (masterPassword: string) => Promise<VaultStatus>;
  unlock: (masterPassword: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  lock: () => Promise<void>;

  oauth: {
    isConfigured: () => Promise<boolean>;
    signInWithMicrosoft: () => Promise<
      { ok: true; profile: MicrosoftSignInResult } | { ok: false; error: string }
    >;
  };

  listAccounts: () => Promise<MinecraftAccount[]>;
  getAccount: (id: string) => Promise<MinecraftAccount | null>;
  createAccount: (account: NewMinecraftAccount) => Promise<MinecraftAccount>;
  updateAccount: (account: UpdateMinecraftAccount) => Promise<MinecraftAccount>;
  deleteAccount: (id: string) => Promise<void>;

  window: {
    minimize: () => void;
    maximizeOrRestore: () => void;
    close: () => void;
  };
}
