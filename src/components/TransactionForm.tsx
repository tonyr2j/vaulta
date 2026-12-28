import { type FormEvent, useState } from 'react';
import {
  type AccountProfileType,
  type BankAccount,
  type NewTransactionInput,
  type TransactionCategory,
  type TransactionType,
  TRANSACTION_CATEGORIES,
} from '../types';
import type { CountryConfig } from '../lib/countries';
import { formatMoney, getTodayIsoDate } from '../lib/currency';
import type { Translations } from '../lib/i18n';
import type { SectionCopy } from '../lib/sectionCopy';

interface TransactionFormProps {
  onAdd: (
    input: NewTransactionInput,
  ) => { ok: true } | { ok: false; code: 'name' | 'amount' | 'category' };
  country: CountryConfig;
  t: Translations;
  heading?: string;
  activeSection: AccountProfileType;
  bankAccounts?: BankAccount[];
  sectionCopy?: SectionCopy;
}

export function TransactionForm({
  onAdd,
  country,
  t,
  heading,
  activeSection,
  bankAccounts = [],
  sectionCopy,
}: TransactionFormProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory | ''>('');
  const [type, setType] = useState<TransactionType>('expense');
  const [date, setDate] = useState(getTodayIsoDate());
  const [bankAccountId, setBankAccountId] = useState('');
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const step = country.fractionDigits === 0 ? '1' : country.fractionDigits === 3 ? '0.001' : '0.01';
  const symbolLen = country.currencySymbol.length;
  const amountPaddingClass =
    symbolLen >= 3 ? 'ps-14' : symbolLen === 2 ? 'ps-11' : 'ps-8';

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);

    if (!category) {
      setMessage({ text: t.errTxCategory, isError: true });
      return;
    }

    const chosenBank =
      activeSection === 'salaried'
        ? bankAccounts.find((acc) => acc.id === bankAccountId)
        : undefined;

    const parsedAmount = Number(amount);
    const result = onAdd({
      title,
      amount: parsedAmount,
      category,
      type,
      date,
      section: activeSection,
      bankAccountId: chosenBank?.id,
      bankLabel: chosenBank
        ? `${chosenBank.bankName} •••• ${chosenBank.lastFour}`
        : undefined,
      source: 'manual',
    });

    if (!result.ok) {
      const errorText =
        result.code === 'name'
          ? t.errTxName
          : result.code === 'amount'
            ? t.errTxAmount(formatMoney(0, country))
            : t.errTxCategory;
      setMessage({ text: errorText, isError: true });
      return;
    }

    setTitle('');
    setAmount('');
    setCategory('');
    setType('expense');
    setDate(getTodayIsoDate());
    setBankAccountId('');
    setMessage({ text: t.transactionAdded, isError: false });
  };

  return (
    <section
      aria-labelledby="transaction-form-heading"
      className="rounded-xl bg-cream-50 border border-cream-300 p-6"
    >
      <h2
        id="transaction-form-heading"
        className="font-display text-lg font-semibold text-navy-900"
      >
        {heading ?? t.addTransaction}
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        {t.formSubtitle(country.currencyCode, country.currencySymbol)}
      </p>

      <form id="transaction-form" onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        {/* Interactive Type Switcher */}
        <div>
          <span className="block text-sm font-medium text-navy-900 mb-1.5">{t.typeLabel}</span>
          <div
            className="grid grid-cols-2 gap-1 rounded-lg bg-cream-200 p-1"
            role="radiogroup"
            aria-label={t.typeLabel}
          >
            <button
              type="button"
              role="radio"
              aria-checked={type === 'expense'}
              onClick={() => setType('expense')}
              className={`min-h-[42px] rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                type === 'expense'
                  ? 'bg-cream-50 text-expense border border-cream-300'
                  : 'text-ink-muted hover:text-navy-900 border border-transparent'
              }`}
            >
              {t.expense}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={type === 'income'}
              onClick={() => setType('income')}
              className={`min-h-[42px] rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                type === 'income'
                  ? 'bg-cream-50 text-income border border-cream-300'
                  : 'text-ink-muted hover:text-navy-900 border border-transparent'
              }`}
            >
              {t.income}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-title"
            className="block text-sm font-medium text-navy-900 mb-1.5"
          >
            {t.transactionName}
          </label>
          <input
            id="tx-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.txNamePlaceholder}
            className="w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-sm font-medium text-navy-900 mb-1.5"
            >
              {t.amountLabel(country.currencySymbol)}
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center font-mono text-sm font-semibold text-navy-900"
              >
                {country.currencySymbol}
              </span>
              <input
                id="tx-amount"
                type="number"
                min={step}
                step={step}
                inputMode="decimal"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={country.fractionDigits === 0 ? '0' : '0.00'}
                className={`w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 ${amountPaddingClass} pe-3.5 py-2.5 font-mono text-sm text-navy-900 tabular-nums placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="tx-category"
              className="block text-sm font-medium text-navy-900 mb-1.5"
            >
              {t.categoryLabel}
            </label>
            <select
              id="tx-category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value as TransactionCategory | '')}
              className="w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 px-3 py-2.5 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
            >
              <option value="">{t.chooseCategory}</option>
              {TRANSACTION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-date"
            className="block text-sm font-medium text-navy-900 mb-1.5"
          >
            {t.dateLabel}
          </label>
          <input
            id="tx-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 px-3.5 py-2.5 font-mono text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
          />
        </div>

        {activeSection === 'salaried' && bankAccounts.length > 0 && sectionCopy && (
          <div>
            <label
              htmlFor="tx-bank"
              className="block text-sm font-medium text-navy-900 mb-1.5"
            >
              {sectionCopy.linkedAccountOptional}
            </label>
            <select
              id="tx-bank"
              value={bankAccountId}
              onChange={(e) => setBankAccountId(e.target.value)}
              className="w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 px-3 py-2.5 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
            >
              <option value="">{sectionCopy.noAccountOption}</option>
              {bankAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.nickname} ({acc.bankName} •••• {acc.lastFour})
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="submit"
          className="w-full min-h-[46px] rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
        >
          {t.addTransaction}
        </button>

        {message && (
          <p
            id="message"
            role={message.isError ? 'alert' : 'status'}
            className={`text-sm font-medium ${
              message.isError ? 'text-expense' : 'text-income'
            }`}
          >
            {message.text}
          </p>
        )}
      </form>
    </section>
  );
}
