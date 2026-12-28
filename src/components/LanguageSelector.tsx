import { Globe } from 'lucide-react';
import { LANGUAGES, type LanguageCode } from '../lib/i18n';

interface LanguageSelectorProps {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  ariaLabel: string;
  tone?: 'cream' | 'navy';
}

export function LanguageSelector({
  value,
  onChange,
  ariaLabel,
  tone = 'cream',
}: LanguageSelectorProps) {
  const wrapperClass =
    tone === 'navy'
      ? 'border-cream-50/25 bg-navy-800 text-cream-50'
      : 'border-cream-300 bg-cream-50 text-navy-900';

  const selectClass =
    tone === 'navy'
      ? 'bg-navy-800 text-cream-50 focus-visible:outline-cream-50'
      : 'bg-cream-50 text-navy-900 focus-visible:outline-navy-900';

  const iconClass = tone === 'navy' ? 'text-cream-300' : 'text-ink-muted';

  return (
    <div
      className={`relative inline-flex min-h-[40px] items-center rounded-lg border px-2.5 transition-colors shrink-0 ${wrapperClass}`}
    >
      <Globe className={`h-4 w-4 shrink-0 mr-1.5 ${iconClass}`} aria-hidden="true" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as LanguageCode)}
        aria-label={ariaLabel}
        className={`min-h-[38px] cursor-pointer appearance-none bg-transparent pr-5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 rounded-md ${selectClass}`}
      >
        {LANGUAGES.map((lang) => (
          <option
            key={lang.code}
            value={lang.code}
            className="bg-cream-50 text-navy-900"
          >
            {lang.nativeLabel}
          </option>
        ))}
      </select>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-2 text-[10px] ${iconClass}`}
      >
        ▾
      </span>
    </div>
  );
}
