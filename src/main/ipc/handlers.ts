import { ipcMain, BrowserWindow } from "electron";
import * as vaultService from "../vaultService";
import * as db from "../db/db";
import { isMicrosoftSignInConfigured, runMicrosoftSignIn } from "../oauth/signIn";
import type { NewMinecraftAccount, UpdateMinecraftAccount } from "../../shared/types";

/** Register every IPC endpoint the renderer's preload bridge calls into. */
export function registerIpcHandlers(getWindow: () => BrowserWindow | null): void {
  ipcMain.handle("vault:status", () => vaultService.getStatus());

  ipcMain.handle("oauth:isConfigured", () => isMicrosoftSignInConfigured());
  ipcMain.handle("oauth:signInWithMicrosoft", async () => {
    try {
      const profile = await runMicrosoftSignIn();
      return { ok: true as const, profile };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : "Sign-in failed." };
    }
  });
  ipcMain.handle("vault:create", (_e, masterPassword: string) =>
    vaultService.createVault(masterPassword)
  );
  ipcMain.handle("vault:unlock", (_e, masterPassword: string) =>
    vaultService.unlock(masterPassword)
  );
  ipcMain.handle("vault:lock", () => vaultService.lock());

  ipcMain.handle("accounts:list", () => db.listAccounts());
  ipcMain.handle("accounts:get", (_e, id: string) => db.getAccount(id));
  ipcMain.handle("accounts:create", (_e, account: NewMinecraftAccount) =>
    db.createAccount(account)
  );
  ipcMain.handle("accounts:update", (_e, account: UpdateMinecraftAccount) =>
    db.updateAccount(account)
  );
  ipcMain.handle("accounts:delete", (_e, id: string) => db.deleteAccount(id));

  ipcMain.on("window:minimize", () => getWindow()?.minimize());
  ipcMain.on("window:maximizeOrRestore", () => {
    const win = getWindow();
    if (!win) return;
    win.isMaximized() ? win.unmaximize() : win.maximize();
  });
  ipcMain.on("window:close", () => getWindow()?.close());
}
