import React, { useEffect } from 'react';
import {
  Bookmark,
  CalendarClock,
  CheckCircle2,
  Clock,
  Sparkles,
  Star,
  Target,
  X,
} from 'lucide-react';
import { RecommendedCourse } from '../../types/learning';
import { Badge } from './Badge';
import { MatchScoreRing } from './MatchScoreRing';

interface ExplanationDrawerProps {
  course: RecommendedCourse | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (courseId: string) => void;
}

const SCORE_METRICS: {
  key: keyof RecommendedCourse['explanation']['scoreBreakdown'];
  label: string;
  weight: string;
  barClass: string;
}[] = [
  {
    key: 'tfidfSimilarity',
    label: 'TF-IDF Cosine Similarity',
    weight: '58%',
    barClass: 'bg-violet-500',
  },
  {
    key: 'difficultyMatch',
    label: 'Difficulty Alignment',
    weight: '22%',
    barClass: 'bg-sky-400',
  },
  {
    key: 'paceCompatibility',
    label: 'Daily Study Pace Fit',
    weight: '20%',
    barClass: 'bg-emerald-400',
  },
];

export const ExplanationDrawer: React.FC<ExplanationDrawerProps> = ({
  course,
  isSaved,
  onClose,
  onToggleSave,
}) => {
  useEffect(() => {
    if (!course) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [course, onClose]);

  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="explanation-title"
    >
      <div
        className="absolute inset-0 bg-navy-950/75 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      <aside className="relative flex h-full w-full max-w-lg flex-col border-l border-violet-500/20 bg-navy-900 shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 px-6 py-5">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              TF-IDF Match Analysis (FastAPI Backend)
            </div>
            <h2
              id="explanation-title"
              className="mt-1.5 font-display text-xl font-bold leading-snug text-white"
            >
              {course.title}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {course.provider}{course.instructor ? ` · Instructor: ${course.instructor}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close match breakdown"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-navy-850 text-slate-300 transition hover:border-violet-400/50 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {/* Score overview */}
          <div className="flex items-center gap-4 rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-500/15 via-navy-850 to-navy-900 p-4">
            <MatchScoreRing score={course.matchScore} size={68} strokeWidth={5.5} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="violet" size="xs">
                  Rank #{course.rank}
                </Badge>
                <Badge tone="indigo" size="xs">
                  {course.matchTier}
                </Badge>
                <Badge tone="cyan" size="xs">
                  cos={course.explanation.cosineSimilarity.toFixed(2)}
                </Badge>
              </div>
              <p className="mt-2 font-display text-sm font-bold text-white">
                {course.explanation.headline}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <CalendarClock className="h-3.5 w-3.5 text-violet-300" />~
                  {course.explanation.estimatedDaysAtPace} days at your pace
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {course.durationHours} hrs total
                </span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {course.rating?.toFixed(1) ?? 'Not rated'}
                </span>
              </div>
            </div>
          </div>

          {/* Score breakdown bars */}
          <section>
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
              <Target className="h-4 w-4 text-violet-400" />
              Actual Backend Ranking Factors
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Computed live by <code className="font-mono text-violet-300">POST /recommend</code>{' '}
              using pandas &amp; scikit-learn TF-IDF cosine similarity.
            </p>
            <div className="mt-4 space-y-3.5">
              {SCORE_METRICS.map((metric) => {
                const value = course.explanation.scoreBreakdown[metric.key];
                return (
                  <div key={metric.key}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">
                        {metric.label}
                        <span className="ml-1.5 font-mono text-[10px] text-slate-500">
                          weight {metric.weight}
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-white">
                        {value}/100
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-navy-800">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${metric.barClass}`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Reasons */}
          <section>
            <h3 className="font-display text-sm font-bold text-white">
              Explanation From Computed Factors
            </h3>
            <ul className="mt-3 space-y-2.5">
              {course.explanation.reasons.map((reason) => (
                <li
                  key={reason}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-navy-850/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Skill gaps vs matched */}
          <section className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                Skill Gaps Closed
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {course.explanation.skillGapsFilled.length > 0 ? (
                  course.explanation.skillGapsFilled.map((skill) => (
                    <Badge key={skill} tone="violet" size="xs">
                      + {skill}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">
                    Reinforces core fundamentals
                  </span>
                )}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Matched Background
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {course.explanation.matchedSkills.length > 0 ? (
                  course.explanation.matchedSkills.map((skill) => (
                    <Badge key={skill} tone="emerald" size="xs">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">
                    Fresh topic area to explore
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Highlights */}
          <section>
            <h3 className="font-display text-sm font-bold text-white">
              Course Highlights
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs text-slate-300">
              {course.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-800/80 bg-navy-950/60 px-6 py-4">
          <div className="text-xs text-slate-400">
            <span className="font-semibold text-slate-200">{course.format}</span>{' '}
            · {course.priceLabel}
          </div>
          <button
            type="button"
            onClick={() => onToggleSave(course.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
              isSaved
                ? 'border border-violet-400/40 bg-violet-500/20 text-violet-100 hover:bg-violet-500/30'
                : 'bg-violet-600 text-white shadow-glow-sm hover:bg-violet-500'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-violet-300' : ''}`} />
            {isSaved ? 'Saved in Library' : 'Save Course'}
          </button>
        </div>
      </aside>
    </div>
  );
};
