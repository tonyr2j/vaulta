import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pencil,
  Plus,
  Target,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  TRANSACTION_CATEGORIES,
  type AccountProfileType,
  type BudgetCategoryKey,
  type SavingsGoal,
} from '../types';
import type { BudgetProgressRow } from '../lib/analytics';
import type { CountryConfig } from '../lib/countries';
import { formatDisplayDate, formatMoney } from '../lib/currency';
import type { Translations } from '../lib/i18n';
import type { InsightsCopy } from '../lib/insightsCopy';

interface BudgetsGoalsSectionProps {
  section: AccountProfileType;
  budgetRows: BudgetProgressRow[];
  goals: SavingsGoal[];
  country: CountryConfig;
  t: Translations;
  copy: InsightsCopy;
  onSaveBudget: (
    category: BudgetCategoryKey,
    monthlyLimit: number,
  ) => { ok: true } | { ok: false };
  onDeleteBudget: (budgetId: string) => void;
  onAddGoal: (input: {
    title: string;
    targetAmount: number;
    savedAmount?: number;
    targetDate?: string;
  }) => { ok: true } | { ok: false; code: 'title' | 'target' };
  onContributeGoal: (goalId: string, amount: number) => { ok: true } | { ok: false };
  onDeleteGoal: (goalId: string) => void;
}

export function BudgetsGoalsSection({
  section,
  budgetRows,
  goals,
  country,
  t,
  copy,
  onSaveBudget,
  onDeleteBudget,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
}: BudgetsGoalsSectionProps) {
  const sectionLabel =
    section === 'salaried' ? copy.sectionScopeSalaried : copy.sectionScopeStudent;

  // Budget form state
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [budgetCategory, setBudgetCategory] = useState<BudgetCategoryKey>('overall');
  const [budgetLimitInput, setBudgetLimitInput] = useState('');
  const [budgetError, setBudgetError] = useState('');

  // Goal form state
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('');
  const [goalDate, setGoalDate] = useState('');
  const [goalError, setGoalError] = useState('');

  // Inline contribution state
  const [contributingGoalId, setContributingGoalId] = useState<string | null>(null);
  const [contributeAmount, setContributeAmount] = useState('');

  const labelForBudgetCategory = (cat: BudgetCategoryKey): string =>
    cat === 'overall' ? copy.overallBudgetLabel : t.categories[cat];

  const handleOpenEditBudget = (cat: BudgetCategoryKey, limit: number) => {
    setBudgetCategory(cat);
    setBudgetLimitInput(String(limit));
    setBudgetError('');
    setShowBudgetForm(true);
  };

  const handleBudgetSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(budgetLimitInput);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setBudgetError(copy.errBudgetLimit);
      return;
    }
    const result = onSaveBudget(budgetCategory, numeric);
    if (!result.ok) {
      setBudgetError(copy.errBudgetLimit);
      return;
    }
    setBudgetLimitInput('');
    setBudgetError('');
    setShowBudgetForm(false);
  };

  const handleGoalSubmit = (e: FormEvent) => {
    e.preventDefault();
    const targetNum = Number(goalTarget);
    const savedNum = goalSaved.trim() === '' ? 0 : Number(goalSaved);
    if (!goalTitle.trim()) {
      setGoalError(copy.errGoalTitle);
      return;
    }
    if (!Number.isFinite(targetNum) || targetNum <= 0) {
      setGoalError(copy.errGoalTarget);
      return;
    }
    const result = onAddGoal({
      title: goalTitle,
      targetAmount: targetNum,
      savedAmount: Number.isFinite(savedNum) && savedNum > 0 ? savedNum : 0,
      targetDate: goalDate || undefined,
    });
    if (!result.ok) {
      setGoalError(result.code === 'title' ? copy.errGoalTitle : copy.errGoalTarget);
      return;
    }
    setGoalTitle('');
    setGoalTarget('');
    setGoalSaved('');
    setGoalDate('');
    setGoalError('');
    setShowGoalForm(false);
  };

  const handleContributeSubmit = (e: FormEvent, goalId: string) => {
    e.preventDefault();
    const amt = Number(contributeAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    const res = onContributeGoal(goalId, amt);
    if (res.ok) {
      setContributeAmount('');
      setContributingGoalId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
      {/* Monthly Budgets Panel */}
      <section
        aria-labelledby="budgets-heading"
        className="rounded-xl border border-cream-300 bg-cream-50 p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Wallet className="h-4.5 w-4.5 text-brass-600" aria-hidden="true" />
              <h2 id="budgets-heading" className="font-display text-lg font-semibold text-navy-900">
                {copy.budgetsTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{copy.budgetsSubtitle(sectionLabel)}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setBudgetError('');
              setShowBudgetForm((prev) => !prev);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.addBudgetButton}</span>
          </button>
        </div>

        {showBudgetForm && (
          <form
            onSubmit={handleBudgetSubmit}
            className="mt-4 rounded-xl border border-cream-300 bg-cream-100 p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="budget-category"
                  className="block text-xs font-semibold text-navy-900"
                >
                  {copy.budgetCategoryLabel}
                </label>
                <select
                  id="budget-category"
                  value={budgetCategory}
                  onChange={(e) => setBudgetCategory(e.target.value as BudgetCategoryKey)}
                  className="mt-1 w-full min-h-[40px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-navy-900"
                >
                  <option value="overall">{copy.overallBudgetLabel}</option>
                  {TRANSACTION_CATEGORIES.filter((c) => c !== 'Salary').map((cat) => (
                    <option key={cat} value={cat}>
                      {t.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="budget-limit"
                  className="block text-xs font-semibold text-navy-900"
                >
                  {copy.budgetLimitLabel} ({country.currencySymbol})
                </label>
                <input
                  id="budget-limit"
                  type="number"
                  min="1"
                  step="any"
                  inputMode="decimal"
                  value={budgetLimitInput}
                  onChange={(e) => {
                    setBudgetLimitInput(e.target.value);
                    if (budgetError) setBudgetError('');
                  }}
                  placeholder="0"
                  className="mt-1 w-full min-h-[40px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 font-mono text-sm text-navy-900 tabular-nums focus-visible:outline-2 focus-visible:outline-navy-900"
                />
              </div>
            </div>
            {budgetError && (
              <p role="alert" className="text-xs font-medium text-expense">
                {budgetError}
              </p>
            )}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowBudgetForm(false);
                  setBudgetError('');
                }}
                className="min-h-[38px] rounded-lg border border-cream-300 bg-cream-50 px-3.5 py-1.5 text-xs font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
              >
                {copy.cancelButton}
              </button>
              <button
                type="submit"
                className="min-h-[38px] rounded-lg bg-navy-900 px-4 py-1.5 text-xs font-medium text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer"
              >
                {copy.saveBudgetButton}
              </button>
            </div>
          </form>
        )}

        {budgetRows.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-cream-400 bg-cream-100/60 px-4 py-8 text-center">
            <p className="text-sm font-medium text-navy-900">{copy.noBudgetsTitle}</p>
            <p className="mt-1 text-xs text-ink-muted">{copy.noBudgetsDesc}</p>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {budgetRows.map((row) => {
              const barColor =
                row.status === 'over'
                  ? 'bg-expense'
                  : row.status === 'near'
                    ? 'bg-brass-500'
                    : 'bg-income';
              const statusColor =
                row.status === 'over'
                  ? 'text-expense'
                  : row.status === 'near'
                    ? 'text-brass-600'
                    : 'text-income';
              const StatusIcon = row.status === 'safe' ? CheckCircle2 : AlertTriangle;

              return (
                <li
                  key={row.budget.id}
                  className="rounded-xl border border-cream-200 bg-cream-100/50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-900">
                        {labelForBudgetCategory(row.budget.category)}
                      </p>
                      <p className={`mt-0.5 inline-flex items-center gap-1 text-xs font-medium ${statusColor}`}>
                        <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {row.status === 'over'
                            ? copy.statusOver
                            : row.status === 'near'
                              ? copy.statusNear
                              : copy.statusSafe}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {Math.round(row.pct)}%
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenEditBudget(row.budget.category, row.budget.monthlyLimit)
                        }
                        aria-label={`${copy.updateBudgetButton} ${labelForBudgetCategory(row.budget.category)}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-cream-200 hover:text-navy-900 transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBudget(row.budget.id)}
                        aria-label={`${copy.deleteButton} ${labelForBudgetCategory(row.budget.category)}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-expense/10 hover:text-expense transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-cream-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${Math.min(Math.max(row.pct, 2), 100)}%` }}
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span dir="ltr" className="font-mono text-navy-900 tabular-nums">
                      {formatMoney(row.spent, country)}{' '}
                      <span className="text-ink-muted">
                        {copy.ofLimitLabel(formatMoney(row.limit, country))}
                      </span>
                    </span>
                    <span
                      dir="ltr"
                      className={`font-mono font-medium tabular-nums ${
                        row.remaining < 0 ? 'text-expense' : 'text-ink-muted'
                      }`}
                    >
                      {row.remaining < 0
                        ? copy.overByLabel(formatMoney(Math.abs(row.remaining), country))
                        : copy.remainingLabel(formatMoney(row.remaining, country))}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Savings Goals Panel */}
      <section
        aria-labelledby="goals-heading"
        className="rounded-xl border border-cream-300 bg-cream-50 p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Target className="h-4.5 w-4.5 text-income" aria-hidden="true" />
              <h2 id="goals-heading" className="font-display text-lg font-semibold text-navy-900">
                {copy.goalsTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{copy.goalsSubtitle(sectionLabel)}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setGoalError('');
              setShowGoalForm((prev) => !prev);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.addGoalButton}</span>
          </button>
        </div>

        {showGoalForm && (
          <form
            onSubmit={handleGoalSubmit}
            className="mt-4 rounded-xl border border-cream-300 bg-cream-100 p-4 space-y-3"
          >
            <div>
              <label htmlFor="goal-title" className="block text-xs font-semibold text-navy-900">
                {copy.goalNameLabel}
              </label>
              <input
                id="goal-title"
                type="text"
                value={goalTitle}
                onChange={(e) => {
                  setGoalTitle(e.target.value);
                  if (goalError) setGoalError('');
                }}
                placeholder={copy.goalNamePlaceholder}
                className="mt-1 w-full min-h-[40px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 text-sm text-navy-900 placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-navy-900"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="goal-target" className="block text-xs font-semibold text-navy-900">
                  {copy.goalTargetLabel} ({country.currencySymbol})
                </label>
                <input
                  id="goal-target"
                  type="number"
                  min="1"
                  step="any"
                  inputMode="decimal"
                  value={goalTarget}
                  onChange={(e) => {
                    setGoalTarget(e.target.value);
                    if (goalError) setGoalError('');
                  }}
                  placeholder="0"
                  className="mt-1 w-full min-h-[40px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 font-mono text-sm text-navy-900 tabular-nums focus-visible:outline-2 focus-visible:outline-navy-900"
                />
              </div>

              <div>
                <label htmlFor="goal-saved" className="block text-xs font-semibold text-navy-900">
                  {copy.goalSavedLabel} ({country.currencySymbol})
                </label>
                <input
                  id="goal-saved"
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  value={goalSaved}
                  onChange={(e) => setGoalSaved(e.target.value)}
                  placeholder="0"
                  className="mt-1 w-full min-h-[40px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 font-mono text-sm text-navy-900 tabular-nums focus-visible:outline-2 focus-visible:outline-navy-900"
                />
              </div>

              <div>
                <label htmlFor="goal-date" className="block text-xs font-semibold text-navy-900">
                  {copy.goalDateLabel}
                </label>
                <input
                  id="goal-date"
                  type="date"
                  value={goalDate}
                  onChange={(e) => setGoalDate(e.target.value)}
                  className="mt-1 w-full min-h-[40px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-navy-900"
                />
              </div>
            </div>

            {goalError && (
              <p role="alert" className="text-xs font-medium text-expense">
                {goalError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowGoalForm(false);
                  setGoalError('');
                }}
                className="min-h-[38px] rounded-lg border border-cream-300 bg-cream-50 px-3.5 py-1.5 text-xs font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
              >
                {copy.cancelButton}
              </button>
              <button
                type="submit"
                className="min-h-[38px] rounded-lg bg-navy-900 px-4 py-1.5 text-xs font-medium text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer"
              >
                {copy.saveGoalButton}
              </button>
            </div>
          </form>
        )}

        {goals.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-cream-400 bg-cream-100/60 px-4 py-8 text-center">
            <p className="text-sm font-medium text-navy-900">{copy.noGoalsTitle}</p>
            <p className="mt-1 text-xs text-ink-muted">{copy.noGoalsDesc}</p>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {goals.map((goal) => {
              const pct = goal.targetAmount > 0 ? (goal.savedAmount / goal.targetAmount) * 100 : 0;
              const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
              const isComplete = goal.savedAmount >= goal.targetAmount;
              const isContributing = contributingGoalId === goal.id;

              return (
                <li
                  key={goal.id}
                  className="rounded-xl border border-cream-200 bg-cream-100/50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-900">{goal.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                        <span
                          className={`font-medium ${isComplete ? 'text-income' : 'text-navy-700'}`}
                        >
                          {isComplete ? copy.goalCompleted : `${Math.round(pct)}%`}
                        </span>
                        {goal.targetDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {copy.goalTargetBy(formatDisplayDate(goal.targetDate, country.locale))}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      aria-label={`${copy.deleteButton} ${goal.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-expense/10 hover:text-expense transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-cream-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isComplete ? 'bg-income' : 'bg-navy-900'
                      }`}
                      style={{ width: `${Math.min(Math.max(pct, 2), 100)}%` }}
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span dir="ltr" className="font-mono text-xs text-navy-900 tabular-nums">
                      {formatMoney(goal.savedAmount, country)}{' '}
                      <span className="text-ink-muted">
                        {copy.ofLimitLabel(formatMoney(goal.targetAmount, country))}
                      </span>
                    </span>

                    {!isContributing && (
                      <div className="flex items-center gap-3">
                        {!isComplete && (
                          <span dir="ltr" className="font-mono text-xs text-ink-muted tabular-nums">
                            {copy.goalRemaining(formatMoney(remaining, country))}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setContributingGoalId(goal.id);
                            setContributeAmount('');
                          }}
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-cream-300 bg-cream-50 px-2.5 py-1 text-xs font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          <span>{copy.contributeButton}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {isContributing && (
                    <form
                      onSubmit={(e) => handleContributeSubmit(e, goal.id)}
                      className="mt-3 flex items-center gap-2"
                    >
                      <input
                        type="number"
                        min="1"
                        step="any"
                        inputMode="decimal"
                        value={contributeAmount}
                        onChange={(e) => setContributeAmount(e.target.value)}
                        placeholder={`${copy.contributePlaceholder} (${country.currencySymbol})`}
                        className="min-w-0 flex-1 min-h-[36px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-1.5 font-mono text-xs text-navy-900 tabular-nums focus-visible:outline-2 focus-visible:outline-navy-900"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="min-h-[36px] rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-medium text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer"
                      >
                        {copy.addContributionConfirm}
                      </button>
                      <button
                        type="button"
                        onClick={() => setContributingGoalId(null)}
                        className="min-h-[36px] rounded-lg border border-cream-300 bg-cream-50 px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-navy-900 transition-colors cursor-pointer"
                      >
                        {copy.cancelButton}
                      </button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
