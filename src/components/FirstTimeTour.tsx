import { type CSSProperties, useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { GuideTranslations } from '../lib/guideI18n';

interface FirstTimeTourProps {
  copy: GuideTranslations;
  onComplete: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PADDING = 8;

export function FirstTimeTour({ copy, onComplete }: FirstTimeTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  const steps = copy.tourSteps;
  const currentStep = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  const measureTarget = useCallback(() => {
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    if (currentStep.target === 'welcome') {
      setRect(null);
      return;
    }

    const element = document.querySelector<HTMLElement>(
      `[data-tour="${currentStep.target}"]`,
    );
    if (!element) {
      setRect(null);
      return;
    }

    const box = element.getBoundingClientRect();
    setRect({
      top: Math.max(8, box.top - PADDING),
      left: Math.max(8, box.left - PADDING),
      width: Math.min(window.innerWidth - 16, box.width + PADDING * 2),
      height: Math.min(window.innerHeight - 16, box.height + PADDING * 2),
    });
  }, [currentStep.target]);

  useEffect(() => {
    if (currentStep.target === 'welcome') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      measureTarget();
      return;
    }

    const element = document.querySelector<HTMLElement>(
      `[data-tour="${currentStep.target}"]`,
    );
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const timer = window.setTimeout(measureTarget, 260);
    measureTarget();

    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [currentStep.target, measureTarget]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onComplete();
      } else if (e.key === 'ArrowRight') {
        if (isLast) onComplete();
        else setStepIndex((prev) => prev + 1);
      } else if (e.key === 'ArrowLeft' && !isFirst) {
        setStepIndex((prev) => prev - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFirst, isLast, onComplete]);

  // Compute safe desktop card placement relative to spotlighted target
  const isMobile = viewport.width < 640;
  let cardStyle: CSSProperties | undefined;

  if (!isMobile && rect) {
    const cardWidth = Math.min(400, viewport.width - 32);
    const estimatedHeight = 250;
    const spaceBelow = viewport.height - (rect.top + rect.height);
    const spaceAbove = rect.top;

    let top: number;
    if (spaceBelow >= estimatedHeight + 20) {
      top = rect.top + rect.height + 16;
    } else if (spaceAbove >= estimatedHeight + 20) {
      top = rect.top - estimatedHeight - 16;
    } else {
      top = Math.max(16, (viewport.height - estimatedHeight) / 2);
    }

    const left = Math.max(
      16,
      Math.min(rect.left, viewport.width - cardWidth - 16),
    );

    cardStyle = {
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${cardWidth}px`,
    };
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-time-tour-title"
    >
      {/* Dimmed overlay — cutout shadow ring around target element when available */}
      {rect ? (
        <div
          aria-hidden="true"
          className="fixed rounded-xl border-2 border-brass-500 transition-all duration-300 pointer-events-none"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: '0 0 0 9999px rgba(7, 20, 41, 0.72)',
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-navy-950/75"
        />
      )}

      {/* Allow clicking the dimmed backdrop area? Keep explicit Skip/Finish buttons so users don't accidentally dismiss on step 1 */}
      <div
        className={
          isMobile || !rect
            ? 'fixed inset-x-4 bottom-5 mx-auto max-w-md sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:-translate-x-1/2 sm:-translate-y-1/2'
            : 'fixed'
        }
        style={cardStyle}
      >
        <div className="rounded-2xl bg-navy-900 text-cream-50 border border-brass-500/45 p-5 sm:p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-medium text-brass-500 tabular-nums">
                {copy.tourStepCounter(stepIndex + 1, steps.length)}
              </p>
              <h2
                id="first-time-tour-title"
                className="mt-1 font-display text-lg font-bold tracking-tight text-cream-50"
              >
                {currentStep.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onComplete}
              aria-label={copy.tourSkip}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-cream-300 hover:bg-navy-800 hover:text-cream-50 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-cream-100">
            {currentStep.body}
          </p>

          {currentStep.example && (
            <p className="mt-3 rounded-lg bg-navy-800/80 border border-cream-50/10 px-3.5 py-2.5 text-xs leading-relaxed text-cream-200">
              {currentStep.example}
            </p>
          )}

          {/* Step progress bar */}
          <div
            aria-hidden="true"
            className="mt-5 grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
          >
            {steps.map((step, index) => (
              <span
                key={step.target}
                className={`h-1 rounded-full transition-colors ${
                  index <= stepIndex ? 'bg-brass-500' : 'bg-cream-50/20'
                }`}
              />
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onComplete}
              className="min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium text-cream-300 hover:text-cream-50 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.tourSkip}
            </button>

            <div className="flex items-center gap-2 shrink-0">
              {!isFirst && (
                <button
                  type="button"
                  onClick={() => setStepIndex((prev) => prev - 1)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cream-50/25 px-3 py-1.5 text-xs font-medium text-cream-50 hover:bg-navy-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  <span>{copy.tourBack}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (isLast) onComplete();
                  else setStepIndex((prev) => prev + 1);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-cream-50 px-4 py-1.5 text-xs font-semibold text-navy-900 hover:bg-cream-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{isLast ? copy.tourFinish : copy.tourNext}</span>
                {!isLast && (
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-cream-300/80">
            {copy.tourFirstTimeNote}
          </p>
        </div>
      </div>
    </div>
  );
}
