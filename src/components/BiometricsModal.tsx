import { useState } from 'react';
import { Fingerprint, X } from 'lucide-react';
import type { UserSession } from '../types';
import {
  getBiometricForUser,
  registerBiometric,
  removeBiometricForUser,
  type BiometricErrorCode,
} from '../lib/biometrics';
import type { BiometricCopy } from '../lib/biometricCopy';

interface BiometricsModalProps {
  session: UserSession;
  copy: BiometricCopy;
  onStatusChange: (enabled: boolean) => void;
  onClose: () => void;
}

function mapBiometricError(code: BiometricErrorCode, copy: BiometricCopy): string {
  switch (code) {
    case 'unsupported':
      return copy.errUnsupported;
    case 'iframe_blocked':
      return copy.errIframeBlocked;
    case 'cancelled':
      return copy.errCancelled;
    case 'not_registered':
      return copy.errNotRegistered;
    case 'failed':
      return copy.errFailed;
  }
}

export function BiometricsModal({
  session,
  copy,
  onStatusChange,
  onClose,
}: BiometricsModalProps) {
  const [enabled, setEnabled] = useState<boolean>(() =>
    Boolean(getBiometricForUser(session.id)),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const handleEnable = async () => {
    setError('');
    setStatus('');
    setBusy(true);
    try {
      const result = await registerBiometric({
        id: session.id,
        email: session.email,
        name: session.name,
      });
      if (!result.ok) {
        setError(mapBiometricError(result.code, copy));
        return;
      }
      setEnabled(true);
      onStatusChange(true);
      setStatus(copy.enabledSuccess);
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = () => {
    setError('');
    setStatus('');
    removeBiometricForUser(session.id);
    setEnabled(false);
    onStatusChange(false);
    setStatus(copy.disabledSuccess);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/65 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="biometrics-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl border border-cream-300 bg-cream-50 text-navy-900 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-cream-300 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Fingerprint className="h-5 w-5 text-navy-900 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2
                id="biometrics-modal-title"
                className="font-display text-lg font-bold text-navy-900"
              >
                {copy.modalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">{copy.modalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeLabel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-cream-200 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-cream-300 bg-cream-100 p-4">
            <p className={`text-sm font-semibold ${enabled ? 'text-income' : 'text-navy-900'}`}>
              {enabled ? copy.statusOnTitle : copy.statusOffTitle}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {enabled ? copy.statusOnDesc(session.email) : copy.statusOffDesc}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-expense/25 bg-expense/8 px-3.5 py-2.5 text-xs leading-relaxed text-expense"
            >
              {error}
            </p>
          )}

          {status && (
            <p role="status" className="text-xs font-medium text-income">
              {status}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {enabled ? (
              <button
                type="button"
                onClick={handleDisable}
                className="w-full min-h-[44px] rounded-lg border border-expense/35 bg-cream-50 px-4 py-2 text-sm font-semibold text-expense hover:bg-expense/8 transition-colors cursor-pointer"
              >
                {copy.disableButton}
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={handleEnable}
                className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-navy-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Fingerprint className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{busy ? copy.enabling : copy.enableButton}</span>
              </button>
            )}
          </div>

          <p className="text-xs leading-relaxed text-ink-muted">{copy.privacyNote}</p>
        </div>
      </div>
    </div>
  );
}
