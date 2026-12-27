import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Gauge,
  Plus,
  Search,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react';
import {
  CAREER_GOALS,
  DAILY_STUDY_OPTIONS,
  DIFFICULTY_OPTIONS,
  SKILL_CATALOG,
} from '../data/sampleData';
import {
  CareerGoalId,
  DailyStudyTime,
  DifficultyLevel,
  StudentProfile,
} from '../types/learning';
import { Badge } from '../components/common/Badge';
import { SampleDataNotice } from '../components/common/SampleDataNotice';

interface OnboardingPageProps {
  initialProfile: StudentProfile;
  isSaving: boolean;
  onComplete: (profile: StudentProfile) => Promise<void> | void;
}

const STEPS = [
  { id: 1, title: 'Career Goal', icon: Target },
  { id: 2, title: 'Current Skills', icon: Wrench },
  { id: 3, title: 'Difficulty', icon: Gauge },
  { id: 4, title: 'Daily Time', icon: Clock },
];

export const OnboardingPage: React.FC<OnboardingPageProps> = ({
  initialProfile,
  isSaving,
  onComplete,
}) => {
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState<string>(initialProfile.name);
  const [careerGoal, setCareerGoal] = useState<CareerGoalId>(
    initialProfile.careerGoal
  );
  const [skills, setSkills] = useState<string[]>(initialProfile.skills);
  const [skillQuery, setSkillQuery] = useState<string>('');
  const [customSkill, setCustomSkill] = useState<string>('');
  const [difficultyLevel, setDifficultyLevel] = useState<DifficultyLevel>(
    initialProfile.difficultyLevel
  );
  const [dailyStudyMinutes, setDailyStudyMinutes] = useState<DailyStudyTime>(
    initialProfile.dailyStudyMinutes
  );

  const selectedGoalObj = useMemo(
    () => CAREER_GOALS.find((g) => g.id === careerGoal) ?? CAREER_GOALS[0],
    [careerGoal]
  );

  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    const combined = Array.from(new Set([...SKILL_CATALOG, ...skills]));
    if (!q) return combined;
    return combined.filter((skill) => skill.toLowerCase().includes(q));
  }, [skillQuery, skills]);

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setCustomSkill('');
  };

  const handleSubmit = async () => {
    const finalProfile: StudentProfile = {
      name: name.trim() || 'Alex Morgan',
      careerGoal,
      skills,
      difficultyLevel,
      dailyStudyMinutes,
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    };
    await onComplete(finalProfile);
  };

  const progressPct = (step / STEPS.length) * 100;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge tone="violet" className="mb-2.5">
            <Sparkles className="h-3.5 w-3.5" />
            Student Onboarding
          </Badge>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Tell LearnLens how you learn
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Your preferences immediately recalculate course match scores, explanations,
            and roadmap phases.
          </p>
        </div>
        <span className="font-mono text-xs text-violet-300">
          Step {step} of {STEPS.length}
        </span>
      </div>

      {/* Stepper */}
      <div className="surface-panel rounded-2xl p-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((item) => {
            const Icon = item.icon;
            const active = item.id === step;
            const done = item.id < step;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-violet-400/50 bg-violet-500/15 text-white'
                    : done
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-slate-800 bg-navy-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs ${
                    active
                      ? 'bg-violet-500 text-white'
                      : done
                        ? 'bg-emerald-500/25 text-emerald-300'
                        : 'bg-navy-800 text-slate-400'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                </span>
                <div className="min-w-0">
                  <div className="font-mono text-[9px] uppercase tracking-wider opacity-75">
                    0{item.id}
                  </div>
                  <div className="truncate text-xs font-semibold">{item.title}</div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-navy-950">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-sky-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Step Card */}
      <div className="surface-panel rounded-3xl p-6 sm:p-8">
        {step === 1 && (
          <div className="animate-fade-in">
            <h2 className="font-display text-xl font-bold text-white">
              What is your primary career goal?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              We use this to weight core skills and rank relevant courses higher.
            </p>

            <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
              {CAREER_GOALS.map((goal) => {
                const selected = careerGoal === goal.id;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setCareerGoal(goal.id)}
                    className={`group relative rounded-2xl border p-4 text-left transition ${
                      selected
                        ? 'border-violet-400 bg-violet-500/15 shadow-glow-sm'
                        : 'border-slate-800 bg-navy-950/60 hover:border-violet-500/35 hover:bg-navy-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-block h-2.5 w-8 rounded-full bg-gradient-to-r ${goal.accentGradient}`}
                      />
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-violet-400 bg-violet-500 text-white'
                            : 'border-slate-700 text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-base font-bold text-white">
                      {goal.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {goal.tagline}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {goal.coreSkills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-navy-900/90 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Which skills do you already have?
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Select everything you are comfortable with so we can highlight your true
                  skill gaps for <strong className="text-violet-300">{selectedGoalObj.title}</strong>.
                </p>
              </div>
              <Badge tone="indigo">{skills.length} selected</Badge>
            </div>

            {/* Search & add custom */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="Filter skills (e.g., Python, React, SQL)..."
                  className="w-full rounded-xl border border-slate-700/80 bg-navy-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>
              <form onSubmit={handleAddCustomSkill} className="flex gap-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  placeholder="Add custom skill..."
                  className="flex-1 rounded-xl border border-slate-700/80 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3.5 py-2.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>
            </div>

            {/* Quick preset for selected goal */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Quick actions:</span>
              <button
                type="button"
                onClick={() =>
                  setSkills(selectedGoalObj.coreSkills.slice(0, 2))
                }
                className="rounded-lg border border-slate-700 bg-navy-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-violet-400/50"
              >
                Starter basics
              </button>
              <button
                type="button"
                onClick={() => setSkills([])}
                className="rounded-lg border border-slate-700 bg-navy-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-slate-500"
              >
                Clear all
              </button>
            </div>

            {/* Skill pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {filteredSkills.map((skill) => {
                const selected = skills.includes(skill);
                const isGoalSkill = selectedGoalObj.coreSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      selected
                        ? 'border-violet-400 bg-violet-600/30 text-white shadow-glow-sm'
                        : isGoalSkill
                          ? 'border-indigo-500/35 bg-indigo-500/10 text-indigo-200 hover:border-violet-400/60'
                          : 'border-slate-800 bg-navy-950/70 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5 text-violet-300" />}
                    <span>{skill}</span>
                    {isGoalSkill && !selected && (
                      <span className="ml-0.5 text-[9px] uppercase tracking-wider text-indigo-300/80">
                        Goal
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
            <h2 className="font-display text-xl font-bold text-white">
              Choose your preferred difficulty level
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Courses matching this level rank highest, while adjacent levels appear as
              refreshers or stretch goals.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const selected = difficultyLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDifficultyLevel(opt.value)}
                    className={`flex flex-col rounded-2xl border p-5 text-left transition ${
                      selected
                        ? 'border-violet-400 bg-violet-500/15 shadow-glow-sm'
                        : 'border-slate-800 bg-navy-950/60 hover:border-violet-500/35 hover:bg-navy-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Badge
                        tone={
                          opt.value === 'Beginner'
                            ? 'emerald'
                            : opt.value === 'Intermediate'
                              ? 'indigo'
                              : 'fuchsia'
                        }
                        size="xs"
                      >
                        {opt.value}
                      </Badge>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-violet-400 bg-violet-500 text-white'
                            : 'border-slate-700 text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-white">
                      {opt.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-fade-in space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Set your daily study commitment
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                LearnLens uses this to estimate days per course and total roadmap duration.
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {DAILY_STUDY_OPTIONS.map((opt) => {
                const selected = dailyStudyMinutes === opt.minutes;
                return (
                  <button
                    key={opt.minutes}
                    type="button"
                    onClick={() => setDailyStudyMinutes(opt.minutes)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      selected
                        ? 'border-violet-400 bg-violet-500/15 shadow-glow-sm'
                        : 'border-slate-800 bg-navy-950/60 hover:border-violet-500/35 hover:bg-navy-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Clock className="h-4 w-4 text-violet-300" />
                      {selected && <Check className="h-4 w-4 text-violet-300" />}
                    </div>
                    <div className="mt-3 font-display text-lg font-bold text-white">
                      {opt.label}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">{opt.sublabel}</div>
                    <div className="mt-3 font-mono text-[11px] text-violet-300">
                      ~{opt.weeklyHours} hrs / week
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="learner-name"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Display Name (Local Prototype Only)
              </label>
              <input
                id="learner-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="mt-2 w-full max-w-sm rounded-xl border border-slate-700/80 bg-navy-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>

            {/* Summary box */}
            <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-500/10 via-navy-950 to-navy-900 p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                Profile Summary
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                <div>
                  <div className="text-[11px] text-slate-400">Target Career</div>
                  <div className="mt-0.5 font-display text-sm font-bold text-white">
                    {selectedGoalObj.title}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Difficulty & Pace</div>
                  <div className="mt-0.5 font-display text-sm font-bold text-white">
                    {difficultyLevel} · {dailyStudyMinutes} min/day
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Skills Listed</div>
                  <div className="mt-0.5 font-display text-sm font-bold text-white">
                    {skills.length} skill{skills.length === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-navy-950 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {step < STEPS.length ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-glow-sm transition hover:bg-violet-500"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-xs font-semibold text-white shadow-glow transition hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {isSaving ? 'Generating Recommendations...' : 'Generate My Recommendations'}
            </button>
          )}
        </div>
      </div>

      <SampleDataNotice />
    </div>
  );
};
