import { useState } from 'react';
import { findBankMeta, type BankCatalogItem } from '../lib/banks';

interface BankLogoProps {
  bank?: BankCatalogItem | null;
  bankId?: string;
  bankName?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'h-9 w-14 rounded-lg p-1.5',
  md: 'h-11 w-16 rounded-xl p-1.5',
  lg: 'h-12 w-20 rounded-xl px-2 py-1.5',
} as const;

function fallbackMonogram(name?: string): string {
  if (!name) return 'BK';
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function BankLogo({ bank, bankId, bankName, size = 'md' }: BankLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = bank ?? findBankMeta(bankId, bankName);
  const sizeClass = SIZE_MAP[size];

  if (!meta || imgFailed) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center bg-navy-900 font-display text-xs font-bold tracking-tight text-cream-50 select-none ${sizeClass}`}
      >
        {fallbackMonogram(meta?.name ?? bankName)}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-cream-300 bg-white ${sizeClass}`}
    >
      <img
        src={meta.logoUrl}
        alt={`${meta.name} logo`}
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
