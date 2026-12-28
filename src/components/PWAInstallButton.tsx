import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Translations } from '../lib/i18n';

interface PWAInstallButtonProps {
  variant?: 'navy' | 'cream' | 'ghost';
  compact?: boolean;
  t: Translations;
}

export function PWAInstallButton({
  variant = 'cream',
  compact = false,
  t,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonClasses =
    variant === 'navy'
      ? 'bg-navy-900 text-cream-50 hover:bg-navy-800 border border-navy-900'
      : variant === 'ghost'
        ? 'bg-transparent text-navy-900 hover:bg-cream-200 border border-cream-300'
        : 'bg-cream-50 text-navy-900 hover:bg-cream-200 border border-cream-300';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900 ${
          compact ? 'min-h-[40px] px-3 text-xs' : 'min-h-[42px] px-4 py-2 text-sm'
        } ${buttonClasses}`}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{compact ? t.install : t.installApp}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-t-2xl bg-cream-50 p-6 text-navy-900 border border-cream-300 sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-cream-50 shrink-0">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3
                    id="install-guide-title"
                    className="text-lg font-semibold leading-tight text-navy-900"
                  >
                    {t.installTitle}
                  </h3>
                  <p className="text-xs text-ink-muted mt-0.5">{t.installSubtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t.closeLabel}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:bg-cream-200 hover:text-navy-900 cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-3 text-sm leading-relaxed text-ink-body list-decimal ps-5">
                <li>{t.iosStep1}</li>
                <li>{t.iosStep2}</li>
                <li>{t.iosStep3}</li>
              </ol>
            ) : (
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-body">
                <div>
                  <p className="font-semibold text-navy-900">{t.androidTitle}</p>
                  <p className="mt-1">{t.androidDesc}</p>
                </div>
                <div className="border-t border-cream-300 pt-3">
                  <p className="font-semibold text-navy-900">{t.desktopTitle}</p>
                  <p className="mt-1">{t.desktopDesc}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer"
            >
              {t.gotIt}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
