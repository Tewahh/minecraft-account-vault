import { contextBridge, ipcRenderer } from "electron";
import type {
  VaultBridge,
  NewMinecraftAccount,
  UpdateMinecraftAccount,
} from "../shared/types";

// contextIsolation is on and nodeIntegration is off (see main.ts), so this
// is the *only* surface the renderer can reach. Every call is a specific,
// typed method — never a generic "invoke(channel, ...)" passthrough — so
// the renderer can't be tricked into invoking an arbitrary main-process
// channel.
const bridge: VaultBridge = {
  status: () => ipcRenderer.invoke("vault:status"),
  createVault: (masterPassword) => ipcRenderer.invoke("vault:create", masterPassword),
  unlock: (masterPassword) => ipcRenderer.invoke("vault:unlock", masterPassword),
  lock: () => ipcRenderer.invoke("vault:lock"),

  oauth: {
    isConfigured: () => ipcRenderer.invoke("oauth:isConfigured"),
    signInWithMicrosoft: () => ipcRenderer.invoke("oauth:signInWithMicrosoft"),
  },

  listAccounts: () => ipcRenderer.invoke("accounts:list"),
  getAccount: (id) => ipcRenderer.invoke("accounts:get", id),
  createAccount: (account: NewMinecraftAccount) => ipcRenderer.invoke("accounts:create", account),
  updateAccount: (account: UpdateMinecraftAccount) =>
    ipcRenderer.invoke("accounts:update", account),
  deleteAccount: (id) => ipcRenderer.invoke("accounts:delete", id),

  window: {
    minimize: () => ipcRenderer.send("window:minimize"),
    maximizeOrRestore: () => ipcRenderer.send("window:maximizeOrRestore"),
    close: () => ipcRenderer.send("window:close"),
  },
};

contextBridge.exposeInMainWorld("vault", bridge);
