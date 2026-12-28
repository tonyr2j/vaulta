import type { Transaction, TransactionCategory } from '../types';
import type { CountryConfig } from '../lib/countries';
import { formatMoney } from '../lib/currency';
import type { Translations } from '../lib/i18n';

interface CategoryBreakdownProps {
  transactions: Transaction[];
  country: CountryConfig;
  t: Translations;
}

export function CategoryBreakdown({
  transactions,
  country,
  t,
}: CategoryBreakdownProps) {
  const expenses = transactions.filter((tx) => tx.type === 'expense');
  const totalExpenses = expenses.reduce((sum, tx) => sum + tx.amount, 0);

  const grouped = new Map<TransactionCategory, number>();
  for (const tx of expenses) {
    grouped.set(tx.category, (grouped.get(tx.category) ?? 0) + tx.amount);
  }

  const rows = Array.from(grouped.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      pct: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <section
      aria-labelledby="category-breakdown-heading"
      className="rounded-xl bg-cream-50 border border-cream-300 p-6"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="category-breakdown-heading"
          className="font-display text-lg font-semibold text-navy-900"
        >
          {t.spendingByCategory}
        </h2>
        {totalExpenses > 0 && (
          <span dir="ltr" className="font-mono text-xs text-ink-muted tabular-nums">
            {formatMoney(totalExpenses, country)}
          </span>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">{t.breakdownEmpty}</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {rows.map((row) => (
            <li key={row.category}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-navy-900">{t.categories[row.category]}</span>
                <span
                  dir="ltr"
                  className="font-mono text-xs text-ink-body tabular-nums whitespace-nowrap"
                >
                  {formatMoney(row.amount, country)} · {Math.round(row.pct)}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-cream-200">
                <div
                  className="h-full rounded-full bg-navy-900 transition-all duration-300"
                  style={{ width: `${Math.max(row.pct, 2)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
