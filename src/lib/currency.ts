import type { TransactionType } from '../types';
import { type CountryConfig, getCountryConfig } from './countries';

export function formatMoney(
  amount: number,
  country: CountryConfig = getCountryConfig(),
): string {
  const numeric = Number.isFinite(amount) ? amount : 0;
  const isNegative = numeric < 0;
  const absValue = Math.abs(numeric);

  let formattedNumber: string;
  try {
    formattedNumber = new Intl.NumberFormat(country.locale, {
      maximumFractionDigits: country.fractionDigits,
      minimumFractionDigits: 0,
    }).format(absValue);
  } catch {
    formattedNumber = absValue.toLocaleString('en-US', {
      maximumFractionDigits: country.fractionDigits,
    });
  }

  const needsSpace = country.currencySymbol.length > 1;
  return `${isNegative ? '−' : ''}${country.currencySymbol}${needsSpace ? ' ' : ''}${formattedNumber}`;
}

export function formatSignedMoney(
  amount: number,
  type: TransactionType,
  country: CountryConfig = getCountryConfig(),
): string {
  const absFormatted = formatMoney(Math.abs(amount), country);
  return `${type === 'income' ? '+' : '−'}${absFormatted}`;
}

export function formatDisplayDate(
  isoDate: string,
  locale = 'en-IN',
): string {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  try {
    return parsed.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
