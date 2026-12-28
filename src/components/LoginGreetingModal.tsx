import { ArrowRight, X } from 'lucide-react';
import {
  getTimeGreeting,
  type GreetingCopy,
  type LoginQuote,
} from '../lib/loginQuotes';

interface LoginGreetingModalProps {
  userName: string;
  quote: LoginQuote;
  copy: GreetingCopy;
  onDismiss: () => void;
}

export function LoginGreetingModal({
  userName,
  quote,
  copy,
  onDismiss,
}: LoginGreetingModalProps) {
  const greeting = getTimeGreeting(userName, copy);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-greeting-title"
      onClick={onDismiss}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-cream-50/15 bg-navy-900 p-7 text-cream-50 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onDismiss}
          aria-label={copy.closeLabel}
          className="absolute top-4 end-4 flex h-9 w-9 items-center justify-center rounded-lg text-cream-300 hover:bg-navy-800 hover:text-cream-50 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <p className="text-xs font-semibold uppercase tracking-widest text-brass-500">
          {copy.kicker}
        </p>

        <h2
          id="login-greeting-title"
          className="mt-2.5 font-display text-2xl font-bold tracking-tight text-cream-50 sm:text-3xl"
        >
          {greeting}
        </h2>

        <blockquote className="mt-6 border-t border-cream-50/15 pt-6">
          <p className="font-display text-lg font-medium leading-relaxed text-cream-100 sm:text-xl">
            “{quote.text}”
          </p>
          <footer className="mt-3 text-sm font-medium text-cream-300">
            — {quote.author}
          </footer>
        </blockquote>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            autoFocus
            onClick={onDismiss}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-cream-50 px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
          >
            <span>{copy.continueButton}</span>
            <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
