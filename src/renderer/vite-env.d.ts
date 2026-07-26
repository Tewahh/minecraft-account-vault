/// <reference types="vite/client" />

import type { VaultBridge } from "@shared/types";

declare global {
  interface Window {
    vault: VaultBridge;
  }
}
