import type {
  AccountProfileType,
  BudgetCategoryKey,
  BudgetLimit,
  Transaction,
  TransactionCategory,
} from '../types';
import { getTodayIsoDate } from './currency';

export interface MonthlyPoint {
  monthKey: string; // YYYY-MM
  label: string; // e.g. Dec '26
  shortLabel: string; // e.g. Dec
  income: number;
  expenses: number;
  net: number;
  cumulativeNet: number;
}

export interface BudgetProgressRow {
  budget: BudgetLimit;
  spent: number;
  limit: number;
  remaining: number;
  pct: number;
  status: 'safe' | 'near' | 'over';
}

export interface MonthDelta {
  current: number;
  previous: number;
  diff: number;
  pctChange: number | null; // null if previous === 0
}

export interface CategoryMonthRow {
  category: TransactionCategory;
  amount: number;
  pctOfExpenses: number;
  previousAmount: number;
}

export interface MonthlyAnalytics {
  monthKey: string;
  prevMonthKey: string;
  monthLabel: string;
  prevMonthLabel: string;
  availableMonths: { key: string; label: string }[];
  income: MonthDelta;
  expenses: MonthDelta;
  net: number;
  savingsRate: number | null; // null if income === 0
  topCategory: CategoryMonthRow | null;
  largestExpense: Transaction | null;
  categoryRows: CategoryMonthRow[];
  monthlySeries: MonthlyPoint[];
  budgetRows: BudgetProgressRow[];
  nearOrOverCount: number;
  overCount: number;
  totalBudgetLimit: number;
  totalBudgetSpent: number;
  monthTransactions: Transaction[];
}

export function getMonthKey(dateStr: string): string {
  if (/^\d{4}-\d{2}/.test(dateStr)) {
    return dateStr.slice(0, 7);
  }
  return getTodayIsoDate().slice(0, 7);
}

export function getCurrentMonthKey(): string {
  return getTodayIsoDate().slice(0, 7);
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const monthIndex = (Number(mStr) || 1) - 1;
  const shifted = new Date(Date.UTC(year, monthIndex + deltaMonths, 1));
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatMonthLabel(monthKey: string, locale: string, includeYear = true): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const monthIndex = (Number(mStr) || 1) - 1;
  const dt = new Date(Date.UTC(year, monthIndex, 15));
  try {
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      ...(includeYear ? { year: 'numeric' } : {}),
      timeZone: 'UTC',
    }).format(dt);
  } catch {
    return monthKey;
  }
}

export function getAvailableMonths(
  transactions: Transaction[],
  locale: string,
): { key: string; label: string }[] {
  const keys = new Set<string>();
  const current = getCurrentMonthKey();
  keys.add(current);
  // Ensure at least the last 3 months are selectable for quick review
  keys.add(shiftMonthKey(current, -1));
  keys.add(shiftMonthKey(current, -2));

  for (const tx of transactions) {
    if (tx.date && /^\d{4}-\d{2}/.test(tx.date)) {
      keys.add(getMonthKey(tx.date));
    }
  }

  return Array.from(keys)
    .sort((a, b) => b.localeCompare(a))
    .map((key) => ({ key, label: formatMonthLabel(key, locale, true) }));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function computeDelta(current: number, previous: number): MonthDelta {
  const c = round2(current);
  const p = round2(previous);
  const diff = round2(c - p);
  const pctChange = p > 0 ? Math.round(((c - p) / p) * 100) : null;
  return { current: c, previous: p, diff, pctChange };
}

export function computeMonthlyAnalytics(
  transactions: Transaction[],
  budgets: BudgetLimit[],
  section: AccountProfileType,
  selectedMonthKey: string,
  locale: string,
): MonthlyAnalytics {
  const currentKey = selectedMonthKey || getCurrentMonthKey();
  const prevMonthKey = shiftMonthKey(currentKey, -1);
  const availableMonths = getAvailableMonths(transactions, locale);

  // Build 6-month trend window ending at selectedMonthKey
  const windowKeys: string[] = [];
  for (let i = -5; i <= 0; i += 1) {
    windowKeys.push(shiftMonthKey(currentKey, i));
  }

  const totalsByMonth = new Map<string, { income: number; expenses: number }>();
  for (const tx of transactions) {
    const mk = getMonthKey(tx.date);
    const entry = totalsByMonth.get(mk) ?? { income: 0, expenses: 0 };
    if (tx.type === 'income') {
      entry.income += tx.amount;
    } else {
      entry.expenses += tx.amount;
    }
    totalsByMonth.set(mk, entry);
  }

  let runningNet = 0;
  const monthlySeries: MonthlyPoint[] = windowKeys.map((mk) => {
    const entry = totalsByMonth.get(mk) ?? { income: 0, expenses: 0 };
    const income = round2(entry.income);
    const expenses = round2(entry.expenses);
    const net = round2(income - expenses);
    runningNet = round2(runningNet + net);
    return {
      monthKey: mk,
      label: formatMonthLabel(mk, locale, true),
      shortLabel: formatMonthLabel(mk, locale, false),
      income,
      expenses,
      net,
      cumulativeNet: runningNet,
    };
  });

  const curTotals = totalsByMonth.get(currentKey) ?? { income: 0, expenses: 0 };
  const prevTotals = totalsByMonth.get(prevMonthKey) ?? { income: 0, expenses: 0 };

  const incomeDelta = computeDelta(curTotals.income, prevTotals.income);
  const expenseDelta = computeDelta(curTotals.expenses, prevTotals.expenses);
  const net = round2(incomeDelta.current - expenseDelta.current);
  const savingsRate =
    incomeDelta.current > 0 ? Math.round((net / incomeDelta.current) * 100) : null;

  const monthTransactions = transactions.filter((tx) => getMonthKey(tx.date) === currentKey);
  const prevMonthExpenses = transactions.filter(
    (tx) => tx.type === 'expense' && getMonthKey(tx.date) === prevMonthKey,
  );
  const monthExpenses = monthTransactions.filter((tx) => tx.type === 'expense');

  const catTotals = new Map<TransactionCategory, number>();
  let largestExpense: Transaction | null = null;
  for (const tx of monthExpenses) {
    catTotals.set(tx.category, round2((catTotals.get(tx.category) ?? 0) + tx.amount));
    if (!largestExpense || tx.amount > largestExpense.amount) {
      largestExpense = tx;
    }
  }

  const prevCatTotals = new Map<TransactionCategory, number>();
  for (const tx of prevMonthExpenses) {
    prevCatTotals.set(tx.category, round2((prevCatTotals.get(tx.category) ?? 0) + tx.amount));
  }

  const totalMonthExpenses = round2(curTotals.expenses);
  const categoryRows: CategoryMonthRow[] = Array.from(catTotals.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      pctOfExpenses: totalMonthExpenses > 0 ? (amount / totalMonthExpenses) * 100 : 0,
      previousAmount: prevCatTotals.get(category) ?? 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const topCategory = categoryRows[0] ?? null;

  // Section-scoped budget progress
  const sectionBudgets = budgets.filter((b) => b.section === section);
  const budgetOrder = (cat: BudgetCategoryKey) => (cat === 'overall' ? 0 : 1);
  const budgetRows: BudgetProgressRow[] = [...sectionBudgets]
    .sort((a, b) => budgetOrder(a.category) - budgetOrder(b.category) || a.category.localeCompare(b.category))
    .map((budget) => {
      const spent =
        budget.category === 'overall'
          ? totalMonthExpenses
          : round2(catTotals.get(budget.category) ?? 0);
      const limit = round2(budget.monthlyLimit);
      const remaining = round2(limit - spent);
      const pct = limit > 0 ? (spent / limit) * 100 : 0;
      const status: BudgetProgressRow['status'] =
        pct >= 100 ? 'over' : pct >= 80 ? 'near' : 'safe';
      return { budget, spent, limit, remaining, pct, status };
    });

  const overallBudget = budgetRows.find((r) => r.budget.category === 'overall');
  const totalBudgetLimit = overallBudget
    ? overallBudget.limit
    : round2(budgetRows.reduce((acc, r) => acc + r.limit, 0));
  const totalBudgetSpent = overallBudget
    ? overallBudget.spent
    : round2(budgetRows.reduce((acc, r) => acc + r.spent, 0));

  const overCount = budgetRows.filter((r) => r.status === 'over').length;
  const nearOrOverCount = budgetRows.filter((r) => r.status !== 'safe').length;

  return {
    monthKey: currentKey,
    prevMonthKey,
    monthLabel: formatMonthLabel(currentKey, locale, true),
    prevMonthLabel: formatMonthLabel(prevMonthKey, locale, true),
    availableMonths,
    income: incomeDelta,
    expenses: expenseDelta,
    net,
    savingsRate,
    topCategory,
    largestExpense,
    categoryRows,
    monthlySeries,
    budgetRows,
    nearOrOverCount,
    overCount,
    totalBudgetLimit,
    totalBudgetSpent,
    monthTransactions,
  };
}
