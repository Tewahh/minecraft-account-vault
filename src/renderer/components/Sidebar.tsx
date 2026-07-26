interface SidebarProps {
  accountCount: number;
}

const NAV_ITEMS = [
  { key: "accounts", label: "Accounts", icon: AccountsIcon },
  { key: "tags", label: "Tags", icon: TagsIcon },
  { key: "settings", label: "Settings", icon: SettingsIcon },
] as const;

export function Sidebar({ accountCount }: SidebarProps) {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-base-border bg-base-raised">
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {NAV_ITEMS.map((item, i) => (
          <button
            key={item.key}
            type="button"
            className={`group flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
              i === 0
                ? "bg-base-elevated text-ink"
                : "text-ink-muted hover:bg-base-elevated/60 hover:text-ink"
            }`}
          >
            <item.icon className="h-4 w-4 shrink-0 text-emerald" />
            <span className="flex-1">{item.label}</span>
            {item.key === "accounts" && (
              <span className="rounded-md bg-base-elevated px-1.5 py-0.5 text-[11px] text-ink-faint group-hover:text-ink-muted">
                {accountCount}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="border-t border-base-border p-3">
        <div className="flex items-center gap-2 rounded-xl bg-base-surface px-3 py-2">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald" />
          <span className="text-[11px] text-ink-faint">Stored locally · encrypted</span>
        </div>
      </div>
    </aside>
  );
}

function AccountsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M2 6.5H14" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function TagsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path
        d="M8.5 2H13a1 1 0 0 1 1 1v4.5a1 1 0 0 1-.3.7l-6 6a1 1 0 0 1-1.4 0l-4.5-4.5a1 1 0 0 1 0-1.4l6-6a1 1 0 0 1 .2-.3Z"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <circle cx="10.5" cy="5.5" r="1" fill="currentColor" />
    </svg>
  );
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="8" cy="8" r="2.3" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M8 1.8v1.4M8 12.8v1.4M14.2 8h-1.4M3.2 8H1.8M12.2 3.8l-1 1M4.8 11.2l-1 1M12.2 12.2l-1-1M4.8 4.8l-1-1"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
