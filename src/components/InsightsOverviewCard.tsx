import { AlertTriangle, ArrowRight, BarChart3, CheckCircle2, Target } from 'lucide-react';
import type { AccountProfileType, SavingsGoal } from '../types';
import type { MonthlyAnalytics } from '../lib/analytics';
import type { CountryConfig } from '../lib/countries';
import { formatMoney } from '../lib/currency';
import type { Translations } from '../lib/i18n';
import type { InsightsCopy } from '../lib/insightsCopy';

interface InsightsOverviewCardProps {
  analytics: MonthlyAnalytics;
  section: AccountProfileType;
  goals: SavingsGoal[];
  country: CountryConfig;
  t: Translations;
  copy: InsightsCopy;
  onOpenInsights: () => void;
}

export function InsightsOverviewCard({
  analytics,
  section,
  goals,
  country,
  t,
  copy,
  onOpenInsights,
}: InsightsOverviewCardProps) {
  const sectionLabel =
    section === 'salaried' ? copy.sectionScopeSalaried : copy.sectionScopeStudent;

  // Show up to 2 most urgent budget rows first
  const watchedBudgets = [...analytics.budgetRows]
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 2);

  const primaryGoal = goals[0] ?? null;
  const primaryGoalPct =
    primaryGoal && primaryGoal.targetAmount > 0
      ? (primaryGoal.savedAmount / primaryGoal.targetAmount) * 100
      : 0;

  return (
    <section
      aria-labelledby="insights-overview-heading"
      className="rounded-xl border border-cream-300 bg-cream-50 p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4.5 w-4.5 text-brass-600" aria-hidden="true" />
            <h2
              id="insights-overview-heading"
              className="font-display text-lg font-semibold text-navy-900"
            >
              {copy.overviewCardTitle}
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            {copy.overviewCardSubtitle(analytics.monthLabel, sectionLabel)}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenInsights}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cream-300 bg-cream-100 px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer shrink-0"
        >
          <span>{copy.openInsightsButton}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Monthly net snapshot */}
        <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-4">
          <p className="text-xs font-medium text-ink-muted">{copy.netCashFlow}</p>
          <p
            dir="ltr"
            className={`mt-1 font-mono text-xl font-bold tabular-nums ${
              analytics.net >= 0 ? 'text-income' : 'text-expense'
            }`}
          >
            {analytics.net >= 0 ? '+' : ''}
            {formatMoney(analytics.net, country)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {analytics.savingsRate !== null
              ? analytics.savingsRate >= 0
                ? `${copy.monthSavingsRate}: ${analytics.savingsRate}%`
                : copy.overspentThisMonth
              : copy.monthExpenses + ': ' + formatMoney(analytics.expenses.current, country)}
          </p>
        </div>

        {/* Budget watch */}
        <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-ink-muted">{copy.budgetsWatching}</p>
            {watchedBudgets.length > 0 && analytics.nearOrOverCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-expense">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                {analytics.nearOrOverCount}
              </span>
            ) : watchedBudgets.length > 0 ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-income" aria-hidden="true" />
            ) : null}
          </div>

          {watchedBudgets.length === 0 ? (
            <p className="mt-2 text-xs text-ink-muted">{copy.noBudgetsCompact}</p>
          ) : (
            <div className="mt-2.5 space-y-2.5">
              {watchedBudgets.map((row) => {
                const barClass =
                  row.status === 'over'
                    ? 'bg-expense'
                    : row.status === 'near'
                      ? 'bg-brass-500'
                      : 'bg-income';
                const label =
                  row.budget.category === 'overall'
                    ? copy.overallBudgetLabel
                    : t.categories[row.budget.category];
                return (
                  <div key={row.budget.id}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-navy-900">{label}</span>
                      <span className="font-mono text-ink-muted tabular-nums">
                        {Math.round(row.pct)}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-cream-200">
                      <div
                        className={`h-full rounded-full ${barClass}`}
                        style={{ width: `${Math.min(Math.max(row.pct, 3), 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Active goal */}
        <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-4">
          <div className="flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 text-income" aria-hidden="true" />
            <p className="text-xs font-medium text-ink-muted">{copy.topGoalLabel}</p>
          </div>
          {!primaryGoal ? (
            <p className="mt-2 text-xs text-ink-muted">{copy.noGoalsCompact}</p>
          ) : (
            <div className="mt-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm font-semibold text-navy-900">{primaryGoal.title}</p>
                <span className="font-mono text-xs font-medium text-income tabular-nums shrink-0">
                  {Math.round(primaryGoalPct)}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-cream-200">
                <div
                  className={`h-full rounded-full ${
                    primaryGoalPct >= 100 ? 'bg-income' : 'bg-navy-900'
                  }`}
                  style={{ width: `${Math.min(Math.max(primaryGoalPct, 3), 100)}%` }}
                />
              </div>
              <p dir="ltr" className="mt-1.5 font-mono text-[11px] text-ink-muted tabular-nums">
                {formatMoney(primaryGoal.savedAmount, country)}{' '}
                {copy.ofLimitLabel(formatMoney(primaryGoal.targetAmount, country))}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
