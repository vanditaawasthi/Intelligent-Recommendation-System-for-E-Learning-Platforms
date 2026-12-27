import React from 'react';
import { Menu, Sparkles } from 'lucide-react';
import { AppPage, StudentProfile } from '../../types/learning';
import { SampleDataNotice } from '../common/SampleDataNotice';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  isMobileDrawerOpen: boolean;
  onOpenMobileDrawer: () => void;
  onCloseMobileDrawer: () => void;
  savedCount: number;
  profile: StudentProfile;
  children: React.ReactNode;
}

const PAGE_HEADERS: Record<AppPage, { title: string; subtitle: string }> = {
  landing: {
    title: 'LearnLens AI',
    subtitle: 'Intelligent E-Learning Recommendation System',
  },
  onboarding: {
    title: 'Personalize Your Learning Profile',
    subtitle: 'Tailor match scores, skill gaps, and roadmap pacing',
  },
  dashboard: {
    title: 'Recommendation Dashboard',
    subtitle: 'Ranked courses with transparent match explanations',
  },
  roadmap: {
    title: 'Learning Roadmap',
    subtitle: 'Phased sequence tuned to your career goal and daily time',
  },
  saved: {
    title: 'Saved Courses',
    subtitle: 'Bookmark, organize, and track your chosen courses',
  },
};

export const AppShell: React.FC<AppShellProps> = ({
  activePage,
  onNavigate,
  isSidebarCollapsed,
  onToggleSidebar,
  isMobileDrawerOpen,
  onOpenMobileDrawer,
  onCloseMobileDrawer,
  savedCount,
  profile,
  children,
}) => {
  const header = PAGE_HEADERS[activePage];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-navy-950 text-slate-100">
      {/* Ambient background glow accents */}
      <div className="pointer-events-none fixed inset-0 bg-grid-navy opacity-40" />
      <div className="pointer-events-none fixed -top-40 right-0 h-[420px] w-[420px] rounded-full bg-violet-600/15 blur-[120px]" />
      <div className="pointer-events-none fixed bottom-0 left-1/3 h-[340px] w-[340px] rounded-full bg-indigo-600/10 blur-[120px]" />

      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={onToggleSidebar}
        isMobileOpen={isMobileDrawerOpen}
        onCloseMobile={onCloseMobileDrawer}
        savedCount={savedCount}
        profile={profile}
      />

      <div
        className={`relative flex min-h-screen flex-col transition-[padding] duration-200 ${
          isSidebarCollapsed ? 'md:pl-20' : 'md:pl-64'
        }`}
      >
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-navy-950/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onOpenMobileDrawer}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-navy-900 text-slate-300 transition hover:border-violet-500/40 hover:text-white md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold text-white sm:text-base">
                {header.title}
              </div>
              <div className="hidden truncate text-[11px] text-slate-400 sm:block">
                {header.subtitle}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <SampleDataNotice compact className="hidden sm:inline-flex" />
            {activePage !== 'onboarding' && (
              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/35 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Tune Profile</span>
                <span className="sm:hidden">Tune</span>
              </button>
            )}
          </div>
        </header>

        {/* Page body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/70 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="font-semibold text-slate-300">LearnLens AI</strong>{' '}
              — Phase 1 UI Prototype (React · TypeScript · Tailwind CSS)
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              API layer ready for Python FastAPI
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};
