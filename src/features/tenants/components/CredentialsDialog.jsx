import { useState } from "react";
import { Check, Copy, ShieldAlert } from "lucide-react";
import Button from "../../../components/ui/Button";

function CopyRow({ label, value }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (e.g. http). The value is selectable, so the user can copy by hand.
    }
  };

  return (
    <div>
      <p className="mb-1 text-xs font-medium text-text-soft">{label}</p>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3 py-2">
        <code className="min-w-0 flex-1 select-all break-all text-sm font-semibold text-text">{value}</code>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${label}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text-soft transition hover:text-text"
        >
          {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

/**
 * Shows a temporary password once (after "Add tenant" or "Reset password").
 * It can only be closed after the owner confirms the password was saved,
 * because the server never shows it again.
 */
export default function CredentialsDialog({ title, loginId, temporaryPassword, onClose }) {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
      >
        <h2 className="mb-0 text-lg font-semibold text-text">{title}</h2>
        <p className="mb-0 mt-1 text-sm text-text-soft">
          Share these login details with the tenant securely.
        </p>

        <div className="mt-5 space-y-4">
          <CopyRow label="Login ID" value={loginId} />
          <CopyRow label="Temporary password" value={temporaryPassword} />
        </div>

        <div className="mt-5 flex gap-3 rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
          <ShieldAlert size={18} className="mt-0.5 shrink-0" />
          <p className="mb-0">
            This password is shown only once and cannot be viewed again. The tenant must
            change it on first login.
          </p>
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-2 text-sm text-text">
          <input
            type="checkbox"
            className="mt-0.5"
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
          />
          <span>I have copied or shared the password.</span>
        </label>

        <div className="mt-6 flex justify-end">
          <Button size="sm" fullWidth={false} onClick={onClose} disabled={!confirmed}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}