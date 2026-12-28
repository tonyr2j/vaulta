import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Flame,
  PiggyBank,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  AccountProfileType,
  BudgetCategoryKey,
  SavingsGoal,
} from '../types';
import type { MonthlyAnalytics } from '../lib/analytics';
import type { CountryConfig } from '../lib/countries';
import { formatDisplayDate, formatMoney } from '../lib/currency';
import type { Translations } from '../lib/i18n';
import type { InsightsCopy } from '../lib/insightsCopy';
import { BudgetsGoalsSection } from './BudgetsGoalsSection';

interface InsightsViewProps {
  analytics: MonthlyAnalytics;
  section: AccountProfileType;
  goals: SavingsGoal[];
  country: CountryConfig;
  t: Translations;
  copy: InsightsCopy;
  onMonthChange: (monthKey: string) => void;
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

function formatCompactAxis(value: number, symbol: string): string {
  const abs = Math.abs(value);
  const prefix = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${prefix}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${prefix}${symbol}${(abs / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}k`;
  return `${prefix}${symbol}${Math.round(abs)}`;
}

export function InsightsView({
  analytics,
  section,
  goals,
  country,
  t,
  copy,
  onMonthChange,
  onSaveBudget,
  onDeleteBudget,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
}: InsightsViewProps) {
  const hasAnyChartData = analytics.monthlySeries.some(
    (pt) => pt.income > 0 || pt.expenses > 0,
  );

  const renderDeltaBadge = (
    pctChange: number | null,
    positiveIsGood: boolean,
  ) => {
    if (pctChange === null) {
      return (
        <span className="text-xs text-ink-muted">
          {copy.noPrevData(analytics.prevMonthLabel)}
        </span>
      );
    }
    const isUp = pctChange > 0;
    const isGood = pctChange === 0 ? true : positiveIsGood ? isUp : !isUp;
    const ArrowIcon = isUp ? ArrowUpRight : ArrowDownRight;

    return (
      <span
        className={`inline-flex items-center gap-0.5 text-xs font-medium ${
          pctChange === 0 ? 'text-ink-muted' : isGood ? 'text-income' : 'text-expense'
        }`}
      >
        <ArrowIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{copy.vsPrevMonth(pctChange, analytics.prevMonthLabel)}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Month Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cream-300 bg-cream-50 px-5 py-3.5">
        <div className="flex items-center gap-2 text-sm font-medium text-navy-900">
          <Calendar className="h-4 w-4 text-brass-600" aria-hidden="true" />
          <span>{copy.monthLabel}</span>
        </div>
        <select
          aria-label={copy.monthLabel}
          value={analytics.monthKey}
          onChange={(e) => onMonthChange(e.target.value)}
          className="min-h-[40px] rounded-lg border border-cream-300 bg-cream-100 px-3.5 py-1.5 text-sm font-medium text-navy-900 focus-visible:outline-2 focus-visible:outline-navy-900 cursor-pointer"
        >
          {analytics.availableMonths.map((m) => (
            <option key={m.key} value={m.key}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* 3 Monthly KPI Cards with MoM Deltas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-cream-300 bg-cream-50 p-5">
          <p className="text-xs font-medium text-ink-muted">{copy.monthIncome}</p>
          <p
            dir="ltr"
            className="mt-1.5 font-mono text-2xl font-bold text-income tabular-nums"
          >
            {formatMoney(analytics.income.current, country)}
          </p>
          <div className="mt-2">{renderDeltaBadge(analytics.income.pctChange, true)}</div>
        </div>

        <div className="rounded-xl border border-cream-300 bg-cream-50 p-5">
          <p className="text-xs font-medium text-ink-muted">{copy.monthExpenses}</p>
          <p
            dir="ltr"
            className="mt-1.5 font-mono text-2xl font-bold text-expense tabular-nums"
          >
            {formatMoney(analytics.expenses.current, country)}
          </p>
          <div className="mt-2">{renderDeltaBadge(analytics.expenses.pctChange, false)}</div>
        </div>

        <div className="rounded-xl border border-navy-800 bg-navy-900 p-5 text-cream-50">
          <p className="text-xs font-medium text-cream-300">{copy.monthSavingsRate}</p>
          <p dir="ltr" className="mt-1.5 font-mono text-2xl font-bold tabular-nums">
            {analytics.savingsRate !== null ? `${analytics.savingsRate}%` : '—'}
          </p>
          <p dir="ltr" className="mt-2 text-xs text-cream-300 font-mono tabular-nums">
            {analytics.net >= 0 ? copy.savedThisMonth : copy.overspentThisMonth}:{' '}
            {formatMoney(Math.abs(analytics.net), country)}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Income vs Expenses Grouped Bar Chart */}
        <section
          aria-labelledby="income-expense-chart-heading"
          className="rounded-xl border border-cream-300 bg-cream-50 p-6 lg:col-span-7"
        >
          <div>
            <h2
              id="income-expense-chart-heading"
              className="font-display text-lg font-semibold text-navy-900"
            >
              {copy.incomeVsExpenseTitle}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">{copy.incomeVsExpenseSubtitle}</p>
          </div>

          {!hasAnyChartData ? (
            <div className="mt-6 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-cream-400 bg-cream-100/60 px-6 text-center">
              <p className="text-sm font-medium text-navy-900">{copy.chartEmptyTitle}</p>
              <p className="mt-1 text-xs text-ink-muted">{copy.chartEmptyDesc}</p>
            </div>
          ) : (
            <div className="mt-5 h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.monthlySeries}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5dccb" vertical={false} />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fill: '#5a687d', fontSize: 12 }}
                    axisLine={{ stroke: '#e5dccb' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#5a687d', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                    tickFormatter={(v) => formatCompactAxis(Number(v), country.currencySymbol)}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      formatMoney(Number(value), country),
                      name === 'income' ? copy.legendIncome : copy.legendExpenses,
                    ]}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.label ?? String(_label)
                    }
                    contentStyle={{
                      backgroundColor: '#fffdf8',
                      border: '1px solid #d1c4ad',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#0b1d3a',
                    }}
                  />
                  <Legend
                    formatter={(value) =>
                      value === 'income' ? copy.legendIncome : copy.legendExpenses
                    }
                    wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                  />
                  <Bar
                    dataKey="income"
                    name="income"
                    fill="#176b45"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="expenses"
                    name="expenses"
                    fill="#a62c2b"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Cumulative Net Cash Flow Area Chart */}
        <section
          aria-labelledby="net-trend-chart-heading"
          className="rounded-xl border border-cream-300 bg-cream-50 p-6 lg:col-span-5"
        >
          <div>
            <h2
              id="net-trend-chart-heading"
              className="font-display text-lg font-semibold text-navy-900"
            >
              {copy.netTrendTitle}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">{copy.netTrendSubtitle}</p>
          </div>

          {!hasAnyChartData ? (
            <div className="mt-6 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-cream-400 bg-cream-100/60 px-6 text-center">
              <p className="text-sm font-medium text-navy-900">{copy.chartEmptyTitle}</p>
              <p className="mt-1 text-xs text-ink-muted">{copy.chartEmptyDesc}</p>
            </div>
          ) : (
            <div className="mt-5 h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={analytics.monthlySeries}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="vaultaNetFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0b1d3a" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0b1d3a" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5dccb" vertical={false} />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fill: '#5a687d', fontSize: 12 }}
                    axisLine={{ stroke: '#e5dccb' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#5a687d', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                    tickFormatter={(v) => formatCompactAxis(Number(v), country.currencySymbol)}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatMoney(Number(value), country),
                      copy.legendCumulative,
                    ]}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.label ?? String(_label)
                    }
                    contentStyle={{
                      backgroundColor: '#fffdf8',
                      border: '1px solid #d1c4ad',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#0b1d3a',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulativeNet"
                    stroke="#0b1d3a"
                    strokeWidth={2.5}
                    fill="url(#vaultaNetFill)"
                    dot={{ r: 3.5, fill: '#b4893e', stroke: '#0b1d3a', strokeWidth: 1.5 }}
                    activeDot={{ r: 5, fill: '#b4893e', stroke: '#0b1d3a', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Plain-English Monthly Highlights */}
      <section
        aria-labelledby="highlights-heading"
        className="rounded-xl border border-cream-300 bg-cream-50 p-6"
      >
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4.5 w-4.5 text-brass-600" aria-hidden="true" />
          <h2 id="highlights-heading" className="font-display text-lg font-semibold text-navy-900">
            {copy.highlightsTitle}
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <Flame className="h-3.5 w-3.5 text-brass-600" aria-hidden="true" />
              <span>{copy.topSpendLabel}</span>
            </div>
            {analytics.topCategory ? (
              <>
                <p className="mt-1.5 font-display text-base font-bold text-navy-900">
                  {t.categories[analytics.topCategory.category]}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {copy.topSpendDetail(
                    formatMoney(analytics.topCategory.amount, country),
                    analytics.topCategory.pctOfExpenses,
                  )}
                </p>
              </>
            ) : (
              <p className="mt-1.5 text-xs text-ink-muted">{copy.noMonthExpenses}</p>
            )}
          </div>

          <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <ArrowDownRight className="h-3.5 w-3.5 text-expense" aria-hidden="true" />
              <span>{copy.biggestEntryLabel}</span>
            </div>
            {analytics.largestExpense ? (
              <>
                <p dir="ltr" className="mt-1.5 font-mono text-base font-bold text-expense tabular-nums">
                  {formatMoney(analytics.largestExpense.amount, country)}
                </p>
                <p className="mt-1 truncate text-xs text-ink-muted">
                  {copy.biggestEntryDetail(
                    analytics.largestExpense.title,
                    formatDisplayDate(analytics.largestExpense.date, country.locale),
                  )}
                </p>
              </>
            ) : (
              <p className="mt-1.5 text-xs text-ink-muted">{copy.noMonthExpenses}</p>
            )}
          </div>

          <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              {analytics.nearOrOverCount > 0 ? (
                <AlertTriangle className="h-3.5 w-3.5 text-expense" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 text-income" aria-hidden="true" />
              )}
              <span>{copy.budgetAlertLabel}</span>
            </div>
            <p className="mt-1.5 text-xs font-medium text-navy-900 leading-relaxed">
              {analytics.budgetRows.length === 0
                ? copy.noBudgetsCompact
                : analytics.overCount > 0
                  ? copy.budgetOverWarn(analytics.overCount)
                  : analytics.nearOrOverCount > 0
                    ? copy.budgetNearWarn(analytics.nearOrOverCount)
                    : copy.budgetAllGood}
            </p>
          </div>

          <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <PiggyBank className="h-3.5 w-3.5 text-income" aria-hidden="true" />
              <span>{copy.savingsInsightLabel}</span>
            </div>
            <p className="mt-1.5 text-xs font-medium text-navy-900 leading-relaxed">
              {analytics.savingsRate === null
                ? copy.chartEmptyDesc
                : analytics.savingsRate >= 20
                  ? copy.savingsStrong(analytics.savingsRate)
                  : analytics.savingsRate >= 0
                    ? copy.savingsSteady(analytics.savingsRate)
                    : copy.savingsNegative}
            </p>
          </div>
        </div>
      </section>

      {/* Section-Scoped Monthly Budgets & Savings Goals */}
      <BudgetsGoalsSection
        section={section}
        budgetRows={analytics.budgetRows}
        goals={goals}
        country={country}
        t={t}
        copy={copy}
        onSaveBudget={onSaveBudget}
        onDeleteBudget={onDeleteBudget}
        onAddGoal={onAddGoal}
        onContributeGoal={onContributeGoal}
        onDeleteGoal={onDeleteGoal}
      />
    </div>
  );
}
