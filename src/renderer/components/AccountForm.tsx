import { useEffect, useState } from "react";
import type { MicrosoftSignInResult, MinecraftAccount, NewMinecraftAccount } from "@shared/types";
import { SecretField } from "./SecretField";

interface AccountFormProps {
  account: MinecraftAccount | null; // null = creating a new account
  onSave: (data: NewMinecraftAccount) => Promise<void>;
  onDelete?: () => void;
  onClose: () => void;
}

const EMPTY: NewMinecraftAccount = {
  label: "",
  microsoftEmail: "",
  gamertag: "",
  minecraftUsername: "",
  minecraftUuid: "",
  skinUrl: "",
  notes: "",
  tags: [],
  password: "",
  recoveryEmail: "",
  recoveryCodes: "",
  twoFactorSecret: "",
  dateOfBirth: "",
};

export function AccountForm({ account, onSave, onDelete, onClose }: AccountFormProps) {
  const [form, setForm] = useState<NewMinecraftAccount>(
    account
      ? {
          label: account.label,
          microsoftEmail: account.microsoftEmail ?? "",
          gamertag: account.gamertag ?? "",
          minecraftUsername: account.minecraftUsername ?? "",
          minecraftUuid: account.minecraftUuid ?? "",
          skinUrl: account.skinUrl ?? "",
          notes: account.notes ?? "",
          tags: account.tags,
          password: account.password ?? "",
          recoveryEmail: account.recoveryEmail ?? "",
          recoveryCodes: account.recoveryCodes ?? "",
          twoFactorSecret: account.twoFactorSecret ?? "",
          dateOfBirth: account.dateOfBirth ?? "",
        }
      : EMPTY
  );
  const [tagInput, setTagInput] = useState(account?.tags.join(", ") ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof NewMinecraftAccount>(key: K, value: NewMinecraftAccount[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.label.trim().length === 0) {
      setError("Give this account a label so you can tell it apart from the others.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const tags = tagInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await onSave({ ...normalizeBlanksToNull(form), tags });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save this account.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/40">
      <form
        onSubmit={submit}
        className="flex h-full w-[420px] flex-col border-l border-base-border bg-base-raised"
      >
        <div className="app-no-drag flex items-center justify-between border-b border-base-border px-5 py-4">
          <h2 className="font-display text-[15px] font-semibold text-ink">
            {account ? "Edit account" : "Add account"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:bg-base-elevated hover:text-ink"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <Field label="Label" required>
            <input
              autoFocus
              value={form.label}
              onChange={(e) => set("label", e.target.value)}
              placeholder="e.g. Main, Alt 1, Trading account"
              className={inputClass}
            />
          </Field>

          <Field label="Tags">
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="comma, separated, tags"
              className={inputClass}
            />
          </Field>

          <Section title="Linked account info">
            <MicrosoftSignInButton
              onSignedIn={(profile) => {
                set("microsoftEmail", profile.microsoftEmail ?? form.microsoftEmail);
                set("gamertag", profile.gamertag ?? form.gamertag);
                set("minecraftUsername", profile.minecraftUsername);
                set("minecraftUuid", profile.minecraftUuid);
                set("skinUrl", profile.skinUrl ?? form.skinUrl);
              }}
            />
            <Field label="Microsoft email">
              <input
                value={form.microsoftEmail ?? ""}
                onChange={(e) => set("microsoftEmail", e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Xbox gamertag">
              <input
                value={form.gamertag ?? ""}
                onChange={(e) => set("gamertag", e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Minecraft username">
              <input
                value={form.minecraftUsername ?? ""}
                onChange={(e) => set("minecraftUsername", e.target.value)}
                className={inputClass}
              />
            </Field>
            <p className="text-[11.5px] text-ink-faint">
              Signing in with Microsoft will fill these in automatically in a later milestone —
              for now, enter them by hand.
            </p>
          </Section>

          <Section title="Sensitive fields" subtitle="Encrypted at rest, only readable while unlocked">
            <SecretField
              id="password"
              label="Password"
              value={form.password ?? ""}
              onChange={(v) => set("password", v)}
            />
            <Field label="Recovery email">
              <input
                value={form.recoveryEmail ?? ""}
                onChange={(e) => set("recoveryEmail", e.target.value)}
                className={inputClass}
              />
            </Field>
            <SecretField
              id="recoveryCodes"
              label="Recovery codes"
              value={form.recoveryCodes ?? ""}
              onChange={(v) => set("recoveryCodes", v)}
              multiline
            />
            <SecretField
              id="twoFactorSecret"
              label="2FA secret"
              value={form.twoFactorSecret ?? ""}
              onChange={(v) => set("twoFactorSecret", v)}
            />
            <Field label="Date of birth">
              <input
                type="date"
                value={form.dateOfBirth ?? ""}
                onChange={(e) => set("dateOfBirth", e.target.value)}
                className={inputClass}
              />
            </Field>
          </Section>

          <Field label="Notes">
            <textarea
              rows={3}
              value={form.notes ?? ""}
              onChange={(e) => set("notes", e.target.value)}
              className={`${inputClass} resize-none`}
            />
          </Field>

          {error && (
            <p className="rounded-lg bg-danger-soft px-3 py-2 text-[12px] text-danger">{error}</p>
          )}
        </div>

        <div className="app-no-drag flex items-center justify-between border-t border-base-border px-5 py-4">
          {account && onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="text-[12.5px] font-medium text-danger hover:underline"
            >
              Delete account
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-1.5 text-[12.5px] font-medium text-ink-muted hover:bg-base-elevated hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-emerald px-4 py-1.5 text-[12.5px] font-medium text-base transition-colors hover:bg-emerald-glow disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

/** Empty-string form fields are stored as null, so unfilled optional fields don't clutter the database. */
function normalizeBlanksToNull(form: NewMinecraftAccount): NewMinecraftAccount {
  const normalized = { ...form };
  for (const key of Object.keys(normalized) as (keyof NewMinecraftAccount)[]) {
    if (key === "tags") continue;
    const value = normalized[key];
    if (typeof value === "string" && value.trim() === "") {
      (normalized as any)[key] = null;
    }
  }
  return normalized;
}

const inputClass =
  "w-full rounded-xl border border-base-border bg-base-elevated px-3 py-2 text-[13px] text-ink outline-none placeholder:text-ink-faint focus:border-emerald";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-[12px] font-medium text-ink-muted">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      {children}
    </div>
  );
}

function MicrosoftSignInButton({
  onSignedIn,
}: {
  onSignedIn: (profile: MicrosoftSignInResult) => void;
}) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.vault.oauth.isConfigured().then(setConfigured);
  }, []);

  const handleClick = async () => {
    setStatus("working");
    setError(null);
    const result = await window.vault.oauth.signInWithMicrosoft();
    if (result.ok) {
      onSignedIn(result.profile);
      setStatus("done");
    } else {
      setError(result.error);
      setStatus("error");
    }
  };

  if (configured === false) {
    return (
      <p className="text-[11.5px] text-ink-faint">
        Microsoft sign-in isn't set up yet — see the README's "Microsoft sign-in setup" section to
        enable auto-fill via your own Azure app registration.
      </p>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={status === "working" || configured === null}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-base-border bg-base-elevated py-2 text-[13px] font-medium text-ink transition-colors hover:border-emerald/50 disabled:opacity-50"
      >
        <MicrosoftLogo />
        {status === "working" ? "Opening browser to sign in…" : "Sign in with Microsoft"}
      </button>
      {status === "done" && (
        <p className="mt-1.5 text-[11.5px] text-emerald-glow">
          Profile fetched — fields below were filled in.
        </p>
      )}
      {status === "error" && error && (
        <p className="mt-1.5 rounded-lg bg-danger-soft px-3 py-2 text-[12px] text-danger">{error}</p>
      )}
    </div>
  );
}

function MicrosoftLogo() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
      <rect x="1" y="1" width="6.5" height="6.5" fill="#F35325" />
      <rect x="8.5" y="1" width="6.5" height="6.5" fill="#81BC06" />
      <rect x="1" y="8.5" width="6.5" height="6.5" fill="#05A6F0" />
      <rect x="8.5" y="8.5" width="6.5" height="6.5" fill="#FFBA08" />
    </svg>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-base-border bg-base-surface/50 p-3.5">
      <div>
        <h3 className="text-[12px] font-semibold uppercase tracking-wide text-ink-faint">
          {title}
        </h3>
        {subtitle && <p className="mt-0.5 text-[11.5px] text-ink-faint">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
