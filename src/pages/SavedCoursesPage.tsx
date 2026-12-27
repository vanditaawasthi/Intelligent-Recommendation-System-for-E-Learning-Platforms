import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  Trash2,
} from 'lucide-react';
import {
  RecommendedCourse,
  SavedCourseEntry,
  SavedCourseStatus,
  StudentProfile,
} from '../types/learning';
import { Badge } from '../components/common/Badge';
import { ConnectionErrorState } from '../components/common/ConnectionErrorState';
import { CourseCard } from '../components/common/CourseCard';
import { EmptyState } from '../components/common/EmptyState';
import { SampleDataNotice } from '../components/common/SampleDataNotice';

interface SavedCoursesPageProps {
  profile: StudentProfile;
  recommendations: RecommendedCourse[];
  savedEntries: SavedCourseEntry[];
  onToggleSave: (courseId: string) => void;
  onChangeStatus: (courseId: string, status: SavedCourseStatus) => void;
  onClearAll: () => void;
  onInspectExplanation: (course: RecommendedCourse) => void;
  onBrowseDashboard: () => void;
  isLoading: boolean;
  apiError: string | null;
  apiBaseUrl: string;
  onRetry: () => void;
  datasetLabel?: string;
  algorithm?: string;
}

const STATUS_TABS: ('All' | SavedCourseStatus)[] = [
  'All',
  'Want to Start',
  'In Progress',
  'Completed',
];

export const SavedCoursesPage: React.FC<SavedCoursesPageProps> = ({
  profile,
  recommendations,
  savedEntries,
  onToggleSave,
  onChangeStatus,
  onClearAll,
  onInspectExplanation,
  onBrowseDashboard,
  isLoading,
  apiError,
  apiBaseUrl,
  onRetry,
  datasetLabel,
  algorithm,
}) => {
  const [activeTab, setActiveTab] = useState<'All' | SavedCourseStatus>('All');

  const savedCourses = useMemo(() => {
    const courseMap = new Map(recommendations.map((c) => [c.id, c]));
    return savedEntries
      .map((entry) => {
        // Prefer fresh live backend result; fall back to locally saved snapshot if offline.
        const course = courseMap.get(entry.courseId) ?? entry.courseSnapshot;
        if (!course) return null;
        return { course, entry };
      })
      .filter(
        (item): item is { course: RecommendedCourse; entry: SavedCourseEntry } =>
          item !== null
      );
  }, [recommendations, savedEntries]);

  const filtered = useMemo(() => {
    if (activeTab === 'All') return savedCourses;
    return savedCourses.filter((item) => item.entry.status === activeTab);
  }, [savedCourses, activeTab]);

  const totalHours = savedCourses.reduce((sum, i) => sum + i.course.durationHours, 0);
  const remainingHours = savedCourses
    .filter((i) => i.entry.status !== 'Completed')
    .reduce((sum, i) => sum + i.course.durationHours, 0);
  const inProgressCount = savedCourses.filter(
    (i) => i.entry.status === 'In Progress'
  ).length;
  const completedCount = savedCourses.filter(
    (i) => i.entry.status === 'Completed'
  ).length;

  const estimatedDaysRemaining =
    remainingHours > 0
      ? Math.ceil((remainingHours * 60) / Math.max(profile.dailyStudyMinutes, 15))
      : 0;

  const apiStatus = apiError ? 'offline' : isLoading ? 'loading' : 'connected';

  return (
    <div className="space-y-6 pb-8">
      {/* Header & stats */}
      <section className="surface-panel rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="violet">
              <Bookmark className="h-3 w-3 fill-violet-300" />
              Personal Library
            </Badge>
            <h1 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Saved Courses
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Saved bookmarks persist locally in your browser and automatically sync
              with fresh FastAPI match scores when the backend is online.
            </p>
          </div>
          {savedEntries.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-navy-950 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-400/50 hover:text-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Library
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800/80 bg-navy-950/65 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Saved Courses</span>
              <Bookmark className="h-4 w-4 text-violet-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-white">
              {savedCourses.length}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-navy-950/65 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Catalog Hours</span>
              <Clock className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-white">
              {totalHours}h
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-navy-950/65 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>In Progress / Done</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-white">
              {inProgressCount} / {completedCount}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-navy-950/65 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Est. Days Remaining</span>
              <CalendarClock className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-white">
              {estimatedDaysRemaining}d
            </div>
          </div>
        </div>
      </section>

      <SampleDataNotice
        apiStatus={apiStatus}
        datasetLabel={datasetLabel}
        algorithm={algorithm}
      />

      {/* Tabs */}
      {savedCourses.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab;
            const count =
              tab === 'All'
                ? savedCourses.length
                : savedCourses.filter((i) => i.entry.status === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-violet-400/50 bg-violet-500/20 text-white'
                    : 'border-slate-800 bg-navy-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span>{tab}</span>
                <span className="rounded-full bg-navy-950/70 px-1.5 py-0.5 font-mono text-[10px] text-violet-200">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Grid, loading, offline error (when no snapshots available), or empty */}
      {savedEntries.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="Your saved library is empty"
          description="Bookmark courses from the Recommendation Dashboard or Learning Roadmap to build your personalized study queue."
          actionLabel="Explore Recommendations"
          onAction={onBrowseDashboard}
        />
      ) : savedCourses.length === 0 && isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="surface-panel h-72 rounded-2xl p-5 animate-pulse"
            />
          ))}
        </div>
      ) : savedCourses.length === 0 && apiError ? (
        <ConnectionErrorState
          message={apiError}
          apiBaseUrl={apiBaseUrl}
          onRetry={onRetry}
          isRetrying={isLoading}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={`No courses marked "${activeTab}"`}
          description="Switch status tabs or update a saved course's progress selector to move it into this view."
          actionLabel="Show All Saved Courses"
          onAction={() => setActiveTab('All')}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(({ course, entry }, idx) => (
            <CourseCard
              key={course.id}
              course={course}
              isSaved
              onToggleSave={onToggleSave}
              onInspectExplanation={onInspectExplanation}
              savedStatus={entry.status}
              onChangeStatus={onChangeStatus}
              index={idx}
            />
          ))}
        </div>
      )}
    </div>
  );
};
