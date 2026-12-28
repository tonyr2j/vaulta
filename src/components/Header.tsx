import type { AppView } from '../types';
import type { Translations } from '../lib/i18n';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  t: Translations;
  insightsNavLabel: string;
  guideNavLabel: string;
}

export function Header({
  activeView,
  onNavigate,
  onLogout,
  t,
  insightsNavLabel,
  guideNavLabel,
}: HeaderProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'overview', label: t.navOverview },
    { id: 'insights', label: insightsNavLabel },
    { id: 'transactions', label: t.navTransactions },
    { id: 'add', label: t.navAddEntry },
    { id: 'guide', label: guideNavLabel },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-navy-800 bg-navy-900 text-cream-50 pt-safe">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-16 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="font-display text-xl font-bold tracking-tight text-cream-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream-50 rounded-sm"
        >
          Vaulta<span className="text-brass-500">.</span>
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream-50 rounded-sm ${
                  isActive ? 'text-cream-50' : 'text-cream-300 hover:text-cream-50'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-brass-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[40px] rounded-lg border border-cream-50/25 px-4 py-1.5 text-sm font-medium text-cream-50 hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream-50"
          >
            {t.logout}
          </button>
        </div>
      </div>
    </header>
  );
}
