import { useState } from "react";

interface UnlockScreenProps {
  mode: "create" | "unlock";
  onUnlocked: () => void;
}

export function UnlockScreen({ mode, onUnlocked }: UnlockScreenProps) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "create") {
      if (password.length < 8) {
        setError("Use at least 8 characters — this is the only thing standing between the vault and anyone with your laptop.");
        return;
      }
      if (password !== confirm) {
        setError("Passwords don't match.");
        return;
      }
      setBusy(true);
      try {
        await window.vault.createVault(password);
        onUnlocked();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't create the vault.");
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    const result = await window.vault.unlock(password);
    setBusy(false);
    if (result.ok) {
      onUnlocked();
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center">
      <form
        onSubmit={submit}
        className="glass-panel w-[340px] rounded-2xl p-6"
      >
        <div className="mb-5 flex flex-col items-center gap-3 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald/10 text-emerald">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
              <rect x="5" y="10" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
          <div>
            <h1 className="font-display text-[16px] font-semibold text-ink">
              {mode === "create" ? "Create your vault" : "Unlock your vault"}
            </h1>
            <p className="mt-1 text-[12.5px] text-ink-muted">
              {mode === "create"
                ? "This password encrypts everything. It's never stored, and it can't be recovered if lost."
                : "Enter your master password to continue."}
            </p>
          </div>
        </div>

        <label className="mb-1 block text-[12px] font-medium text-ink-muted" htmlFor="password">
          Master password
        </label>
        <input
          id="password"
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-3 w-full rounded-xl border border-base-border bg-base-elevated px-3 py-2 text-[13px] text-ink outline-none placeholder:text-ink-faint focus:border-emerald"
          placeholder="••••••••"
        />

        {mode === "create" && (
          <>
            <label className="mb-1 block text-[12px] font-medium text-ink-muted" htmlFor="confirm">
              Confirm password
            </label>
            <input
              id="confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mb-3 w-full rounded-xl border border-base-border bg-base-elevated px-3 py-2 text-[13px] text-ink outline-none placeholder:text-ink-faint focus:border-emerald"
              placeholder="••••••••"
            />
          </>
        )}

        {error && (
          <p className="mb-3 rounded-lg bg-danger-soft px-3 py-2 text-[12px] text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || password.length === 0}
          className="w-full rounded-xl bg-emerald py-2 text-[13px] font-medium text-base transition-colors hover:bg-emerald-glow disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Please wait…" : mode === "create" ? "Create vault" : "Unlock"}
        </button>
      </form>
    </div>
  );
}
