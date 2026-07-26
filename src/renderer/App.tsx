import { useEffect, useMemo, useState } from "react";
import type { MinecraftAccount, NewMinecraftAccount, VaultStatus } from "@shared/types";
import { TitleBar } from "./components/TitleBar";
import { Sidebar } from "./components/Sidebar";
import { EmptyState } from "./components/EmptyState";
import { UnlockScreen } from "./components/UnlockScreen";
import { AccountsHeader } from "./components/AccountsHeader";
import { AccountForm } from "./components/AccountForm";
import { ConfirmDialog } from "./components/ConfirmDialog";

export default function App() {
  const [status, setStatus] = useState<VaultStatus | null>(null);
  const [accounts, setAccounts] = useState<MinecraftAccount[]>([]);
  const [query, setQuery] = useState("");
  const [editingAccount, setEditingAccount] = useState<MinecraftAccount | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    window.vault.status().then(setStatus);
  }, []);

  const refreshAccounts = async () => {
    setAccounts(await window.vault.listAccounts());
  };

  const handleUnlocked = async () => {
    setStatus(await window.vault.status());
    await refreshAccounts();
  };

  const openCreateForm = () => {
    setEditingAccount(null);
    setFormOpen(true);
  };

  const openEditForm = (account: MinecraftAccount) => {
    setEditingAccount(account);
    setFormOpen(true);
  };

  const handleSave = async (data: NewMinecraftAccount) => {
    if (editingAccount) {
      await window.vault.updateAccount({ ...data, id: editingAccount.id });
    } else {
      await window.vault.createAccount(data);
    }
    await refreshAccounts();
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    await window.vault.deleteAccount(pendingDeleteId);
    setPendingDeleteId(null);
    setFormOpen(false);
    await refreshAccounts();
  };

  const filteredAccounts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter((a) =>
      [a.label, a.minecraftUsername, a.microsoftEmail, a.gamertag, ...a.tags]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(q))
    );
  }, [accounts, query]);

  if (!status) {
    // Brief flash while the initial IPC round-trip resolves.
    return <div className="flex h-screen flex-col bg-base" />;
  }

  if (!status.unlocked) {
    return (
      <div className="flex h-screen flex-col bg-base">
        <TitleBar locked />
        <UnlockScreen mode={status.initialized ? "unlock" : "create"} onUnlocked={handleUnlocked} />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-base">
      <TitleBar locked={false} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar accountCount={accounts.length} />
        <main className="flex flex-1 flex-col overflow-hidden">
          {accounts.length === 0 ? (
            <EmptyState onAddAccount={openCreateForm} />
          ) : (
            <>
              <AccountsHeader query={query} onQueryChange={setQuery} onAddAccount={openCreateForm} />
              <div className="flex-1 overflow-y-auto">
                <AccountList accounts={filteredAccounts} onSelect={openEditForm} />
              </div>
            </>
          )}
        </main>
      </div>

      {formOpen && (
        <AccountForm
          account={editingAccount}
          onSave={handleSave}
          onDelete={editingAccount ? () => setPendingDeleteId(editingAccount.id) : undefined}
          onClose={() => setFormOpen(false)}
        />
      )}

      {pendingDeleteId && (
        <ConfirmDialog
          title="Delete this account?"
          description="This removes it from the vault permanently. This can't be undone."
          confirmLabel="Delete"
          danger
          onConfirm={confirmDelete}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </div>
  );
}

function AccountList({
  accounts,
  onSelect,
}: {
  accounts: MinecraftAccount[];
  onSelect: (account: MinecraftAccount) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
      {accounts.map((account) => (
        <button
          key={account.id}
          type="button"
          onClick={() => onSelect(account)}
          className="glass-panel rounded-xl p-4 text-left transition-colors hover:border-emerald/40"
        >
          <p className="font-display text-[14px] font-medium text-ink">{account.label}</p>
          <p className="mt-0.5 text-[12px] text-ink-muted">
            {account.minecraftUsername ?? account.microsoftEmail ?? "Not verified yet"}
          </p>
          {account.tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1">
              {account.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-base-elevated px-1.5 py-0.5 text-[11px] text-ink-faint"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
