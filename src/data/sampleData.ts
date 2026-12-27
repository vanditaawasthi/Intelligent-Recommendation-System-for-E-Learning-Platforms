import {
  CareerGoalOption,
  DailyStudyTime,
  DifficultyLevel,
  RoadmapStageKey,
  StudentProfile,
} from '../types/learning';

/**
 * UI selector metadata only.
 * The reusable sample course catalog now lives in a single source of truth:
 *   backend/data/sample_courses.json
 * and is served by the Python FastAPI backend (GET /courses & POST /recommend).
 */
export const SAMPLE_DATASET_LABEL = 'Sample Prototype Catalog v1.0 (Mock Data)';

export const CAREER_GOALS: CareerGoalOption[] = [
  {
    id: 'ml-engineer',
    title: 'Machine Learning Engineer',
    tagline: 'Design, train, and deploy production ML and LLM systems.',
    demandLabel: 'High Demand',
    coreSkills: ['Python', 'Statistics', 'Machine Learning', 'Deep Learning', 'PyTorch', 'MLOps', 'SQL'],
    accentGradient: 'from-violet-500 to-indigo-500',
    avgSalaryBand: 'Sample benchmark: High growth track',
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    tagline: 'Turn messy datasets into forecasts, experiments, and decisions.',
    demandLabel: 'Core Analytics',
    coreSkills: ['Python', 'SQL', 'Statistics', 'Data Visualization', 'Pandas', 'Machine Learning', 'A/B Testing'],
    accentGradient: 'from-indigo-500 to-sky-500',
    avgSalaryBand: 'Sample benchmark: Broad industry fit',
  },
  {
    id: 'fullstack-dev',
    title: 'Full-Stack Developer',
    tagline: 'Ship resilient web apps from React UIs to typed backend APIs.',
    demandLabel: 'Evergreen',
    coreSkills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'REST APIs', 'System Design'],
    accentGradient: 'from-fuchsia-500 to-violet-500',
    avgSalaryBand: 'Sample benchmark: Strong hiring volume',
  },
  {
    id: 'cloud-devops',
    title: 'Cloud & DevOps Engineer',
    tagline: 'Automate CI/CD pipelines, containers, and scalable cloud infra.',
    demandLabel: 'Infra Focus',
    coreSkills: ['Linux', 'Docker', 'Kubernetes', 'Cloud (AWS)', 'CI/CD', 'Python', 'System Design'],
    accentGradient: 'from-sky-500 to-indigo-500',
    avgSalaryBand: 'Sample benchmark: Platform engineering path',
  },
  {
    id: 'ai-product-builder',
    title: 'AI Product Builder',
    tagline: 'Combine UX thinking, RAG workflows, and rapid AI prototyping.',
    demandLabel: 'Emerging',
    coreSkills: ['Prompt Engineering', 'LLMs & RAG', 'Python', 'React', 'REST APIs', 'Data Visualization', 'Product Thinking'],
    accentGradient: 'from-violet-500 to-fuchsia-500',
    avgSalaryBand: 'Sample benchmark: Builder & founder track',
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    tagline: 'Defend cloud workloads, networks, and applications from threats.',
    demandLabel: 'Resilient',
    coreSkills: ['Linux', 'Networking', 'Security Fundamentals', 'Python', 'Cloud (AWS)', 'Threat Modeling', 'SQL'],
    accentGradient: 'from-emerald-500 to-sky-500',
    avgSalaryBand: 'Sample benchmark: Security operations path',
  },
];

export const SKILL_CATALOG: string[] = [
  'Python',
  'SQL',
  'Statistics',
  'Pandas',
  'Data Visualization',
  'Machine Learning',
  'Deep Learning',
  'PyTorch',
  'LLMs & RAG',
  'Prompt Engineering',
  'MLOps',
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'REST APIs',
  'System Design',
  'Linux',
  'Docker',
  'Kubernetes',
  'Cloud (AWS)',
  'CI/CD',
  'Networking',
  'Security Fundamentals',
  'Threat Modeling',
  'A/B Testing',
  'Product Thinking',
];

export const DIFFICULTY_OPTIONS: {
  value: DifficultyLevel;
  title: string;
  description: string;
}[] = [
  {
    value: 'Beginner',
    title: 'Beginner',
    description: 'Start from first principles with guided labs and zero assumed prerequisites.',
  },
  {
    value: 'Intermediate',
    title: 'Intermediate',
    description: 'Comfortable with basics — ready for real-world projects and architecture.',
  },
  {
    value: 'Advanced',
    title: 'Advanced',
    description: 'Focus on optimization, production systems, scaling, and specialization.',
  },
];

export const DAILY_STUDY_OPTIONS: {
  minutes: DailyStudyTime;
  label: string;
  sublabel: string;
  weeklyHours: number;
}[] = [
  { minutes: 30, label: '30 min / day', sublabel: 'Steady micro-learning', weeklyHours: 3.5 },
  { minutes: 60, label: '60 min / day', sublabel: 'Balanced career pace', weeklyHours: 7 },
  { minutes: 90, label: '90 min / day', sublabel: 'Accelerated track', weeklyHours: 10.5 },
  { minutes: 120, label: '2 hrs / day', sublabel: 'Intensive sprint mode', weeklyHours: 14 },
];

export const DEFAULT_SAMPLE_PROFILE: StudentProfile = {
  name: 'Alex Morgan',
  careerGoal: 'ml-engineer',
  skills: ['Python', 'SQL', 'Statistics'],
  difficultyLevel: 'Intermediate',
  dailyStudyMinutes: 60,
  onboardingCompleted: false,
  updatedAt: new Date().toISOString(),
};

export const ROADMAP_STAGE_META: Record<
  RoadmapStageKey,
  { title: string; phaseLabel: string; objective: string }
> = {
  foundation: {
    title: 'Foundation & Fluency',
    phaseLabel: 'Phase 01',
    objective: 'Lock in core prerequisites and mental models so advanced concepts click effortlessly.',
  },
  core: {
    title: 'Core Technical Depth',
    phaseLabel: 'Phase 02',
    objective: 'Build repeatable competency in the primary frameworks and tools required by your role.',
  },
  applied: {
    title: 'Applied Systems & Tooling',
    phaseLabel: 'Phase 03',
    objective: 'Move beyond notebooks and tutorials into reliable, observable, real-world workflows.',
  },
  capstone: {
    title: 'Specialization & Capstone',
    phaseLabel: 'Phase 04',
    objective: 'Deliver a portfolio-grade system that proves readiness across your target career track.',
  },
};

export const INITIAL_SAVED_COURSE_IDS = ['crs-ml-core', 'crs-llm-rag'];
