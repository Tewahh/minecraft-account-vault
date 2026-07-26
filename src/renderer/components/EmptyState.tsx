interface EmptyStateProps {
  onAddAccount: () => void;
}

export function EmptyState({ onAddAccount }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-base-border bg-base-surface shadow-panel">
        <div className="absolute inset-0 rounded-2xl bg-emerald/10 blur-xl" aria-hidden />
        <svg viewBox="0 0 24 24" fill="none" className="relative h-7 w-7 text-emerald">
          <path
            d="M12 3l7 3.2v5.3c0 4.4-3 8.2-7 9.3-4-1.1-7-4.9-7-9.3V6.2L12 3Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M9.2 12.1l1.9 1.9 3.7-3.9"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="max-w-[280px] space-y-1.5">
        <h2 className="font-display text-[15px] font-medium text-ink">No accounts yet</h2>
        <p className="text-[13px] leading-relaxed text-ink-muted">
          Add a Microsoft account to pull in its gamertag and skin, or create an entry manually.
        </p>
      </div>

      <button
        type="button"
        onClick={onAddAccount}
        className="rounded-xl bg-emerald px-4 py-2 text-[13px] font-medium text-base transition-colors hover:bg-emerald-glow"
      >
        Add your first account
      </button>
    </div>
  );
}
