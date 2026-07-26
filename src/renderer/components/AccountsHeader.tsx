interface AccountsHeaderProps {
  query: string;
  onQueryChange: (query: string) => void;
  onAddAccount: () => void;
}

export function AccountsHeader({ query, onQueryChange, onAddAccount }: AccountsHeaderProps) {
  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-base-border px-5 py-3">
      <div className="relative flex-1">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint"
        >
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M13.5 13.5L10.5 10.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search accounts…"
          className="w-full rounded-xl border border-base-border bg-base-surface py-1.5 pl-9 pr-3 text-[13px] text-ink outline-none placeholder:text-ink-faint focus:border-emerald"
        />
      </div>
      <button
        type="button"
        onClick={onAddAccount}
        className="shrink-0 rounded-xl bg-emerald px-3.5 py-1.5 text-[13px] font-medium text-base transition-colors hover:bg-emerald-glow"
      >
        + Add account
      </button>
    </div>
  );
}
