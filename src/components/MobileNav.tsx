import { BarChart3, BookOpen, LayoutDashboard, List, PlusCircle } from 'lucide-react';
import type { AppView } from '../types';
import type { Translations } from '../lib/i18n';

interface MobileNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  t: Translations;
  insightsNavLabel: string;
  guideNavLabel: string;
}

export function MobileNav({
  activeView,
  onNavigate,
  t,
  insightsNavLabel,
  guideNavLabel,
}: MobileNavProps) {
  const mobileItems: { id: AppView; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: t.navOverview, icon: LayoutDashboard },
    { id: 'insights', label: insightsNavLabel, icon: BarChart3 },
    { id: 'transactions', label: t.navHistoryMobile, icon: List },
    { id: 'add', label: t.navAddMobile, icon: PlusCircle },
    { id: 'guide', label: guideNavLabel, icon: BookOpen },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-cream-300 bg-cream-50/95 backdrop-blur-md pb-safe md:hidden"
    >
      <div className="grid grid-cols-5">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-navy-900' : 'text-ink-muted hover:text-navy-900'
              }`}
            >
              <Icon
                className={`h-5 w-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
