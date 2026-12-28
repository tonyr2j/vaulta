export interface CountryConfig {
  code: string;
  name: string;
  currencyCode: string;
  currencySymbol: string;
  locale: string;
  fractionDigits: number;
}

export const DEFAULT_COUNTRY_CODE = 'IN';

export const COUNTRIES: readonly CountryConfig[] = [
  { code: 'IN', name: 'India', currencyCode: 'INR', currencySymbol: '₹', locale: 'en-IN', fractionDigits: 2 },
  { code: 'US', name: 'United States', currencyCode: 'USD', currencySymbol: '$', locale: 'en-US', fractionDigits: 2 },
  { code: 'GB', name: 'United Kingdom', currencyCode: 'GBP', currencySymbol: '£', locale: 'en-GB', fractionDigits: 2 },
  { code: 'AE', name: 'United Arab Emirates', currencyCode: 'AED', currencySymbol: 'د.إ', locale: 'en-AE', fractionDigits: 2 },
  { code: 'SA', name: 'Saudi Arabia', currencyCode: 'SAR', currencySymbol: 'SAR', locale: 'en-SA', fractionDigits: 2 },
  { code: 'QA', name: 'Qatar', currencyCode: 'QAR', currencySymbol: 'QAR', locale: 'en-QA', fractionDigits: 2 },
  { code: 'KW', name: 'Kuwait', currencyCode: 'KWD', currencySymbol: 'KWD', locale: 'en-KW', fractionDigits: 3 },
  { code: 'OM', name: 'Oman', currencyCode: 'OMR', currencySymbol: 'OMR', locale: 'en-OM', fractionDigits: 3 },
  { code: 'BH', name: 'Bahrain', currencyCode: 'BHD', currencySymbol: 'BHD', locale: 'en-BH', fractionDigits: 3 },
  { code: 'SG', name: 'Singapore', currencyCode: 'SGD', currencySymbol: 'S$', locale: 'en-SG', fractionDigits: 2 },
  { code: 'MY', name: 'Malaysia', currencyCode: 'MYR', currencySymbol: 'RM', locale: 'en-MY', fractionDigits: 2 },
  { code: 'AU', name: 'Australia', currencyCode: 'AUD', currencySymbol: 'A$', locale: 'en-AU', fractionDigits: 2 },
  { code: 'NZ', name: 'New Zealand', currencyCode: 'NZD', currencySymbol: 'NZ$', locale: 'en-NZ', fractionDigits: 2 },
  { code: 'CA', name: 'Canada', currencyCode: 'CAD', currencySymbol: 'C$', locale: 'en-CA', fractionDigits: 2 },
  { code: 'DE', name: 'Germany', currencyCode: 'EUR', currencySymbol: '€', locale: 'de-DE', fractionDigits: 2 },
  { code: 'FR', name: 'France', currencyCode: 'EUR', currencySymbol: '€', locale: 'fr-FR', fractionDigits: 2 },
  { code: 'ES', name: 'Spain', currencyCode: 'EUR', currencySymbol: '€', locale: 'es-ES', fractionDigits: 2 },
  { code: 'IT', name: 'Italy', currencyCode: 'EUR', currencySymbol: '€', locale: 'it-IT', fractionDigits: 2 },
  { code: 'NL', name: 'Netherlands', currencyCode: 'EUR', currencySymbol: '€', locale: 'nl-NL', fractionDigits: 2 },
  { code: 'CH', name: 'Switzerland', currencyCode: 'CHF', currencySymbol: 'CHF', locale: 'de-CH', fractionDigits: 2 },
  { code: 'JP', name: 'Japan', currencyCode: 'JPY', currencySymbol: '¥', locale: 'ja-JP', fractionDigits: 0 },
  { code: 'KR', name: 'South Korea', currencyCode: 'KRW', currencySymbol: '₩', locale: 'ko-KR', fractionDigits: 0 },
  { code: 'ID', name: 'Indonesia', currencyCode: 'IDR', currencySymbol: 'Rp', locale: 'id-ID', fractionDigits: 0 },
  { code: 'PH', name: 'Philippines', currencyCode: 'PHP', currencySymbol: '₱', locale: 'en-PH', fractionDigits: 2 },
  { code: 'TH', name: 'Thailand', currencyCode: 'THB', currencySymbol: '฿', locale: 'th-TH', fractionDigits: 2 },
  { code: 'BD', name: 'Bangladesh', currencyCode: 'BDT', currencySymbol: '৳', locale: 'en-BD', fractionDigits: 2 },
  { code: 'PK', name: 'Pakistan', currencyCode: 'PKR', currencySymbol: 'Rs', locale: 'en-PK', fractionDigits: 2 },
  { code: 'LK', name: 'Sri Lanka', currencyCode: 'LKR', currencySymbol: 'Rs', locale: 'en-LK', fractionDigits: 2 },
  { code: 'NP', name: 'Nepal', currencyCode: 'NPR', currencySymbol: 'रू', locale: 'en-NP', fractionDigits: 2 },
  { code: 'ZA', name: 'South Africa', currencyCode: 'ZAR', currencySymbol: 'R', locale: 'en-ZA', fractionDigits: 2 },
  { code: 'NG', name: 'Nigeria', currencyCode: 'NGN', currencySymbol: '₦', locale: 'en-NG', fractionDigits: 2 },
  { code: 'BR', name: 'Brazil', currencyCode: 'BRL', currencySymbol: 'R$', locale: 'pt-BR', fractionDigits: 2 },
  { code: 'MX', name: 'Mexico', currencyCode: 'MXN', currencySymbol: 'MX$', locale: 'es-MX', fractionDigits: 2 },
] as const;

const COUNTRY_BY_CODE = new Map<string, CountryConfig>(
  COUNTRIES.map((country) => [country.code, country]),
);

export function getCountryConfig(code?: string | null): CountryConfig {
  if (code && COUNTRY_BY_CODE.has(code)) {
    return COUNTRY_BY_CODE.get(code)!;
  }
  return COUNTRY_BY_CODE.get(DEFAULT_COUNTRY_CODE)!;
}
