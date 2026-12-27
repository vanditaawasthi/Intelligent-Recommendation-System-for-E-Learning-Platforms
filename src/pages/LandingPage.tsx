import React from 'react';
import {
  ArrowRight,
  Compass,
  Layers,
  Map,
  RefreshCw,
  ServerOff,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { RecommendedCourse } from '../types/learning';
import { Badge } from '../components/common/Badge';
import { MatchScoreRing } from '../components/common/MatchScoreRing';
import { SampleDataNotice } from '../components/common/SampleDataNotice';

interface LandingPageProps {
  topCourses: RecommendedCourse[];
  isLoading: boolean;
  apiError: string | null;
  datasetLabel?: string;
  algorithm?: string;
  onRetry: () => void;
  onGetStarted: () => void;
  onExploreDashboard: () => void;
  onInspectCourse: (course: RecommendedCourse) => void;
}

const VALUE_PILLARS = [
  {
    icon: Target,
    title: 'Explainable TF-IDF Scores',
    description:
      'Every recommendation shows its live scikit-learn cosine similarity alongside difficulty alignment and daily study-pace fit.',
  },
  {
    icon: Map,
    title: 'Adaptive Learning Roadmaps',
    description:
      'Automatically sequence courses across Foundation, Core, Applied, and Capstone phases calibrated to your study minutes per day.',
  },
  {
    icon: Layers,
    title: 'FastAPI ML Backend',
    description:
      'Cleanly separated React UI powered directly by a Python FastAPI service using pandas and scikit-learn.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Set your goal & pace',
    description:
      'Choose a career track, select existing skills, pick your difficulty level, and set daily study time.',
  },
  {
    step: '02',
    title: 'Review ranked matches',
    description:
      'Filter curated courses by level, price, or topic and open detailed TF-IDF score breakdowns on any card.',
  },
  {
    step: '03',
    title: 'Follow your roadmap',
    description:
      'Save priority courses, track completion status, and progress smoothly from foundations to capstone.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  topCourses,
  isLoading,
  apiError,
  datasetLabel,
  algorithm,
  onRetry,
  onGetStarted,
  onExploreDashboard,
  onInspectCourse,
}) => {
  const previewCourses = topCourses.slice(0, 3);
  const apiStatus = apiError ? 'offline' : isLoading ? 'loading' : 'connected';

  return (
    <div className="space-y-12 pb-6">
      {/* Hero section */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-500/25 bg-gradient-to-br from-navy-850 via-navy-900 to-navy-950 p-6 shadow-card sm:p-10 lg:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-600/25 blur-[95px] animate-pulse-soft" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-indigo-500/15 blur-[90px]" />

        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          {/* Hero copy */}
          <div className="lg:col-span-7 animate-fade-up">
            <Badge tone="violet" className="mb-5 px-3 py-1.5 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-violet-300" />
              Intelligent E-Learning Recommendation Engine
            </Badge>

            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
              Stop guessing what to learn.{' '}
              <span className="text-gradient-violet">Focus on what fits.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              <strong className="font-semibold text-white">LearnLens AI</strong>{' '}
              maps your career goal, current skills, difficulty level, and daily
              schedule to ranked course recommendations, transparent match
              explanations, and a structured learning roadmap.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onGetStarted}
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:bg-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onExploreDashboard}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-navy-900/80 px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-violet-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <Compass className="h-4 w-4 text-violet-300" />
                <span>View Recommendations</span>
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                No signup required yet
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-violet-400" />
                Live Python FastAPI + TF-IDF ranking
              </span>
            </div>
          </div>

          {/* Live preview card stack */}
          <div className="lg:col-span-5 animate-float-slow">
            <div className="rounded-2xl border border-violet-500/30 bg-navy-950/85 p-5 shadow-glow backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="font-display text-xs font-bold uppercase tracking-wider text-violet-300">
                    Live Match Preview
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Powered by POST /recommend
                  </div>
                </div>
                <Badge tone="amber" size="xs">
                  Sample Data
                </Badge>
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-[72px] rounded-xl border border-slate-800/80 bg-navy-900/70 animate-pulse"
                    />
                  ))}
                </div>
              ) : apiError ? (
                <div className="flex flex-col items-center rounded-xl border border-rose-500/25 bg-rose-500/[0.06] px-4 py-7 text-center">
                  <ServerOff className="h-6 w-6 text-rose-300" />
                  <p className="mt-2.5 text-xs font-semibold text-white">
                    FastAPI backend is not running yet
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Start the Python server on port 8000 to load live TF-IDF matches.
                  </p>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-violet-500"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Retry
                  </button>
                </div>
              ) : previewCourses.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No courses returned from backend yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {previewCourses.map((course, idx) => (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => onInspectCourse(course)}
                      className="flex w-full items-center gap-3.5 rounded-xl border border-slate-800/90 bg-navy-900/80 p-3 text-left transition hover:border-violet-400/45 hover:bg-navy-850"
                    >
                      <MatchScoreRing score={course.matchScore} size={46} strokeWidth={4} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-semibold text-violet-300">
                            #{idx + 1}
                          </span>
                          <span className="truncate text-[10px] uppercase tracking-wider text-slate-400">
                            {course.difficulty} · {course.durationHours}h
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs font-semibold text-white">
                          {course.title}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-400">
                          {course.explanation.headline}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <SampleDataNotice
        apiStatus={apiStatus}
        datasetLabel={datasetLabel}
        algorithm={algorithm}
      />

      {/* Value pillars */}
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Built for clarity, not endless scrolling
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Every surface translates learner signals into confident study decisions.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {VALUE_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="surface-panel surface-panel-hover rounded-2xl p-6 animate-fade-up"
                style={{ animationDelay: `${idx * 70}ms` }}
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="surface-panel rounded-3xl p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-300">
              How It Works
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
              Personalized in under a minute
            </h2>
          </div>
          <button
            type="button"
            onClick={onGetStarted}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 transition hover:text-violet-200"
          >
            Start onboarding
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-800/80 bg-navy-950/60 p-5"
            >
              <span className="font-mono text-xs font-semibold text-violet-400">
                STEP {item.step}
              </span>
              <h3 className="mt-2 font-display text-base font-bold text-white">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
