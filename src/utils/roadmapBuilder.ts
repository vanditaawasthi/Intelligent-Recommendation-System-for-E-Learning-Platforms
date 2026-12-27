import { CAREER_GOALS, ROADMAP_STAGE_META } from '../data/sampleData';
import {
  RecommendedCourse,
  RoadmapMilestone,
  RoadmapStageKey,
  StudentProfile,
} from '../types/learning';

const STAGE_ORDER: RoadmapStageKey[] = ['foundation', 'core', 'applied', 'capstone'];

/**
 * Organizes live recommendations returned by the Python FastAPI backend into
 * a phased learning roadmap without fabricating or altering any match scores.
 */
export function buildRoadmapFromRecommendations(
  profile: StudentProfile,
  recommendedCourses: RecommendedCourse[]
): RoadmapMilestone[] {
  if (recommendedCourses.length === 0) return [];

  const goal = CAREER_GOALS.find((g) => g.id === profile.careerGoal);
  const goalSkills = goal?.coreSkills ?? [];
  const weeklyCapacity = Math.max((profile.dailyStudyMinutes * 7) / 60, 2);

  return STAGE_ORDER.map((stage) => {
    const meta = ROADMAP_STAGE_META[stage];
    const stageCourses = recommendedCourses
      .filter((c) => c.roadmapStage === stage)
      .slice(0, 3);

    const selected =
      stageCourses.length > 0 ? stageCourses : recommendedCourses.slice(0, 2);

    const estimatedHours = selected.reduce((sum, c) => sum + c.durationHours, 0);
    const estimatedWeeks = Math.max(1, Math.ceil(estimatedHours / weeklyCapacity));
    const targetSkills = Array.from(
      new Set(
        selected
          .flatMap((c) => c.skills)
          .filter((s) => goalSkills.length === 0 || goalSkills.includes(s))
      )
    ).slice(0, 5);

    return {
      id: `milestone-${stage}`,
      stage,
      title: meta.title,
      phaseLabel: meta.phaseLabel,
      objective: meta.objective,
      estimatedWeeks,
      estimatedHours,
      targetSkills:
        targetSkills.length > 0 ? targetSkills : selected[0]?.skills.slice(0, 4) ?? [],
      courses: selected,
    };
  });
}
