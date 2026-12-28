import type { LanguageCode } from './i18n';

export interface InsightsCopy {
  navInsights: string;
  navInsightsMobile: string;
  pageTitle: string;
  pageSubtitle: (sectionLabel: string) => string;
  monthLabel: string;
  allMonths: string;
  sectionScopeStudent: string;
  sectionScopeSalaried: string;

  // Summary KPIs
  monthIncome: string;
  monthExpenses: string;
  monthSavingsRate: string;
  vsPrevMonth: (pct: number, prevMonth: string) => string;
  noPrevData: (prevMonth: string) => string;
  netCashFlow: string;
  savedThisMonth: string;
  overspentThisMonth: string;

  // Charts
  incomeVsExpenseTitle: string;
  incomeVsExpenseSubtitle: string;
  netTrendTitle: string;
  netTrendSubtitle: string;
  chartEmptyTitle: string;
  chartEmptyDesc: string;
  legendIncome: string;
  legendExpenses: string;
  legendNet: string;
  legendCumulative: string;

  // Insights highlights
  highlightsTitle: string;
  topSpendLabel: string;
  topSpendDetail: (cat: string, pct: number) => string;
  biggestEntryLabel: string;
  biggestEntryDetail: (title: string, date: string) => string;
  budgetAlertLabel: string;
  budgetAllGood: string;
  budgetNearWarn: (count: number) => string;
  budgetOverWarn: (count: number) => string;
  savingsInsightLabel: string;
  savingsStrong: (rate: number) => string;
  savingsSteady: (rate: number) => string;
  savingsNegative: string;
  noMonthExpenses: string;

  // Budgets
  budgetsTitle: string;
  budgetsSubtitle: (sectionLabel: string) => string;
  overallBudgetLabel: string;
  addBudgetButton: string;
  budgetCategoryLabel: string;
  budgetLimitLabel: string;
  saveBudgetButton: string;
  updateBudgetButton: string;
  noBudgetsTitle: string;
  noBudgetsDesc: string;
  statusSafe: string;
  statusNear: string;
  statusOver: string;
  remainingLabel: (amount: string) => string;
  overByLabel: (amount: string) => string;
  ofLimitLabel: (limit: string) => string;

  // Goals
  goalsTitle: string;
  goalsSubtitle: (sectionLabel: string) => string;
  addGoalButton: string;
  goalNameLabel: string;
  goalNamePlaceholder: string;
  goalTargetLabel: string;
  goalSavedLabel: string;
  goalDateLabel: string;
  saveGoalButton: string;
  contributeButton: string;
  contributePlaceholder: string;
  addContributionConfirm: string;
  goalCompleted: string;
  goalRemaining: (amount: string) => string;
  goalTargetBy: (date: string) => string;
  noGoalsTitle: string;
  noGoalsDesc: string;

  // Overview card
  overviewCardTitle: string;
  overviewCardSubtitle: (month: string, sectionLabel: string) => string;
  openInsightsButton: string;
  budgetsWatching: string;
  topGoalLabel: string;
  noBudgetsCompact: string;
  noGoalsCompact: string;

  // Edit transaction modal
  editEntryTitle: string;
  editActionLabel: (title: string) => string;
  saveChangesButton: string;
  cancelButton: string;
  deleteButton: string;
  dateLabel: string;
  errTitle: string;
  errAmount: string;
  errGoalTitle: string;
  errGoalTarget: string;
  errBudgetLimit: string;
}

const en: InsightsCopy = {
  navInsights: 'Insights',
  navInsightsMobile: 'Insights',
  pageTitle: 'Insights, Budgets & Goals',
  pageSubtitle: (sectionLabel) =>
    `Monthly trends, category budgets, and savings goals for ${sectionLabel}.`,
  monthLabel: 'Viewing month',
  allMonths: 'All months',
  sectionScopeStudent: 'Student',
  sectionScopeSalaried: 'Salaried',

  monthIncome: 'Income this month',
  monthExpenses: 'Expenses this month',
  monthSavingsRate: 'Savings rate',
  vsPrevMonth: (pct, prevMonth) => `${pct >= 0 ? '+' : ''}${pct}% vs ${prevMonth}`,
  noPrevData: (prevMonth) => `No entries in ${prevMonth}`,
  netCashFlow: 'Net cash flow',
  savedThisMonth: 'Saved this month',
  overspentThisMonth: 'Over income this month',

  incomeVsExpenseTitle: 'Income vs. Expenses',
  incomeVsExpenseSubtitle: 'Last 6 months ending at your selected month.',
  netTrendTitle: 'Cumulative Net Cash Flow',
  netTrendSubtitle: 'Running balance trend across the 6-month window.',
  chartEmptyTitle: 'No monthly trend data yet',
  chartEmptyDesc: 'Add income or expense entries to see your 6-month chart come alive.',
  legendIncome: 'Income',
  legendExpenses: 'Expenses',
  legendNet: 'Monthly net',
  legendCumulative: 'Cumulative net',

  highlightsTitle: 'Monthly Highlights',
  topSpendLabel: 'Top spending category',
  topSpendDetail: (cat, pct) => `${cat} makes up ${Math.round(pct)}% of your spending.`,
  biggestEntryLabel: 'Largest expense',
  biggestEntryDetail: (title, date) => `${title} on ${date}`,
  budgetAlertLabel: 'Budget check',
  budgetAllGood: 'Every tracked budget is comfortably under 80%.',
  budgetNearWarn: (count) =>
    `${count} ${count === 1 ? 'budget is' : 'budgets are'} nearing the monthly limit (80%+).`,
  budgetOverWarn: (count) =>
    `${count} ${count === 1 ? 'budget has' : 'budgets have'} exceeded the monthly limit.`,
  savingsInsightLabel: 'Savings pace',
  savingsStrong: (rate) => `Strong month — you kept ${rate}% of your income.`,
  savingsSteady: (rate) => `You saved ${rate}% this month. Aiming for 20%+ builds a cushion.`,
  savingsNegative: 'Spending exceeded income this month. Review your top categories below.',
  noMonthExpenses: 'No expenses logged in this month yet.',

  budgetsTitle: 'Monthly Budgets',
  budgetsSubtitle: (sectionLabel) =>
    `Limits apply only to your ${sectionLabel} section with warnings at 80% and 100%.`,
  overallBudgetLabel: 'Overall Monthly Budget',
  addBudgetButton: 'Set Budget',
  budgetCategoryLabel: 'Category',
  budgetLimitLabel: 'Monthly limit',
  saveBudgetButton: 'Save Budget',
  updateBudgetButton: 'Update Limit',
  noBudgetsTitle: 'No budgets set for this section yet',
  noBudgetsDesc:
    'Set an overall monthly limit or category caps to see progress bars and early warnings.',
  statusSafe: 'On track',
  statusNear: 'Near limit',
  statusOver: 'Over limit',
  remainingLabel: (amount) => `${amount} left`,
  overByLabel: (amount) => `${amount} over`,
  ofLimitLabel: (limit) => `of ${limit}`,

  goalsTitle: 'Savings Goals',
  goalsSubtitle: (sectionLabel) =>
    `Separate savings targets tracked inside your ${sectionLabel} section.`,
  addGoalButton: 'New Goal',
  goalNameLabel: 'Goal name',
  goalNamePlaceholder: 'e.g. New Laptop, Emergency Fund, Trip',
  goalTargetLabel: 'Target amount',
  goalSavedLabel: 'Already saved',
  goalDateLabel: 'Target date (optional)',
  saveGoalButton: 'Create Goal',
  contributeButton: 'Add savings',
  contributePlaceholder: 'Amount',
  addContributionConfirm: 'Add',
  goalCompleted: 'Goal reached',
  goalRemaining: (amount) => `${amount} to go`,
  goalTargetBy: (date) => `By ${date}`,
  noGoalsTitle: 'No savings goals yet',
  noGoalsDesc: 'Create a goal to watch your savings build over time.',

  overviewCardTitle: 'Monthly Insights & Targets',
  overviewCardSubtitle: (month, sectionLabel) => `${month} · ${sectionLabel} section`,
  openInsightsButton: 'Open Insights',
  budgetsWatching: 'Budget progress',
  topGoalLabel: 'Active goal',
  noBudgetsCompact: 'No monthly budgets set yet.',
  noGoalsCompact: 'No savings goals added yet.',

  editEntryTitle: 'Edit Transaction',
  editActionLabel: (title) => `Edit ${title}`,
  saveChangesButton: 'Save Changes',
  cancelButton: 'Cancel',
  deleteButton: 'Remove',
  dateLabel: 'Date',
  errTitle: 'Please enter a transaction name.',
  errAmount: 'Please enter a valid amount greater than zero.',
  errGoalTitle: 'Please enter a goal name.',
  errGoalTarget: 'Please enter a target amount greater than zero.',
  errBudgetLimit: 'Please enter a monthly limit greater than zero.',
};

const hi: InsightsCopy = {
  ...en,
  navInsights: 'अंतर्दृष्टि',
  navInsightsMobile: 'बजट',
  pageTitle: 'अंतर्दृष्टि, बजट और लक्ष्य',
  pageSubtitle: (sectionLabel) => `${sectionLabel} अनुभाग के मासिक रुझान, बजट और बचत लक्ष्य।`,
  monthLabel: 'महीना चुनें',
  allMonths: 'सभी महीने',
  sectionScopeStudent: 'छात्र',
  sectionScopeSalaried: 'वेतनभोगी',
  monthIncome: 'इस महीने की आय',
  monthExpenses: 'इस महीने का खर्च',
  monthSavingsRate: 'बचत दर',
  incomeVsExpenseTitle: 'आय बनाम खर्च',
  netTrendTitle: 'संचयी शुद्ध नकदी प्रवाह',
  highlightsTitle: 'मासिक झलक',
  budgetsTitle: 'मासिक बजट',
  overallBudgetLabel: 'कुल मासिक बजट',
  addBudgetButton: 'बजट सेट करें',
  saveBudgetButton: 'बजट सहेजें',
  statusSafe: 'सही गति',
  statusNear: 'सीमा के करीब',
  statusOver: 'सीमा से अधिक',
  goalsTitle: 'बचत लक्ष्य',
  addGoalButton: 'नया लक्ष्य',
  saveGoalButton: 'लक्ष्य बनाएं',
  contributeButton: 'बचत जोड़ें',
  goalCompleted: 'लक्ष्य पूरा',
  overviewCardTitle: 'मासिक अंतर्दृष्टि और लक्ष्य',
  openInsightsButton: 'अंतर्दृष्टि खोलें',
  editEntryTitle: 'लेनदेन संपादित करें',
  saveChangesButton: 'बदलाव सहेजें',
  cancelButton: 'रद्द करें',
};

const es: InsightsCopy = {
  ...en,
  navInsights: 'Análisis',
  navInsightsMobile: 'Análisis',
  pageTitle: 'Análisis, Presupuestos y Metas',
  pageSubtitle: (sectionLabel) =>
    `Tendencias mensuales, presupuestos y metas de ahorro para ${sectionLabel}.`,
  monthLabel: 'Mes',
  allMonths: 'Todos los meses',
  sectionScopeStudent: 'Estudiante',
  sectionScopeSalaried: 'Asalariado',
  monthIncome: 'Ingresos del mes',
  monthExpenses: 'Gastos del mes',
  monthSavingsRate: 'Tasa de ahorro',
  incomeVsExpenseTitle: 'Ingresos vs. Gastos',
  netTrendTitle: 'Flujo neto acumulado',
  highlightsTitle: 'Resumen mensual',
  budgetsTitle: 'Presupuestos mensuales',
  overallBudgetLabel: 'Presupuesto mensual total',
  addBudgetButton: 'Fijar presupuesto',
  saveBudgetButton: 'Guardar presupuesto',
  statusSafe: 'En orden',
  statusNear: 'Cerca del límite',
  statusOver: 'Excedido',
  goalsTitle: 'Metas de ahorro',
  addGoalButton: 'Nueva meta',
  saveGoalButton: 'Crear meta',
  contributeButton: 'Sumar ahorro',
  goalCompleted: 'Meta alcanzada',
  overviewCardTitle: 'Análisis y metas del mes',
  openInsightsButton: 'Ver análisis',
  editEntryTitle: 'Editar transacción',
  saveChangesButton: 'Guardar cambios',
  cancelButton: 'Cancelar',
};

export const INSIGHTS_COPY: Record<LanguageCode, InsightsCopy> = {
  en,
  hi,
  ta: en,
  ml: en,
  te: en,
  es,
  fr: en,
  ar: en,
};
