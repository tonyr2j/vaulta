import type { FinancialSummary, Transaction } from '../types';
import type { CountryConfig } from './countries';
import { formatMoney } from './currency';
import type { Translations } from './i18n';

export interface MoneyTipResult {
  headline: string;
  message: string;
  tone: 'healthy' | 'caution' | 'alert' | 'neutral';
  detail?: string;
}

export function getSmartMoneyTip(
  summary: FinancialSummary,
  transactions: Transaction[],
  country: CountryConfig,
  t: Translations,
): MoneyTipResult {
  const { income, expenses, balance } = summary;

  let topCategory: { name: string; total: number } | null = null;
  if (expenses > 0) {
    const totals = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type === 'expense') {
        totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
      }
    }
    for (const [name, total] of totals.entries()) {
      if (!topCategory || total > topCategory.total) {
        topCategory = { name, total };
      }
    }
  }

  const localizedTopCategory = topCategory
    ? t.categories[topCategory.name as keyof typeof t.categories] ?? topCategory.name
    : '';

  if (balance < 0) {
    return {
      headline: t.tipAlertHeadline,
      message: t.tipAlertMessage,
      tone: 'alert',
      detail: topCategory
        ? t.tipAlertTopCategory(localizedTopCategory, formatMoney(topCategory.total, country))
        : t.tipAlertDeficit(formatMoney(Math.abs(balance), country)),
    };
  }

  if (income > 0 && expenses > income * 0.7) {
    const spentPct = Math.round((expenses / income) * 100);
    return {
      headline: t.tipCautionHeadline,
      message: t.tipCautionMessage,
      tone: 'caution',
      detail: topCategory
        ? t.tipCautionDetail(
            spentPct,
            localizedTopCategory,
            formatMoney(topCategory.total, country),
          )
        : t.tipCautionSimple(spentPct),
    };
  }

  if (income > 0) {
    const savedPct = Math.round((balance / income) * 100);
    return {
      headline: t.tipHealthyHeadline,
      message: t.tipHealthyMessage,
      tone: 'healthy',
      detail: t.tipHealthyDetail(savedPct, formatMoney(balance, country)),
    };
  }

  return {
    headline: t.tipNeutralHeadline,
    message: t.tipNeutralMessage,
    tone: 'neutral',
  };
}
