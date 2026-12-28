import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { FinancialSummary } from '../types';
import type { CountryConfig } from '../lib/countries';
import { formatMoney } from '../lib/currency';
import type { GuideTranslations } from '../lib/guideI18n';
import { getChecklistProgress, saveChecklistProgress } from '../lib/storage';

interface BeginnerGuideProps {
  userId: string;
  summary: FinancialSummary;
  country: CountryConfig;
  copy: GuideTranslations;
}

export function BeginnerGuide({
  userId,
  summary,
  country,
  copy,
}: BeginnerGuideProps) {
  const [monthlyIncomeInput, setMonthlyIncomeInput] = useState<string>(() =>
    summary.income > 0 ? String(summary.income) : '',
  );
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    getChecklistProgress(userId),
  );
  const [openTerm, setOpenTerm] = useState<string | null>(
    copy.glossaryItems[0]?.term ?? null,
  );

  const parsedIncome = Number(monthlyIncomeInput);
  const hasIncome = Number.isFinite(parsedIncome) && parsedIncome > 0;
  const needsAmount = hasIncome ? parsedIncome * 0.5 : 0;
  const wantsAmount = hasIncome ? parsedIncome * 0.3 : 0;
  const savingsAmount = hasIncome ? parsedIncome * 0.2 : 0;
  const spentPct = hasIncome ? Math.round((summary.expenses / parsedIncome) * 100) : 0;

  const symbolLen = country.currencySymbol.length;
  const amountPaddingClass =
    symbolLen >= 3 ? 'ps-14' : symbolLen === 2 ? 'ps-11' : 'ps-8';
  const step = country.fractionDigits === 0 ? '1' : country.fractionDigits === 3 ? '0.001' : '0.01';

  const toggleChecklist = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      saveChecklistProgress(userId, next);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Interactive 50 / 30 / 20 Budget Planner */}
      <section
        aria-labelledby="budget-planner-heading"
        className="rounded-xl bg-cream-50 border border-cream-300 p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2
              id="budget-planner-heading"
              className="font-display text-xl font-bold tracking-tight text-navy-900"
            >
              {copy.plannerTitle}
            </h2>
            <p className="mt-1 text-sm text-ink-muted max-w-xl">
              {copy.plannerSubtitle}
            </p>
          </div>
          {summary.income > 0 && (
            <button
              type="button"
              onClick={() => setMonthlyIncomeInput(String(summary.income))}
              className="min-h-[40px] rounded-lg border border-cream-300 bg-cream-100 px-3.5 py-2 text-xs font-medium text-navy-900 hover:bg-cream-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.useRecordedIncome(formatMoney(summary.income, country))}
            </button>
          )}
        </div>

        <div className="mt-5 max-w-sm">
          <label
            htmlFor="planner-income"
            className="block text-sm font-medium text-navy-900 mb-1.5"
          >
            {copy.monthlyIncomeLabel(country.currencySymbol)}
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center font-mono text-sm font-semibold text-navy-900"
            >
              {country.currencySymbol}
            </span>
            <input
              id="planner-income"
              type="number"
              min="0"
              step={step}
              inputMode="decimal"
              value={monthlyIncomeInput}
              onChange={(e) => setMonthlyIncomeInput(e.target.value)}
              placeholder={country.fractionDigits === 0 ? '50000' : '50000.00'}
              className={`w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 ${amountPaddingClass} pe-3.5 py-2.5 font-mono text-sm text-navy-900 tabular-nums placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900`}
            />
          </div>
        </div>

        {/* Visual 50 / 30 / 20 bar */}
        <div
          aria-hidden="true"
          className="mt-6 flex h-3 w-full overflow-hidden rounded-full bg-cream-200"
        >
          <div className="h-full bg-navy-900" style={{ width: '50%' }} />
          <div className="h-full bg-navy-600" style={{ width: '30%' }} />
          <div className="h-full bg-brass-500" style={{ width: '20%' }} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="border-t border-cream-300 pt-4">
            <p className="text-sm font-semibold text-navy-900">{copy.needsTitle}</p>
            <p
              dir="ltr"
              className="mt-1.5 font-mono text-2xl font-semibold text-navy-900 tabular-nums text-start"
            >
              {hasIncome ? formatMoney(needsAmount, country) : '—'}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {copy.needsDesc}
            </p>
          </div>

          <div className="border-t border-cream-300 pt-4">
            <p className="text-sm font-semibold text-navy-900">{copy.wantsTitle}</p>
            <p
              dir="ltr"
              className="mt-1.5 font-mono text-2xl font-semibold text-navy-700 tabular-nums text-start"
            >
              {hasIncome ? formatMoney(wantsAmount, country) : '—'}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {copy.wantsDesc}
            </p>
          </div>

          <div className="border-t border-cream-300 pt-4">
            <p className="text-sm font-semibold text-navy-900">{copy.savingsTitle}</p>
            <p
              dir="ltr"
              className="mt-1.5 font-mono text-2xl font-semibold text-income tabular-nums text-start"
            >
              {hasIncome ? formatMoney(savingsAmount, country) : '—'}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {copy.savingsDesc}
            </p>
          </div>
        </div>

        <p className="mt-5 border-t border-cream-200 pt-4 text-xs text-ink-body tabular-nums">
          {hasIncome
            ? copy.yourCurrentSpending(formatMoney(summary.expenses, country), spentPct)
            : copy.plannerEmptyHint}
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Plain-English Glossary */}
        <section
          aria-labelledby="glossary-heading"
          className="rounded-xl bg-cream-50 border border-cream-300 p-6 lg:col-span-7"
        >
          <h2
            id="glossary-heading"
            className="font-display text-lg font-semibold text-navy-900"
          >
            {copy.glossaryTitle}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{copy.glossarySubtitle}</p>

          <dl className="mt-5 divide-y divide-cream-200">
            {copy.glossaryItems.map((item) => {
              const isOpen = openTerm === item.term;
              return (
                <div key={item.term} className="py-1">
                  <dt>
                    <button
                      type="button"
                      onClick={() => setOpenTerm(isOpen ? null : item.term)}
                      aria-expanded={isOpen}
                      className="flex w-full min-h-[46px] items-center justify-between gap-4 py-2 text-start text-sm font-semibold text-navy-900 hover:text-navy-700 cursor-pointer"
                    >
                      <span>{item.term}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </dt>
                  {isOpen && (
                    <dd className="pb-3.5 text-sm leading-relaxed text-ink-body">
                      <p>{item.definition}</p>
                      <p className="mt-1.5 text-xs text-ink-muted">{item.example}</p>
                    </dd>
                  )}
                </div>
              );
            })}
          </dl>
        </section>

        {/* Simple First-Week Checklist */}
        <section
          aria-labelledby="checklist-heading"
          className="rounded-xl bg-cream-200/65 border border-cream-300 p-6 lg:col-span-5"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="checklist-heading"
              className="font-display text-lg font-semibold text-navy-900"
            >
              {copy.checklistTitle}
            </h2>
            <span className="font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap">
              {copy.checklistProgress(
                completedIds.filter((id) =>
                  copy.checklistItems.some((item) => item.id === id),
                ).length,
                copy.checklistItems.length,
              )}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-muted">{copy.checklistSubtitle}</p>

          <ul className="mt-5 divide-y divide-cream-300">
            {copy.checklistItems.map((item) => {
              const checked = completedIds.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggleChecklist(item.id)}
                    aria-pressed={checked}
                    className="flex w-full min-h-[56px] items-start gap-3 py-3 text-start cursor-pointer group"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? 'border-navy-900 bg-navy-900 text-cream-50'
                          : 'border-cream-400 bg-cream-50 group-hover:border-navy-900'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-sm font-medium ${
                          checked ? 'line-through text-ink-muted' : 'text-navy-900'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                        {item.detail}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
