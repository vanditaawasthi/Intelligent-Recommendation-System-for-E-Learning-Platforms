import React from 'react';
import {
  Bookmark,
  Clock,
  Sparkles,
  Star,
  Award,
  ArrowUpRight,
} from 'lucide-react';
import { RecommendedCourse, SavedCourseStatus } from '../../types/learning';
import { Badge, BadgeTone } from './Badge';
import { MatchScoreRing } from './MatchScoreRing';

interface CourseCardProps {
  course: RecommendedCourse;
  isSaved: boolean;
  onToggleSave: (courseId: string) => void;
  onInspectExplanation: (course: RecommendedCourse) => void;
  savedStatus?: SavedCourseStatus;
  onChangeStatus?: (courseId: string, status: SavedCourseStatus) => void;
  index?: number;
}

const ACCENT_TOP_GRADIENT: Record<RecommendedCourse['accentColor'], string> = {
  violet: 'from-violet-500/60 via-purple-500/30 to-transparent',
  indigo: 'from-indigo-500/60 via-violet-500/30 to-transparent',
  cyan: 'from-sky-400/60 via-indigo-500/30 to-transparent',
  emerald: 'from-emerald-400/55 via-sky-500/30 to-transparent',
  fuchsia: 'from-fuchsia-500/55 via-violet-500/30 to-transparent',
  amber: 'from-amber-400/55 via-violet-500/30 to-transparent',
};

const TIER_TONE: Record<RecommendedCourse['matchTier'], BadgeTone> = {
  'Top Pick': 'violet',
  'Strong Fit': 'indigo',
  'Good Fit': 'cyan',
  'Stretch Goal': 'amber',
};

const DIFFICULTY_TONE: Record<RecommendedCourse['difficulty'], BadgeTone> = {
  Beginner: 'emerald',
  Intermediate: 'indigo',
  Advanced: 'fuchsia',
};

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  isSaved,
  onToggleSave,
  onInspectExplanation,
  savedStatus,
  onChangeStatus,
  index = 0,
}) => {
  return (
    <article
      className="surface-panel surface-panel-hover group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 animate-fade-up"
      style={{ animationDelay: `${Math.min(index * 45, 320)}ms` }}
    >
      {/* Subtle top glow accent bar */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${ACCENT_TOP_GRADIENT[course.accentColor]}`}
      />

      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={TIER_TONE[course.matchTier]} size="xs">
              {course.matchTier}
            </Badge>
            <Badge tone={DIFFICULTY_TONE[course.difficulty]} size="xs">
              {course.difficulty}
            </Badge>
          </div>
          <p className="mt-2.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {course.provider}
          </p>
          <h3 className="mt-1 font-display text-[17px] font-bold leading-snug text-white transition-colors group-hover:text-violet-200">
            {course.title}
          </h3>
        </div>
        <MatchScoreRing score={course.matchScore} />
      </div>

      {/* Summary */}
      <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-400">
        {course.summary}
      </p>

      {/* AI Explanation preview box */}
      <button
        type="button"
        onClick={() => onInspectExplanation(course)}
        className="mt-4 w-full rounded-xl border border-violet-500/20 bg-violet-500/[0.06] px-3.5 py-2.5 text-left transition hover:border-violet-400/40 hover:bg-violet-500/[0.11] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-violet-300">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Why LearnLens recommends this
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
          {course.explanation.reasons[0]} {course.explanation.reasons[1] ?? ''}
        </p>
      </button>

      {/* Skill tags */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {course.skills.slice(0, 4).map((skill) => {
          const isGap = course.explanation.skillGapsFilled.includes(skill);
          return (
            <span
              key={skill}
              className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium ${isGap
                  ? 'border-violet-400/35 bg-violet-500/15 text-violet-200'
                  : 'border-slate-700/70 bg-navy-900/70 text-slate-300'
                }`}
              title={isGap ? 'Closes a gap for your selected career goal' : 'Course skill'}
            >
              {isGap ? `+ ${skill}` : skill}
            </span>
          );
        })}
      </div>

      {/* Optional saved status selector */}
      {savedStatus && onChangeStatus && (
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-slate-700/60 bg-navy-900/70 px-3 py-2">
          <label
            htmlFor={`status-${course.id}`}
            className="text-[11px] font-medium text-slate-400"
          >
            Progress status
          </label>
          <select
            id={`status-${course.id}`}
            value={savedStatus}
            onChange={(e) =>
              onChangeStatus(course.id, e.target.value as SavedCourseStatus)
            }
            className="rounded-lg border border-slate-700 bg-navy-850 px-2 py-1 text-xs font-medium text-slate-100 focus:border-violet-400 focus:outline-none"
          >
            <option value="Want to Start">Want to Start</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      )}

      {/* Footer metadata & actions */}
      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-800/80 pt-3.5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <strong className="font-semibold text-slate-200">{course.rating?.toFixed(1) ?? 'Not rated'}</strong>
            <span className="text-slate-500">{course.learnersCount ? `(${course.learnersCount})` : ''}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {course.durationHours}h
          </span>
          {course.certificateIncluded && (
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Award className="h-3.5 w-3.5 text-violet-300" />
              Cert
            </span>
          )}
          <span className="ml-auto font-mono text-[11px] font-medium text-slate-300">
            {course.priceLabel}
          </span>
        </div>
        {course.courseUrl && (
          <a
            href={course.courseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            Visit Official Course
            <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onInspectExplanation(course)}
            className="flex-1 rounded-xl bg-violet-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-glow-sm transition hover:bg-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            View Match Breakdown
          </button>
          <button
            type="button"
            onClick={() => onToggleSave(course.id)}
            aria-label={isSaved ? 'Remove from saved courses' : 'Save course'}
            aria-pressed={isSaved}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${isSaved
                ? 'border-violet-400/50 bg-violet-500/20 text-violet-200 hover:bg-violet-500/30'
                : 'border-slate-700/80 bg-navy-900/70 text-slate-300 hover:border-violet-400/40 hover:text-white'
              }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-violet-300' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
};
