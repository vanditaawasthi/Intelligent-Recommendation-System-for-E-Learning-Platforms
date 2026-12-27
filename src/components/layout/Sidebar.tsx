import React from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Compass,
  Home,
  Map,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CAREER_GOALS } from '../../data/sampleData';
import { AppPage, StudentProfile } from '../../types/learning';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  savedCount: number;
  profile: StudentProfile;
}

const NAV_ITEMS: {
  id: AppPage;
  label: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'landing', label: 'Overview', description: 'Hero & intro', icon: Home },
  {
    id: 'onboarding',
    label: 'Onboarding',
    description: 'Goals & skills',
    icon: SlidersHorizontal,
  },
  {
    id: 'dashboard',
    label: 'Recommendations',
    description: 'AI course feed',
    icon: Compass,
  },
  { id: 'roadmap', label: 'Learning Roadmap', description: 'Phased path', icon: Map },
  { id: 'saved', label: 'Saved Courses', description: 'Your library', icon: Bookmark },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  savedCount,
  profile,
}) => {
  const goalTitle =
    CAREER_GOALS.find((g) => g.id === profile.careerGoal)?.title ?? 'Learner';

  const handleSelect = (page: AppPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const renderContent = (mobile = false) => {
    const compact = !mobile && isCollapsed;
    return (
      <div className="flex h-full flex-col bg-navy-900/95 backdrop-blur-xl">
        {/* Top brand bar */}
        <div
          className={`flex h-16 items-center border-b border-slate-800/80 ${
            compact ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <BrandLogo compact={compact} onClick={() => handleSelect('landing')} />
          {mobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Primary">
          {!compact && (
            <div className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Workspace
            </div>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={compact ? item.label : undefined}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  compact ? 'justify-center px-0' : ''
                } ${
                  active
                    ? 'bg-gradient-to-r from-violet-600/25 via-violet-500/15 to-transparent text-white ring-1 ring-violet-500/35'
                    : 'text-slate-400 hover:bg-navy-800/70 hover:text-slate-100'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-full bg-violet-400 shadow-glow-sm" />
                )}
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    active ? 'text-violet-300' : 'text-slate-400 group-hover:text-violet-300'
                  }`}
                />
                {!compact && (
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-semibold">
                        {item.label}
                      </span>
                      {item.id === 'saved' && savedCount > 0 && (
                        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-violet-500/25 px-1.5 font-mono text-[10px] font-semibold text-violet-200">
                          {savedCount}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom profile summary & collapse toggle */}
        <div className="border-t border-slate-800/80 p-3">
          {!compact && (
            <button
              type="button"
              onClick={() => handleSelect('onboarding')}
              className="mb-3 w-full rounded-xl border border-violet-500/20 bg-navy-850/90 p-3 text-left transition hover:border-violet-400/40"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 font-display text-xs font-bold text-white">
                  {profile.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase() || 'LL'}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">
                    {profile.name}
                  </div>
                  <div className="truncate text-[11px] text-violet-300/90">
                    {goalTitle}
                  </div>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2 font-mono text-[10px] text-slate-400">
                <span>{profile.difficultyLevel}</span>
                <span>{profile.dailyStudyMinutes}m / day</span>
              </div>
            </button>
          )}

          {!mobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-navy-850/50 py-2 text-xs font-medium text-slate-400 transition hover:border-violet-500/35 hover:text-slate-200"
              aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {compact ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" />
                  <span>Collapse sidebar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-slate-800/80 transition-[width] duration-200 md:block ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-navy-950/75 backdrop-blur-sm animate-fade-in"
            onClick={onCloseMobile}
          />
          <aside className="relative h-full w-72 max-w-[82vw] border-r border-slate-800/80 shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
