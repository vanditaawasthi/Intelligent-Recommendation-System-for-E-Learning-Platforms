export type AppPage = 'landing' | 'onboarding' | 'dashboard' | 'roadmap' | 'saved';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type DailyStudyTime = 30 | 60 | 90 | 120;

export type CareerGoalId =
  | 'ml-engineer'
  | 'data-scientist'
  | 'fullstack-dev'
  | 'cloud-devops'
  | 'ai-product-builder'
  | 'cybersecurity-analyst';

export interface CareerGoalOption {
  id: CareerGoalId;
  title: string;
  tagline: string;
  demandLabel: string;
  coreSkills: string[];
  accentGradient: string;
  avgSalaryBand: string;
}

export interface StudentProfile {
  name: string;
  careerGoal: CareerGoalId;
  skills: string[];
  difficultyLevel: DifficultyLevel;
  dailyStudyMinutes: DailyStudyTime;
  onboardingCompleted: boolean;
  updatedAt: string;
}
export interface Course {
  id: string;
  title: string;
  provider: string;
  instructor: string | null;
  category: string;
  difficulty: DifficultyLevel;
  durationHours: number;
  weeklyHours: number;
  rating: number | null;
  learnersCount: string | null;
  priceLabel: 'Free' | 'Free Audit' | 'Paid';
  skills: string[];
  prerequisites: string[];
  targetGoals: CareerGoalId[];
  summary: string;
  highlights: string[];
  roadmapStage: RoadmapStageKey;
  format: 'Project-Based' | 'Video + Labs' | 'Guided Specialization' | 'Interactive Track';
  accentColor: 'violet' | 'indigo' | 'cyan' | 'emerald' | 'fuchsia' | 'amber';
  certificateIncluded: boolean | null;

  courseUrl?: string | null;
  courseKind?: string | null;
  durationBasis?: string | null;
  weeklyHoursBasis?: string | null;
  priceNote?: string | null;
  certificateNote?: string | null;
  sourceCheckedAt?: string | null;
  primaryCareerGoal?: CareerGoalId | null;
}

export type RoadmapStageKey = 'foundation' | 'core' | 'applied' | 'capstone';

/**
 * Exact ranking factors returned by the Python FastAPI TF-IDF recommender.
 */
export interface ScoreBreakdown {
  tfidfSimilarity: number;
  difficultyMatch: number;
  paceCompatibility: number;
}

export interface RecommendationExplanation {
  headline: string;
  reasons: string[];
  skillGapsFilled: string[];
  matchedSkills: string[];
  estimatedDaysAtPace: number;
  cosineSimilarity: number;
  scoreBreakdown: ScoreBreakdown;
}

export interface RecommendedCourse extends Course {
  matchScore: number;
  rank: number;
  matchTier: 'Top Pick' | 'Strong Fit' | 'Good Fit' | 'Stretch Goal';
  explanation: RecommendationExplanation;
}

export interface RecommendResponseMeta {
  isSampleData: boolean;
  datasetLabel: string;
  algorithm: string;
  weights: Record<string, number>;
  totalCandidates: number;
  returnedCount: number;
}

export interface RecommendApiPayload {
  recommendations: RecommendedCourse[];
  meta: RecommendResponseMeta;
}

export interface CatalogApiPayload {
  isSampleData: boolean;
  datasetLabel: string;
  notice: string;
  totalCourses: number;
  courses: Course[];
}

export interface RoadmapMilestone {
  id: string;
  stage: RoadmapStageKey;
  title: string;
  phaseLabel: string;
  objective: string;
  estimatedWeeks: number;
  estimatedHours: number;
  targetSkills: string[];
  courses: RecommendedCourse[];
}

export interface RecommendationFilters {
  query: string;
  difficulty: DifficultyLevel | 'All';
  category: string;
  price: Course['priceLabel'] | 'All';
  minMatch: number;
  sortBy: 'match' | 'rating' | 'duration_asc' | 'duration_desc';
}

export type SavedCourseStatus = 'Want to Start' | 'In Progress' | 'Completed';

export interface SavedCourseEntry {
  courseId: string;
  savedAt: string;
  status: SavedCourseStatus;
  /** Optional snapshot so saved courses remain viewable if the API is temporarily offline. */
  courseSnapshot?: RecommendedCourse;
}

export interface ApiResponse<T> {
  data: T;
  meta: {
    source: 'fastapi-backend';
    datasetLabel: string;
    generatedAt: string;
    endpoint: string;
    isSampleData: boolean;
    algorithm?: string;
    weights?: Record<string, number>;
  };
}
