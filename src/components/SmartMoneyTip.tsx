import { AlertTriangle, CheckCircle2, Info, Lightbulb } from 'lucide-react';
import type { FinancialSummary, Transaction } from '../types';
import type { CountryConfig } from '../lib/countries';
import type { Translations } from '../lib/i18n';
import { getSmartMoneyTip } from '../lib/tips';

interface SmartMoneyTipProps {
  summary: FinancialSummary;
  transactions: Transaction[];
  country: CountryConfig;
  t: Translations;
}

export function SmartMoneyTip({
  summary,
  transactions,
  country,
  t,
}: SmartMoneyTipProps) {
  const tip = getSmartMoneyTip(summary, transactions, country, t);

  const Icon =
    tip.tone === 'alert'
      ? AlertTriangle
      : tip.tone === 'caution'
        ? Info
        : tip.tone === 'healthy'
          ? CheckCircle2
          : Lightbulb;

  const toneText =
    tip.tone === 'alert'
      ? 'text-expense'
      : tip.tone === 'caution'
        ? 'text-brass-600'
        : tip.tone === 'healthy'
          ? 'text-income'
          : 'text-navy-700';

  return (
    <section
      aria-labelledby="smart-money-tip-heading"
      className="rounded-xl bg-cream-200/70 border border-cream-300 p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="smart-money-tip-heading"
          className="font-display text-lg font-semibold text-navy-900"
        >
          {t.smartMoneyTip}
        </h2>
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${toneText}`}>
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{tip.headline}</span>
        </span>
      </div>

      <p id="money-tip" className="mt-3 text-sm leading-relaxed text-navy-900">
        {tip.message}
      </p>

      {tip.detail && (
        <p className="mt-2.5 border-t border-cream-300 pt-2.5 text-xs text-ink-muted tabular-nums">
          {tip.detail}
        </p>
      )}
    </section>
  );
}
