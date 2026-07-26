interface TitleBarProps {
  locked: boolean;
}

export function TitleBar({ locked }: TitleBarProps) {
  return (
    <div className="app-drag flex h-10 shrink-0 items-center justify-between border-b border-base-border bg-base-raised px-3">
      <div className="flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-emerald shadow-glow" aria-hidden />
        <span className="font-display text-[13px] font-medium tracking-wide text-ink-muted">
          Minecraft Account Vault
        </span>
        {locked && (
          <span className="ml-2 rounded-full bg-base-elevated px-2 py-0.5 text-[11px] text-ink-faint">
            Locked
          </span>
        )}
      </div>

      <div className="app-no-drag flex items-center gap-1">
        <button
          type="button"
          aria-label="Minimize"
          onClick={() => window.vault.window.minimize()}
          className="flex h-7 w-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-base-elevated hover:text-ink"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M1 5H9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Maximize"
          onClick={() => window.vault.window.maximizeOrRestore()}
          className="flex h-7 w-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-base-elevated hover:text-ink"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <rect x="1" y="1" width="8" height="8" rx="1" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Close"
          onClick={() => window.vault.window.close()}
          className="flex h-7 w-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-danger hover:text-white"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path
              d="M1 1L9 9M9 1L1 9"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
