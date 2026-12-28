import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  TRANSACTION_CATEGORIES,
  type Transaction,
  type TransactionCategory,
  type TransactionType,
  type UpdateTransactionInput,
} from '../types';
import type { CountryConfig } from '../lib/countries';
import type { Translations } from '../lib/i18n';
import type { InsightsCopy } from '../lib/insightsCopy';

interface EditTransactionModalProps {
  transaction: Transaction;
  country: CountryConfig;
  t: Translations;
  copy: InsightsCopy;
  onSave: (
    transactionId: string,
    input: UpdateTransactionInput,
  ) => { ok: true } | { ok: false; code: 'name' | 'amount' | 'category' };
  onClose: () => void;
}

export function EditTransactionModal({
  transaction,
  country,
  t,
  copy,
  onSave,
  onClose,
}: EditTransactionModalProps) {
  const [title, setTitle] = useState(transaction.title);
  const [amount, setAmount] = useState(String(transaction.amount));
  const [category, setCategory] = useState<TransactionCategory>(transaction.category);
  const [type, setType] = useState<TransactionType>(transaction.type);
  const [date, setDate] = useState(transaction.date);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!title.trim()) {
      setError(copy.errTitle);
      return;
    }
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError(copy.errAmount);
      return;
    }

    const result = onSave(transaction.id, {
      title,
      amount: numeric,
      category,
      type,
      date: date || transaction.date,
    });
    if (!result.ok) {
      setError(result.code === 'amount' ? copy.errAmount : copy.errTitle);
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-tx-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <h2 id="edit-tx-title" className="font-display text-lg font-bold text-navy-900">
            {copy.editEntryTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.cancelButton}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-cream-200 hover:text-navy-900 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-cream-200 p-1">
            {(['expense', 'income'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setType(option)}
                className={`min-h-[38px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  type === option
                    ? 'bg-cream-50 text-navy-900 border border-cream-300'
                    : 'text-ink-muted hover:text-navy-900 border border-transparent'
                }`}
              >
                {option === 'expense' ? t.expense : t.income}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="edit-title" className="block text-xs font-semibold text-navy-900">
              {t.colName}
            </label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              className="mt-1 w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-100/60 px-3 py-2 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-navy-900"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-amount" className="block text-xs font-semibold text-navy-900">
                {t.colAmount} ({country.currencySymbol})
              </label>
              <input
                id="edit-amount"
                type="number"
                min="0.01"
                step="any"
                inputMode="decimal"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError('');
                }}
                className="mt-1 w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-100/60 px-3 py-2 font-mono text-sm text-navy-900 tabular-nums focus-visible:outline-2 focus-visible:outline-navy-900"
              />
            </div>

            <div>
              <label htmlFor="edit-date" className="block text-xs font-semibold text-navy-900">
                {copy.dateLabel}
              </label>
              <input
                id="edit-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-100/60 px-3 py-2 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-navy-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-category" className="block text-xs font-semibold text-navy-900">
              {t.categoryLabel}
            </label>
            <select
              id="edit-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TransactionCategory)}
              className="mt-1 w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-100/60 px-3 py-2 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-navy-900"
            >
              {TRANSACTION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-expense">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-lg border border-cream-300 bg-cream-100 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
            >
              {copy.cancelButton}
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-lg bg-navy-900 px-5 py-2 text-sm font-medium text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer"
            >
              {copy.saveChangesButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
