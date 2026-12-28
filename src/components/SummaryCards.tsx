import type { FinancialSummary } from '../types';
import type { CountryConfig } from '../lib/countries';
import { formatMoney } from '../lib/currency';
import type { Translations } from '../lib/i18n';

interface SummaryCardsProps {
  summary: FinancialSummary;
  transactionCount: number;
  country: CountryConfig;
  t: Translations;
}

export function SummaryCards({
  summary,
  transactionCount,
  country,
  t,
}: SummaryCardsProps) {
  const { income, expenses, balance } = summary;
  const savingsRate = income > 0 ? Math.round((balance / income) * 100) : null;

  return (
    <section
      aria-label="Financial summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:gap-5"
    >
      {/* Available Balance — dominant navy focal anchor */}
      <article className="rounded-xl bg-navy-900 p-6 text-cream-50 border border-navy-900">
        <p className="text-sm font-medium text-cream-200">{t.availableBalance}</p>
        <p
          id="balance"
          dir="ltr"
          className="mt-3 font-mono text-3xl font-semibold tracking-tight text-cream-50 tabular-nums lg:text-[2rem] text-start"
        >
          {formatMoney(balance, country)}
        </p>
        <p className="mt-3 text-xs text-cream-300">
          {savingsRate !== null
            ? savingsRate >= 0
              ? t.netSavings(savingsRate)
              : t.netDeficit(savingsRate)
            : t.entriesRecorded(transactionCount)}
        </p>
      </article>

      {/* Total Income */}
      <article className="rounded-xl bg-cream-50 p-6 text-navy-900 border border-cream-300">
        <p className="text-sm font-medium text-ink-muted">{t.totalIncome}</p>
        <p
          id="income"
          dir="ltr"
          className="mt-3 font-mono text-3xl font-semibold tracking-tight text-income tabular-nums lg:text-[2rem] text-start"
        >
          {formatMoney(income, country)}
        </p>
        <p className="mt-3 text-xs text-ink-muted">{t.allInflows(country.currencySymbol)}</p>
      </article>

      {/* Total Expenses */}
      <article className="rounded-xl bg-cream-50 p-6 text-navy-900 border border-cream-300">
        <p className="text-sm font-medium text-ink-muted">{t.totalExpenses}</p>
        <p
          id="expenses"
          dir="ltr"
          className="mt-3 font-mono text-3xl font-semibold tracking-tight text-expense tabular-nums lg:text-[2rem] text-start"
        >
          {formatMoney(expenses, country)}
        </p>
        <p className="mt-3 text-xs text-ink-muted">
          {income > 0
            ? t.pctOfIncome(Math.round((expenses / income) * 100))
            : t.allOutflows(country.currencySymbol)}
        </p>
      </article>
    </section>
  );
}
