import React from 'react';
import {
  Bookmark,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flag,
  Sparkles,
} from 'lucide-react';
import { CAREER_GOALS } from '../data/sampleData';
import {
  RecommendedCourse,
  RoadmapMilestone,
  StudentProfile,
} from '../types/learning';
import { Badge } from '../components/common/Badge';
import { ConnectionErrorState } from '../components/common/ConnectionErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { MatchScoreRing } from '../components/common/MatchScoreRing';
import { SampleDataNotice } from '../components/common/SampleDataNotice';

interface RoadmapPageProps {
  profile: StudentProfile;
  milestones: RoadmapMilestone[];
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

export const RoadmapPage: React.FC<RoadmapPageProps> = ({
  profile,
  milestones,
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
  const goalObj =
    CAREER_GOALS.find((g) => g.id === profile.careerGoal) ?? CAREER_GOALS[0];

  const totalHours = milestones.reduce((sum, m) => sum + m.estimatedHours, 0);
  const totalWeeks = milestones.reduce((sum, m) => sum + m.estimatedWeeks, 0);
  const apiStatus = apiError ? 'offline' : isLoading ? 'loading' : 'connected';

  return (
    <div className="space-y-6 pb-8">
      {/* Banner */}
      <section className="surface-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-violet-600/20 blur-[80px]" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <Badge tone="violet">
              <Flag className="h-3.5 w-3.5" />
              Adaptive Learning Path
            </Badge>
            <h1 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
              {goalObj.title} Roadmap
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
              Sequenced into {milestones.length || 4} structured phases from live FastAPI
              scores for your{' '}
              <strong className="text-slate-200">{profile.difficultyLevel}</strong>{' '}
              level and{' '}
              <strong className="text-slate-200">
                {profile.dailyStudyMinutes} min/day
              </strong>{' '}
              study pace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-slate-800 bg-navy-950/75 px-4 py-3 text-center">
              <div className="font-mono text-xl font-bold text-white">
                {apiError || isLoading ? '—' : `${totalWeeks}w`}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Est. Duration
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-navy-950/75 px-4 py-3 text-center">
              <div className="font-mono text-xl font-bold text-violet-300">
                {apiError || isLoading ? '—' : `${totalHours}h`}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Total Study
              </div>
            </div>
            <button
              type="button"
              onClick={onEditProfile}
              className="rounded-xl border border-violet-500/35 bg-violet-500/15 px-4 py-2.5 text-xs font-semibold text-violet-100 transition hover:bg-violet-500/25"
            >
              Adjust Pace
            </button>
          </div>
        </div>
      </section>

      <SampleDataNotice
        apiStatus={apiStatus}
        datasetLabel={datasetLabel}
        algorithm={algorithm}
      />

      {isLoading ? (
        <div className="space-y-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="surface-panel h-48 rounded-3xl p-6 animate-pulse"
            />
          ))}
        </div>
      ) : apiError ? (
        <ConnectionErrorState
          message={apiError}
          apiBaseUrl={apiBaseUrl}
          onRetry={onRetry}
          isRetrying={isLoading}
        />
      ) : milestones.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No roadmap phases generated yet"
          description="Once the recommendation engine returns courses for your profile, we sequence them automatically into phases."
          actionLabel="Retry Fetch"
          onAction={onRetry}
        />
      ) : (
        <div className="relative space-y-6">
          <div className="pointer-events-none absolute bottom-6 left-7 top-6 hidden w-px bg-gradient-to-b from-violet-500/70 via-indigo-500/40 to-emerald-500/50 md:block" />

          {milestones.map((milestone, idx) => (
            <section
              key={milestone.id}
              className="relative flex flex-col gap-4 md:flex-row md:gap-6 animate-fade-up"
              style={{ animationDelay: `${idx * 75}ms` }}
            >
              <div className="relative z-10 flex items-center gap-3 md:flex-col md:items-center md:pt-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-violet-400/40 bg-navy-900 font-mono text-sm font-bold text-violet-200 shadow-glow-sm">
                  0{idx + 1}
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-violet-300 md:hidden">
                  {milestone.phaseLabel} · ~{milestone.estimatedWeeks} weeks
                </span>
              </div>

              <div className="surface-panel flex-1 rounded-3xl p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="violet" size="xs">
                        {milestone.phaseLabel}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <CalendarClock className="h-3.5 w-3.5 text-violet-300" />~
                        {milestone.estimatedWeeks} week
                        {milestone.estimatedWeeks === 1 ? '' : 's'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {milestone.estimatedHours} hrs
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-xl font-bold text-white">
                      {milestone.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      {milestone.objective}
                    </p>
                  </div>

                  <div className="flex max-w-xs flex-wrap gap-1.5 md:justify-end">
                    {milestone.targetSkills.map((skill) => {
                      const alreadyKnown = profile.skills.includes(skill);
                      return (
                        <Badge
                          key={skill}
                          tone={alreadyKnown ? 'emerald' : 'indigo'}
                          size="xs"
                        >
                          {alreadyKnown && <CheckCircle2 className="h-3 w-3" />}
                          {skill}
                        </Badge>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 lg:grid-cols-3">
                  {milestone.courses.map((course) => {
                    const isSaved = savedCourseIds.includes(course.id);
                    return (
                      <div
                        key={course.id}
                        className="flex flex-col rounded-2xl border border-slate-800/80 bg-navy-950/70 p-4 transition hover:border-violet-400/40"
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0">
                            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              {course.difficulty} · {course.durationHours}h
                            </span>
                            <h3 className="mt-1 line-clamp-2 font-display text-sm font-bold leading-snug text-white">
                              {course.title}
                            </h3>
                          </div>
                          <MatchScoreRing score={course.matchScore} size={44} strokeWidth={3.8} />
                        </div>

                        <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                          {course.explanation.reasons[0]}
                        </p>

                        <div className="mt-auto flex items-center gap-2 pt-3.5">
                          <button
                            type="button"
                            onClick={() => onInspectExplanation(course)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-2.5 py-2 text-[11px] font-semibold text-violet-200 transition hover:bg-violet-500/20"
                          >
                            <Sparkles className="h-3 w-3" />
                            Why this fits
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSave(course.id)}
                            aria-label={isSaved ? 'Remove from saved' : 'Save course'}
                            aria-pressed={isSaved}
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition ${
                              isSaved
                                ? 'border-violet-400/50 bg-violet-500/25 text-violet-200'
                                : 'border-slate-700 bg-navy-900 text-slate-400 hover:border-violet-400/40 hover:text-white'
                            }`}
                          >
                            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-violet-300' : ''}`} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
