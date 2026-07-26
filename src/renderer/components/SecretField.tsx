import { useState } from "react";

interface SecretFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
}

export function SecretField({
  id,
  label,
  value,
  onChange,
  multiline,
  placeholder,
}: SecretFieldProps) {
  const [revealed, setRevealed] = useState(false);

  const sharedClassName =
    "w-full rounded-xl border border-base-border bg-base-elevated px-3 py-2 pr-10 text-[13px] text-ink outline-none placeholder:text-ink-faint focus:border-emerald font-mono";

  if (multiline) {
    return (
      <div>
        <label className="mb-1 block text-[12px] font-medium text-ink-muted" htmlFor={id}>
          {label}
        </label>
        <textarea
          id={id}
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${sharedClassName} resize-none pr-3`}
        />
      </div>
    );
  }

  return (
    <div>
      <label className="mb-1 block text-[12px] font-medium text-ink-muted" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={revealed ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={sharedClassName}
        />
        <button
          type="button"
          aria-label={revealed ? `Hide ${label}` : `Reveal ${label}`}
          onClick={() => setRevealed((r) => !r)}
          className="absolute right-1 top-1 flex h-7 w-8 items-center justify-center rounded-lg text-ink-faint transition-colors hover:bg-base-surface hover:text-ink-muted"
        >
          {revealed ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
      <path
        d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="8" cy="8" r="1.8" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
      <path
        d="M1 8s2.5-4.5 7-4.5c1.4 0 2.6.4 3.6 1M15 8s-1 1.8-2.9 3M4.2 12.1C2.2 10.9 1 8 1 8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M1.5 1.5l13 13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
