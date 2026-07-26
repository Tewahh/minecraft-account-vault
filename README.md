# Minecraft Account Vault

A local-first Windows desktop app for organizing your own Microsoft/Minecraft
accounts. No hosting, no cloud database, no telemetry — everything lives in
one encrypted SQLite file on your machine.

## Milestone 1 — what's in this scaffold

- Electron + React + TypeScript + Tailwind + Vite project structure
- Frameless custom titlebar, sidebar nav, glassmorphism cards (dark theme)
- Full encryption architecture, wired end to end:
  - **Argon2id** derives a key-encryption-key from your master password
  - A random **AES-256-GCM**-wrapped data-encryption-key unlocks the database
  - The SQLite database itself is encrypted at rest via **SQLCipher**
    (`better-sqlite3-multiple-ciphers`)
- Create-vault / unlock screens backed by real IPC calls (`window.vault.*`)
- Typed CRUD layer for accounts (list/get/create/update/delete), not yet
  wired to any UI form — that's the next milestone
- Hardened `BrowserWindow`: `contextIsolation: true`, `nodeIntegration: false`,
  `sandbox: true`, no arbitrary navigation, external links open in the
  system browser instead of in-app

## Milestone 2 — account CRUD

- Slide-over form for adding/editing accounts, with a reveal/hide toggle on
  sensitive fields (password, recovery codes, 2FA secret)
- Delete with an in-app confirm dialog
- Search across label, username, email, gamertag, and tags

## Milestone 3 — Microsoft sign-in

- "Sign in with Microsoft" button in the account form auto-fills Microsoft
  email, Xbox gamertag, Minecraft username/UUID, and skin URL
- Uses the same Microsoft → Xbox Live → XSTS → Minecraft Services chain
  every third-party Minecraft launcher uses, via the **system browser**
  (never an embedded/hidden webview) with PKCE — there's no point in that
  flow where this app sees your Microsoft password
- See "Microsoft sign-in setup" below before using it

Not yet built (later milestones): search/tags management UI beyond the
basic filter, settings screen (change master password, export/import).

## Microsoft sign-in setup

Signing in requires an Azure AD "app registration" you create yourself —
this ties sign-in to an app identity you control, rather than a shared one,
and takes about two minutes:

1. Go to [portal.azure.com](https://portal.azure.com) → **Azure Active
   Directory** → **App registrations** → **New registration**.
2. Name it anything (e.g. "Minecraft Account Vault").
3. Under **Supported account types**, choose **Personal Microsoft accounts
   only**.
4. Under **Redirect URI**, choose platform **"Mobile and desktop
   applications"** and add `http://localhost` (the app generates the exact
   loopback port itself at sign-in time; Azure only needs to allow the
   `http://localhost` prefix).
5. Click **Register**, then copy the **Application (client) ID** from the
   overview page.
6. Create a file at:
   - Windows: `%APPDATA%\minecraft-account-vault\msal.config.json`
   - macOS: `~/Library/Application Support/minecraft-account-vault/msal.config.json`
   - Linux: `~/.config/minecraft-account-vault/msal.config.json`

   with:

   ```json
   { "clientId": "YOUR-CLIENT-ID-HERE" }
   ```

7. Restart the app. The account form will show a working "Sign in with
   Microsoft" button instead of the setup notice.

No client secret is used or needed — this is a public/native client
authenticated via PKCE, matching Microsoft's own recommendation for desktop
apps.

## Getting started

```bash
npm install
npm run dev
```

`npm install` automatically rebuilds `better-sqlite3-multiple-ciphers`
against Electron's own Node.js ABI (via `@electron/rebuild`, as a
`postinstall` step) — Electron bundles a different Node.js internally than
whatever's on your system PATH, and this one native module needs to match
that exactly or it fails to load with an `ERR_DLOPEN_FAILED` /
`NODE_MODULE_VERSION` mismatch error. If you ever see that error (e.g.
after manually running `npm rebuild`, which rebuilds for system Node
instead), just run:

```bash
npm run rebuild
```

`npm run dev` starts Vite on `localhost:5173` and launches Electron pointed
at it, with hot reload for the renderer.

To build a distributable:

```bash
npm run package
```

This produces a Windows installer under `release/` via `electron-builder`.
Drop a real `.ico` into `build/icon.ico` first (see `build/README.md`).

## Where your data lives

Everything is written under Electron's per-OS user data directory — on
Windows, `%APPDATA%\minecraft-account-vault\`:

- `vault.manifest.json` — your Argon2id salt and the AES-256-GCM-wrapped
  database key. Unreadable without your master password.
- `vault.db` — the SQLCipher-encrypted SQLite database holding your account
  records.

Nothing is ever written outside this directory, and nothing here talks to
any server except (in a later milestone) Microsoft's own OAuth and Xbox
Live/Minecraft Services endpoints, only when you explicitly sign in.

## Security notes

- Your master password is **never stored anywhere**, in any form. Losing it
  means losing access to the vault — there is no recovery path, by design.
- The derived/unwrapped database key exists only in the main process's
  memory while the vault is unlocked, and is dropped on lock or quit.
- Fields Microsoft's APIs don't expose (password, recovery email/codes, 2FA
  secret, date of birth) are plain manually-entered columns in the
  encrypted database — there's no separate encryption needed per-field
  because the whole SQLite file is opaque on disk without the key.
