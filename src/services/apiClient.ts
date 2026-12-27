import {
  ApiResponse,
  CatalogApiPayload,
  Course,
  RecommendApiPayload,
  RecommendedCourse,
  StudentProfile,
} from '../types/learning';

/**
 * LearnLens AI — Python FastAPI Service Client
 *
 * All live recommendation scores come directly from the FastAPI backend
 * (POST /recommend using pandas + scikit-learn TF-IDF & cosine similarity).
 * No hardcoded fallback match scores are fabricated on connection failures.
 */

export const API_ENDPOINTS = {
  health: '/health',
  courses: '/courses',
  recommend: '/recommend',
} as const;

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000'
).replace(/\/$/, '');

const REQUEST_TIMEOUT_MS = 10000;

export class ApiClientError extends Error {
  status: number;
  endpoint: string;
  isConnectionError: boolean;

  constructor(
    message: string,
    status: number,
    endpoint: string,
    isConnectionError = false
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.endpoint = endpoint;
    this.isConnectionError = isConnectionError;
  }
}

async function fetchJson<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
    });

    if (!response.ok) {
      let detail = `Server responded with HTTP ${response.status}`;
      try {
        const errorBody = (await response.json()) as { detail?: string };
        if (typeof errorBody?.detail === 'string') {
          detail = errorBody.detail;
        }
      } catch {
        // ignore non-JSON error body
      }
      throw new ApiClientError(detail, response.status, endpoint, false);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiClientError(
        `Request timed out contacting ${API_BASE_URL}${endpoint}. Make sure the FastAPI server is running.`,
        0,
        endpoint,
        true
      );
    }
    const reason =
      error instanceof Error && error.message ? ` (${error.message})` : '';
    throw new ApiClientError(
      `Could not reach the LearnLens FastAPI backend at ${API_BASE_URL}${reason}. Check that the server is running and CORS allows ${window.location.origin}.`,
      0,
      endpoint,
      true
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export const learnLensApi = {
  getBaseUrl(): string {
    return API_BASE_URL;
  },

  async fetchCourses(): Promise<ApiResponse<Course[]>> {
    const payload = await fetchJson<CatalogApiPayload>(API_ENDPOINTS.courses, {
      method: 'GET',
    });

    return {
      data: payload.courses,
      meta: {
        source: 'fastapi-backend',
        datasetLabel: payload.datasetLabel,
        generatedAt: new Date().toISOString(),
        endpoint: API_ENDPOINTS.courses,
        isSampleData: payload.isSampleData,
      },
    };
  },

  async fetchRecommendations(
    profile: StudentProfile
  ): Promise<ApiResponse<RecommendedCourse[]>> {
    const payload = await fetchJson<RecommendApiPayload>(API_ENDPOINTS.recommend, {
      method: 'POST',
      body: JSON.stringify({
        career_goal: profile.careerGoal,
        skills: profile.skills,
        difficulty: profile.difficultyLevel,
        daily_study_minutes: profile.dailyStudyMinutes,
      }),
    });

    if (!payload || !Array.isArray(payload.recommendations) || !payload.meta) {
      throw new ApiClientError(
        'Unexpected response format received from POST /recommend.',
        500,
        API_ENDPOINTS.recommend,
        false
      );
    }

    return {
      data: payload.recommendations,
      meta: {
        source: 'fastapi-backend',
        datasetLabel: payload.meta.datasetLabel,
        generatedAt: new Date().toISOString(),
        endpoint: API_ENDPOINTS.recommend,
        isSampleData: payload.meta.isSampleData,
        algorithm: payload.meta.algorithm,
        weights: payload.meta.weights,
      },
    };
  },
};
