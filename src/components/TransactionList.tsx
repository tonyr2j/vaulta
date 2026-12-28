import { useMemo, useState } from 'react';
import { Download, Pencil, Search, Trash2 } from 'lucide-react';
import {
  type Transaction,
  type TransactionCategory,
  type TransactionType,
  TRANSACTION_CATEGORIES,
} from '../types';
import { formatMonthLabel, getMonthKey } from '../lib/analytics';
import type { CountryConfig } from '../lib/countries';
import { formatDisplayDate, formatSignedMoney } from '../lib/currency';
import type { Translations } from '../lib/i18n';
import { exportTransactionsCsv } from '../lib/storage';

interface TransactionListProps {
  transactions: Transaction[];
  userName: string;
  country: CountryConfig;
  t: Translations;
  onDelete: (transactionId: string) => void;
  onEdit?: (transaction: Transaction) => void;
  allMonthsLabel?: string;
  monthAriaLabel?: string;
  editAriaLabel?: (title: string) => string;
  title?: string;
  maxItems?: number;
  showControls?: boolean;
  onViewAll?: () => void;
  onAddFirst?: () => void;
}

type TypeFilter = 'all' | TransactionType;

export function TransactionList({
  transactions,
  userName,
  country,
  t,
  onDelete,
  onEdit,
  allMonthsLabel = 'All months',
  monthAriaLabel = 'Month filter',
  editAriaLabel = (name) => `Edit ${name}`,
  title,
  maxItems,
  showControls = false,
  onViewAll,
  onAddFirst,
}: TransactionListProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<TransactionCategory | 'all'>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');

  const monthOptions = useMemo(() => {
    const keys = new Set<string>();
    for (const tx of transactions) {
      if (tx.date && /^\d{4}-\d{2}/.test(tx.date)) {
        keys.add(getMonthKey(tx.date));
      }
    }
    return Array.from(keys)
      .sort((a, b) => b.localeCompare(a))
      .map((key) => ({ key, label: formatMonthLabel(key, country.locale, true) }));
  }, [transactions, country.locale]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (monthFilter !== 'all' && getMonthKey(tx.date) !== monthFilter) return false;
      if (query) {
        const localizedCat = t.categories[tx.category].toLowerCase();
        return (
          tx.title.toLowerCase().includes(query) ||
          tx.category.toLowerCase().includes(query) ||
          localizedCat.includes(query) ||
          tx.date.includes(query)
        );
      }
      return true;
    });
  }, [transactions, search, typeFilter, categoryFilter, monthFilter, t]);

  const visible = typeof maxItems === 'number' ? filtered.slice(0, maxItems) : filtered;
  const hasFilters =
    search.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    monthFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMonthFilter('all');
  };

  return (
    <section
      aria-labelledby="transactions-heading"
      className="rounded-xl bg-cream-50 border border-cream-300"
    >
      <div className="flex flex-col gap-4 border-b border-cream-300 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="transactions-heading" className="font-display text-lg font-semibold text-navy-900">
            {title ?? t.recentTransactions}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
            {transactions.length === 0
              ? t.noEntriesYet
              : t.showingEntries(visible.length, filtered.length)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {transactions.length > 0 && showControls && (
            <button
              type="button"
              onClick={() =>
                exportTransactionsCsv(
                  filtered,
                  userName,
                  country.currencyCode,
                  country.fractionDigits,
                )
              }
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cream-300 bg-cream-100 px-3.5 py-2 text-xs font-medium text-navy-900 hover:bg-cream-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.exportCsv}</span>
            </button>
          )}
          {onViewAll && transactions.length > 0 && (
            <button
              type="button"
              onClick={onViewAll}
              className="min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium text-navy-900 underline underline-offset-4 hover:text-navy-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.viewAll}
            </button>
          )}
        </div>
      </div>

      {showControls && transactions.length > 0 && (
        <div className="grid grid-cols-1 gap-3 border-b border-cream-300 bg-cream-100/60 p-4 sm:grid-cols-12 sm:px-6">
          <div className="relative sm:col-span-4">
            <Search
              className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-50 ps-9 pe-3 py-2 text-sm text-navy-900 placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
            />
          </div>

          <div className="sm:col-span-2">
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label={monthAriaLabel}
              className="w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
            >
              <option value="all">{allMonthsLabel}</option>
              {monthOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as TransactionCategory | 'all')}
              aria-label={t.categoryLabel}
              className="w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
            >
              <option value="all">{t.allCategories}</option>
              {TRANSACTION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          <div
            className="grid grid-cols-3 gap-1 rounded-lg bg-cream-200 p-1 sm:col-span-4"
            role="group"
            aria-label={t.typeLabel}
          >
            {(['all', 'expense', 'income'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTypeFilter(option)}
                className={`min-h-[34px] rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  typeFilter === option
                    ? 'bg-cream-50 text-navy-900 border border-cream-300'
                    : 'text-ink-muted hover:text-navy-900 border border-transparent'
                }`}
              >
                {option === 'all' ? t.filterAll : option === 'expense' ? t.expense : t.income}
              </button>
            ))}
          </div>
        </div>
      )}

      {transactions.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-navy-900">{t.noTransactionsYet}</p>
          <p className="mt-1 text-xs text-ink-muted">{t.addFirstDesc(country.currencyCode)}</p>
          {onAddFirst && (
            <button
              type="button"
              onClick={onAddFirst}
              className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer"
            >
              {t.addFirstButton}
            </button>
          )}
        </div>
      ) : visible.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-navy-900">{t.noMatchingFound}</p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 min-h-[40px] rounded-lg border border-cream-300 bg-cream-100 px-4 py-2 text-xs font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
            >
              {t.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-cream-300 bg-cream-100/70 text-xs font-semibold text-ink-muted">
                  <th className="py-3 ps-6 pe-4 text-start">{t.colName}</th>
                  <th className="py-3 px-4 text-start">{t.colCategory}</th>
                  <th className="py-3 px-4 text-start">{t.colDate}</th>
                  <th className="py-3 px-4 text-start">{t.colType}</th>
                  <th className="py-3 px-4 text-end">{t.colAmount}</th>
                  <th className="py-3 ps-2 pe-6 text-end">
                    <span className="sr-only">{t.colActions}</span>
                  </th>
                </tr>
              </thead>
              <tbody id="transaction-list" className="divide-y divide-cream-200 text-sm">
                {visible.map((tx) => (
                  <tr key={tx.id} className="hover:bg-cream-100/50 transition-colors">
                    <td className="py-3.5 ps-6 pe-4">
                      <p className="font-medium text-navy-900">{tx.title}</p>
                      {(tx.bankLabel || tx.source === 'statement') && (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {tx.bankLabel ?? ''}
                          {tx.bankLabel && tx.source === 'statement' ? ' · ' : ''}
                          {tx.source === 'statement' ? 'Statement' : ''}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-ink-body">{t.categories[tx.category]}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap">
                      {formatDisplayDate(tx.date, country.locale)}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-xs font-semibold ${
                        tx.type === 'income' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {tx.type === 'income' ? t.income : t.expense}
                    </td>
                    <td
                      dir="ltr"
                      className={`py-3.5 px-4 text-end font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                        tx.type === 'income' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {formatSignedMoney(tx.amount, tx.type, country)}
                    </td>
                    <td className="py-2 ps-2 pe-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-0.5">
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(tx)}
                            aria-label={editAriaLabel(tx.title)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-cream-200 hover:text-navy-900 transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDelete(tx.id)}
                          aria-label={t.deleteEntry(tx.title)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-expense/10 hover:text-expense transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Tap List Rows */}
          <ul className="divide-y divide-cream-200 md:hidden">
            {visible.map((tx) => (
              <li
                key={tx.id}
                className="flex items-center justify-between gap-3 px-4 py-3.5 min-h-[64px]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-navy-900">{tx.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                    <span>{t.categories[tx.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-medium ${
                        tx.type === 'income' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {tx.type === 'income' ? t.income : t.expense}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatDisplayDate(tx.date, country.locale)}
                    </span>
                    {tx.bankLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{tx.bankLabel}</span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <span
                    dir="ltr"
                    className={`me-1 font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                      tx.type === 'income' ? 'text-income' : 'text-expense'
                    }`}
                  >
                    {formatSignedMoney(tx.amount, tx.type, country)}
                  </span>
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(tx)}
                      aria-label={editAriaLabel(tx.title)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:bg-cream-200 hover:text-navy-900 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDelete(tx.id)}
                    aria-label={t.deleteEntry(tx.title)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:bg-expense/10 hover:text-expense transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
