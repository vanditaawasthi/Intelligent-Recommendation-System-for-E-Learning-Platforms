import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  DEFAULT_SAMPLE_PROFILE,
  INITIAL_SAVED_COURSE_IDS,
} from './data/sampleData';
import { ApiClientError, learnLensApi } from './services/apiClient';
import { buildRoadmapFromRecommendations } from './utils/roadmapBuilder';
import {
  AppPage,
  RecommendedCourse,
  RoadmapMilestone,
  SavedCourseEntry,
  SavedCourseStatus,
  StudentProfile,
} from './types/learning';
import { AppShell } from './components/layout/AppShell';
import { ExplanationDrawer } from './components/common/ExplanationDrawer';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { SavedCoursesPage } from './pages/SavedCoursesPage';

const PROFILE_STORAGE_KEY = 'learnlens_ai_profile_v1';
const SAVED_STORAGE_KEY = 'learnlens_ai_saved_v1';

function loadInitialProfile(): StudentProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      return {
        ...DEFAULT_SAMPLE_PROFILE,
        ...(JSON.parse(raw) as Partial<StudentProfile>),
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SAMPLE_PROFILE;
}

function loadInitialSaved(): SavedCourseEntry[] {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedCourseEntry[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_SAVED_COURSE_IDS.map((courseId) => ({
    courseId,
    savedAt: new Date().toISOString(),
    status: 'Want to Start',
  }));
}

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<AppPage>('landing');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const [profile, setProfile] = useState<StudentProfile>(loadInitialProfile);
  const [savedEntries, setSavedEntries] = useState<SavedCourseEntry[]>(loadInitialSaved);

  const [recommendations, setRecommendations] = useState<RecommendedCourse[]>([]);
  const [roadmapMilestones, setRoadmapMilestones] = useState<RoadmapMilestone[]>([]);
  const [datasetLabel, setDatasetLabel] = useState<string | undefined>(undefined);
  const [algorithm, setAlgorithm] = useState<string | undefined>(undefined);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);

  const [inspectedCourse, setInspectedCourse] = useState<RecommendedCourse | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const apiBaseUrl = learnLensApi.getBaseUrl();

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedEntries));
    } catch {
      // ignore storage errors
    }
  }, [savedEntries]);

  // Fetch live recommendations from Python FastAPI (POST /recommend).
  const refreshRecommendations = useCallback(async (targetProfile: StudentProfile) => {
    setIsLoadingData(true);
    setApiError(null);

    try {
      const response = await learnLensApi.fetchRecommendations(targetProfile);
      const recs = response.data;

      setRecommendations(recs);
      setRoadmapMilestones(buildRoadmapFromRecommendations(targetProfile, recs));
      setDatasetLabel(response.meta.datasetLabel);
      setAlgorithm(response.meta.algorithm);

      // Refresh cached snapshots for saved courses so bookmarks stay resilient offline.
      const recMap = new Map(recs.map((c) => [c.id, c]));
      setSavedEntries((prev) =>
        prev.map((entry) => {
          const fresh = recMap.get(entry.courseId);
          return fresh ? { ...entry, courseSnapshot: fresh } : entry;
        })
      );
    } catch (error) {
      setRecommendations([]);
      setRoadmapMilestones([]);
      if (error instanceof ApiClientError) {
        setApiError(error.message);
      } else {
        setApiError(
          `Unexpected error connecting to ${learnLensApi.getBaseUrl()}. Please retry.`
        );
      }
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void refreshRecommendations(profile);
  }, [profile, refreshRecommendations]);

  const handleNavigate = (page: AppPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteOnboarding = async (updatedProfile: StudentProfile) => {
    setIsSavingProfile(true);
    try {
      setProfile(updatedProfile);
      handleNavigate('dashboard');
      showToast('Profile updated — requesting live TF-IDF recommendations.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleToggleSave = (courseId: string) => {
    const courseSnapshot = recommendations.find((c) => c.id === courseId);
    setSavedEntries((prev) => {
      const exists = prev.some((e) => e.courseId === courseId);
      if (exists) {
        showToast('Removed course from Saved Library.');
        return prev.filter((e) => e.courseId !== courseId);
      }
      showToast('Saved course to your library.');
      return [
        {
          courseId,
          savedAt: new Date().toISOString(),
          status: 'Want to Start',
          courseSnapshot,
        },
        ...prev,
      ];
    });
  };

  const handleChangeSavedStatus = (courseId: string, status: SavedCourseStatus) => {
    setSavedEntries((prev) =>
      prev.map((entry) => (entry.courseId === courseId ? { ...entry, status } : entry))
    );
    showToast(`Marked course as "${status}".`);
  };

  const handleClearSaved = () => {
    setSavedEntries([]);
    showToast('Cleared all saved courses.');
  };

  const handleRetry = () => {
    void refreshRecommendations(profile);
  };

  const savedCourseIds = savedEntries.map((e) => e.courseId);

  const renderPage = () => {
    switch (activePage) {
      case 'landing':
        return (
          <LandingPage
            topCourses={recommendations}
            isLoading={isLoadingData}
            apiError={apiError}
            datasetLabel={datasetLabel}
            algorithm={algorithm}
            onRetry={handleRetry}
            onGetStarted={() => handleNavigate('onboarding')}
            onExploreDashboard={() => handleNavigate('dashboard')}
            onInspectCourse={setInspectedCourse}
          />
        );
      case 'onboarding':
        return (
          <OnboardingPage
            initialProfile={profile}
            isSaving={isSavingProfile}
            onComplete={handleCompleteOnboarding}
          />
        );
      case 'dashboard':
        return (
          <DashboardPage
            profile={profile}
            recommendations={recommendations}
            savedCourseIds={savedCourseIds}
            onToggleSave={handleToggleSave}
            onInspectExplanation={setInspectedCourse}
            onEditProfile={() => handleNavigate('onboarding')}
            isLoading={isLoadingData}
            apiError={apiError}
            apiBaseUrl={apiBaseUrl}
            onRetry={handleRetry}
            datasetLabel={datasetLabel}
            algorithm={algorithm}
          />
        );
      case 'roadmap':
        return (
          <RoadmapPage
            profile={profile}
            milestones={roadmapMilestones}
            savedCourseIds={savedCourseIds}
            onToggleSave={handleToggleSave}
            onInspectExplanation={setInspectedCourse}
            onEditProfile={() => handleNavigate('onboarding')}
            isLoading={isLoadingData}
            apiError={apiError}
            apiBaseUrl={apiBaseUrl}
            onRetry={handleRetry}
            datasetLabel={datasetLabel}
            algorithm={algorithm}
          />
        );
      case 'saved':
        return (
          <SavedCoursesPage
            profile={profile}
            recommendations={recommendations}
            savedEntries={savedEntries}
            onToggleSave={handleToggleSave}
            onChangeStatus={handleChangeSavedStatus}
            onClearAll={handleClearSaved}
            onInspectExplanation={setInspectedCourse}
            onBrowseDashboard={() => handleNavigate('dashboard')}
            isLoading={isLoadingData}
            apiError={apiError}
            apiBaseUrl={apiBaseUrl}
            onRetry={handleRetry}
            datasetLabel={datasetLabel}
            algorithm={algorithm}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AppShell
      activePage={activePage}
      onNavigate={handleNavigate}
      isSidebarCollapsed={isSidebarCollapsed}
      onToggleSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
      isMobileDrawerOpen={isMobileDrawerOpen}
      onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
      onCloseMobileDrawer={() => setIsMobileDrawerOpen(false)}
      savedCount={savedEntries.length}
      profile={profile}
    >
      {renderPage()}

      <ExplanationDrawer
        course={inspectedCourse}
        isSaved={
          inspectedCourse ? savedCourseIds.includes(inspectedCourse.id) : false
        }
        onClose={() => setInspectedCourse(null)}
        onToggleSave={handleToggleSave}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border border-violet-500/35 bg-navy-900/95 px-4 py-3 text-xs font-medium text-slate-100 shadow-glow backdrop-blur-xl animate-fade-up"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="flex-1">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </AppShell>
  );
};

export default App;
