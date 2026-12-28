import { Briefcase, GraduationCap } from 'lucide-react';
import type { AccountProfileType } from '../types';
import type { SectionCopy } from '../lib/sectionCopy';

interface SectionSwitcherProps {
  value: AccountProfileType;
  onChange: (next: AccountProfileType) => void;
  copy: SectionCopy;
  studentCount: number;
  salariedCount: number;
}

export function SectionSwitcher({
  value,
  onChange,
  copy,
  studentCount,
  salariedCount,
}: SectionSwitcherProps) {
  return (
    <div
      role="tablist"
      aria-label={copy.accountTypeLabel}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      <button
        type="button"
        role="tab"
        aria-selected={value === 'student'}
        onClick={() => onChange('student')}
        className={`flex items-start gap-3.5 rounded-xl border p-4 text-start transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900 ${
          value === 'student'
            ? 'border-navy-900 bg-navy-900 text-cream-50'
            : 'border-cream-300 bg-cream-50 text-navy-900 hover:border-cream-400'
        }`}
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            value === 'student'
              ? 'bg-cream-50/12 text-brass-500'
              : 'bg-cream-200 text-navy-900'
          }`}
        >
          <GraduationCap className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="font-display text-sm font-semibold whitespace-nowrap truncate">
              {copy.studentTab}
            </span>
            <span
              className={`font-mono text-xs tabular-nums shrink-0 ${
                value === 'student' ? 'text-cream-300' : 'text-ink-muted'
              }`}
            >
              {studentCount}
            </span>
          </span>
          <span
            className={`mt-0.5 block text-xs leading-relaxed ${
              value === 'student' ? 'text-cream-200' : 'text-ink-muted'
            }`}
          >
            {copy.studentSubtitle}
          </span>
        </span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={value === 'salaried'}
        onClick={() => onChange('salaried')}
        className={`flex items-start gap-3.5 rounded-xl border p-4 text-start transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900 ${
          value === 'salaried'
            ? 'border-navy-900 bg-navy-900 text-cream-50'
            : 'border-cream-300 bg-cream-50 text-navy-900 hover:border-cream-400'
        }`}
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            value === 'salaried'
              ? 'bg-cream-50/12 text-brass-500'
              : 'bg-cream-200 text-navy-900'
          }`}
        >
          <Briefcase className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="font-display text-sm font-semibold whitespace-nowrap truncate">
              {copy.salariedTab}
            </span>
            <span
              className={`font-mono text-xs tabular-nums shrink-0 ${
                value === 'salaried' ? 'text-cream-300' : 'text-ink-muted'
              }`}
            >
              {salariedCount}
            </span>
          </span>
          <span
            className={`mt-0.5 block text-xs leading-relaxed ${
              value === 'salaried' ? 'text-cream-200' : 'text-ink-muted'
            }`}
          >
            {copy.salariedSubtitle}
          </span>
        </span>
      </button>
    </div>
  );
}
