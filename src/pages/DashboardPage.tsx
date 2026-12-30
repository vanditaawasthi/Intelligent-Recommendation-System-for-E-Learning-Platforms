import React, { useMemo, useState } from 'react';
import {
  Clock,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { CAREER_GOALS } from '../data/sampleData';
import {
  Course,
  DifficultyLevel,
  RecommendationFilters,
  RecommendedCourse,
  StudentProfile,
} from '../types/learning';
import { Badge } from '../components/common/Badge';
import { ConnectionErrorState } from '../components/common/ConnectionErrorState';
import { CourseCard } from '../components/common/CourseCard';
import { EmptyState } from '../components/common/EmptyState';
import { SampleDataNotice } from '../components/common/SampleDataNotice';

interface DashboardPageProps {
  profile: StudentProfile;
  recommendations: RecommendedCourse[];
  savedCourseIds: string[];
  onToggleSave: (courseId: string) => void;
  onInspectExplanation: (course: RecommendedCourse) => void;
  onEditProfile: () => void;
  isLoading: boolean;
  apiError: string | null;
  apiBaseUrl: string;
  onRetry: () => void;
  datasetLabel?: string;
  algorithm?: string;
}

const DEFAULT_FILTERS: RecommendationFilters = {
  query: '',
  difficulty: 'All',
  category: 'All',
  price: 'All',
  minMatch: 0,
  sortBy: 'match',
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  profile,
  recommendations,
  savedCourseIds,
  onToggleSave,
  onInspectExplanation,
  onEditProfile,
  isLoading,
  apiError,
  apiBaseUrl,
  onRetry,
  datasetLabel,
  algorithm,
}) => {
  const [filters, setFilters] = useState<RecommendationFilters>(DEFAULT_FILTERS);

  const goalObj = useMemo(
    () => CAREER_GOALS.find((g) => g.id === profile.careerGoal) ?? CAREER_GOALS[0],
    [profile.careerGoal]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(recommendations.map((c) => c.category)))],
    [recommendations]
  );

  const filteredCourses = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = recommendations.filter((course) => {
      if (filters.difficulty !== 'All' && course.difficulty !== filters.difficulty) {
        return false;
      }
      if (filters.category !== 'All' && course.category !== filters.category) {
        return false;
      }
      if (filters.price !== 'All' && course.priceLabel !== filters.price) {
        return false;
      }
      if (course.matchScore < filters.minMatch) {
        return false;
      }
      if (q) {
        const haystack = [
          course.title,
          course.provider,
          course.category,
          course.summary,
          ...course.skills,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (filters.sortBy) {
      case 'rating':
        sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || b.matchScore - a.matchScore);;
        break;
      case 'duration_asc':
        sorted.sort((a, b) => a.durationHours - b.durationHours);
        break;
      case 'duration_desc':
        sorted.sort((a, b) => b.durationHours - a.durationHours);
        break;
      case 'match':
      default:
        sorted.sort((a, b) => b.matchScore - a.matchScore || (b.rating ?? -1) - (a.rating ?? -1));
        break;
    }
    return sorted;
  }, [recommendations, filters]);

  const topScore = recommendations[0]?.matchScore ?? null;
  const highFitCount = recommendations.filter((c) => c.matchScore >= 80).length;
  const coveredCoreSkills = goalObj.coreSkills.filter((s) =>
    profile.skills.includes(s)
  ).length;
  const coreCoveragePct = Math.round(
    (coveredCoreSkills / Math.max(goalObj.coreSkills.length, 1)) * 100
  );

  const hasActiveFilters =
    filters.query !== '' ||
    filters.difficulty !== 'All' ||
    filters.category !== 'All' ||
    filters.price !== 'All' ||
    filters.minMatch > 0 ||
    filters.sortBy !== 'match';

  const apiStatus = apiError ? 'offline' : isLoading ? 'loading' : 'connected';

  return (
    <div className="space-y-6 pb-8">
      {/* Header banner */}
      <section className="surface-panel relative overflow-hidden rounded-3xl p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-600/20 blur-[80px]" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="violet">
                <Sparkles className="h-3 w-3" />
                Live FastAPI Feed
              </Badge>
              <Badge tone="slate">{profile.difficultyLevel}</Badge>
              <Badge tone="slate">{profile.dailyStudyMinutes} min / day</Badge>
            </div>
            <h1 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Top picks for {goalObj.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
              Ranked via TF-IDF &amp; cosine similarity for{' '}
              <strong className="text-slate-200">{profile.name}</strong> based on{' '}
              {profile.skills.length} listed skill
              {profile.skills.length === 1 ? '' : 's'}, difficulty level, and study pace.
              Open any card&apos;s explanation panel to inspect the backend factors.
            </p>
          </div>
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-500/35 bg-violet-500/15 px-4 py-2.5 text-xs font-semibold text-violet-100 transition hover:bg-violet-500/25"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Update Goals &amp; Skills
          </button>
        </div>

        {/* KPI cards */}
        <div className="relative mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800/80 bg-navy-950/65 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Top Match Score</span>
              <TrendingUp className="h-4 w-4 text-violet-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-white">
              {topScore !== null ? `${topScore}%` : '—'}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-navy-950/65 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>High-Fit Courses (80%+)</span>
              <Sparkles className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-white">
              {apiError || isLoading ? '—' : highFitCount}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-navy-950/65 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Core Skill Readiness</span>
              <Target className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-white">
                {coreCoveragePct}%
              </span>
              <span className="text-[11px] text-slate-400">
                {coveredCoreSkills}/{goalObj.coreSkills.length} skills
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-navy-950/65 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Weekly Study Budget</span>
              <Clock className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-white">
              {((profile.dailyStudyMinutes * 7) / 60).toFixed(1)}h
            </div>
          </div>
        </div>
      </section>

      <SampleDataNotice
        apiStatus={apiStatus}
        datasetLabel={datasetLabel}
        algorithm={algorithm}
      />

      {/* Filter toolbar (only shown when we have recommendations or actively loading) */}
      {!apiError && (
        <section className="surface-panel rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Filter className="h-3.5 w-3.5 text-violet-400" />
              Filter &amp; Sort Catalog
              <span className="rounded-full bg-navy-800 px-2 py-0.5 font-mono text-[10px] text-violet-200">
                {filteredCourses.length} of {recommendations.length}
              </span>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-violet-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filters
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.query}
                onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                placeholder="Search courses, skills, or providers..."
                className="w-full rounded-xl border border-slate-700/80 bg-navy-950 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by difficulty"
              value={filters.difficulty}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  difficulty: e.target.value as DifficultyLevel | 'All',
                }))
              }
              className="rounded-xl border border-slate-700/80 bg-navy-950 px-3 py-2.5 text-xs text-slate-100 focus:border-violet-400 focus:outline-none"
            >
              <option value="All">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select
              aria-label="Filter by category"
              value={filters.category}
              onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
              className="rounded-xl border border-slate-700/80 bg-navy-950 px-3 py-2.5 text-xs text-slate-100 focus:border-violet-400 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort courses"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  sortBy: e.target.value as RecommendationFilters['sortBy'],
                }))
              }
              className="rounded-xl border border-slate-700/80 bg-navy-950 px-3 py-2.5 text-xs text-slate-100 focus:border-violet-400 focus:outline-none"
            >
              <option value="match">Sort: Highest Match</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="duration_asc">Sort: Shortest First</option>
              <option value="duration_desc">Sort: Longest First</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Free', 'Free Audit', 'Paid'] as const).map((priceOpt) => {
                const active = filters.price === priceOpt;
                return (
                  <button
                    key={priceOpt}
                    type="button"
                    onClick={() =>
                      setFilters((f) => ({
                        ...f,
                        price: priceOpt as Course['priceLabel'] | 'All',
                      }))
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                      active
                        ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                        : 'border-slate-800 bg-navy-950/60 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    {priceOpt === 'All' ? 'Any Price' : priceOpt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300">
              <label htmlFor="min-match-slider" className="whitespace-nowrap">
                Min Match:{' '}
                <strong className="font-mono text-violet-300">
                  {filters.minMatch}%
                </strong>
              </label>
              <input
                id="min-match-slider"
                type="range"
                min={0}
                max={90}
                step={5}
                value={filters.minMatch}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, minMatch: Number(e.target.value) }))
                }
                className="w-32 accent-violet-500 sm:w-40"
              />
            </div>
          </div>
        </section>
      )}

      {/* Results area: Loading / Error / Empty / Grid */}
      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="surface-panel flex h-72 flex-col justify-between rounded-2xl p-5 animate-pulse"
            >
              <div className="space-y-3">
                <div className="h-4 w-24 rounded-full bg-navy-800" />
                <div className="h-5 w-4/5 rounded-lg bg-navy-800" />
                <div className="h-3 w-full rounded bg-navy-800/80" />
                <div className="h-3 w-2/3 rounded bg-navy-800/80" />
              </div>
              <div className="h-14 rounded-xl bg-navy-800/60" />
              <div className="h-9 rounded-xl bg-navy-800/80" />
            </div>
          ))}
        </div>
      ) : apiError ? (
        <ConnectionErrorState
          message={apiError}
          apiBaseUrl={apiBaseUrl}
          onRetry={onRetry}
          isRetrying={isLoading}
        />
      ) : recommendations.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No recommendations returned yet"
          description="The FastAPI backend returned an empty list for this profile. Update your onboarding preferences or retry."
          actionLabel="Update Profile"
          onAction={onEditProfile}
        />
      ) : filteredCourses.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course, idx) => (
            <CourseCard
              key={course.id}
              course={course}
              isSaved={savedCourseIds.includes(course.id)}
              onToggleSave={onToggleSave}
              onInspectExplanation={onInspectExplanation}
              index={idx}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title="No courses match your current filters"
          description="Try lowering the minimum match score or clearing one of your active filters to explore more recommended courses."
          actionLabel="Reset All Filters"
          onAction={() => setFilters(DEFAULT_FILTERS)}
        />
      )}
    </div>
  );
};
