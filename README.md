# LearnLens AI

> **Intelligent Recommendation System for E-Learning Platforms**

LearnLens AI helps learners cut through overwhelming course catalogs by turning their **career goal**, **current skills**, **difficulty level**, and **daily study time** into ranked course recommendations, transparent match explanations, and a paced 4-phase learning roadmap.

> [!NOTE]
> **Sample Data Notice:** All course records are clearly labeled prototype/mock data stored in a single reusable catalog file at [`backend/data/sample_courses.json`](./backend/data/sample_courses.json) (`"isSampleData": true`, `Sample Prototype Catalog v1.0 (Mock Data)`). Every provider name is tagged `(Sample)`. Authentication and a persistent database are intentionally out of scope for this stage.

---

## Key Features

- **Landing Overview** — Hero section, live top-match preview powered by `POST /recommend`, value pillars, and workflow summary.
- **4-Step Student Onboarding** — Select a career goal (6 tracks), toggle or add custom skills, pick a difficulty level (`Beginner`, `Intermediate`, `Advanced`), and set daily study time (`30`, `60`, `90`, or `120 min/day`).
- **Recommendation Dashboard** — Live ranked course cards with circular match-score rings, KPI readiness metrics, search, difficulty/category/price/minimum-match filters, sorting, and an interactive **Match Breakdown** drawer showing the exact ranking factors.
- **Adaptive Learning Roadmap** — Organizes live backend recommendations into 4 phases (*Foundation → Core → Applied → Capstone*) sized to your daily study commitment.
- **Saved Courses Library** — Local browser-persisted bookmarks with status tracking (`Want to Start`, `In Progress`, `Completed`), remaining study-day estimates, and snapshot fallback if the backend is temporarily offline.
- **Resilient API States** — Dedicated loading skeletons, empty states, and connection-error states with retry guidance (no hardcoded fallback match scores).

---

## Architecture

```text
React + TypeScript + Vite + Tailwind CSS (src/)
   │
   │  POST /recommend  { career_goal, skills, difficulty, daily_study_minutes }
   ▼
Python FastAPI Backend (backend/app/main.py)
   ├── catalog.py       ──► Loads backend/data/sample_courses.json into pandas DataFrame
   ├── recommender.py   ──► scikit-learn TfidfVectorizer + cosine_similarity
   │                        + difficulty match + daily study-time compatibility
   └── schemas.py       ──► Pydantic v2 request/response contracts
```

### Recommendation Scoring Factors (`backend/app/recommender.py`)

Each course is scored transparently using three live factors (no hardcoded per-course scores):

| Factor | Weight | How It Is Computed |
| :--- | :---: | :--- |
| **TF-IDF Cosine Similarity** | `58%` | `TfidfVectorizer` (`ngram_range=(1, 2)`, `sublinear_tf=True`) + `cosine_similarity` between the learner's goal/skills query and weighted course text |
| **Difficulty Alignment** | `22%` | Exact match (`100`), +1 stretch (`78`), −1 refresher (`72`), ±2 gap (`44`) |
| **Daily Study Pace Fit** | `20%` | Course `weeklyHours` vs. learner's weekly capacity (`daily_study_minutes × 7 / 60`) |

Each recommendation returns `matchScore`, `rank`, `matchTier`, raw `cosineSimilarity`, `estimatedDaysAtPace`, matched/gap skills, and human-readable reasons derived directly from those values.

### API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Readiness check returning service status and sample catalog count |
| `GET` | `/courses` | Returns the reusable sample catalog with metadata and notice |
| `POST` | `/recommend` | Accepts `career_goal`, `skills`, `difficulty`, `daily_study_minutes` (optional `top_k`) and returns ranked recommendations + explanations |

### Repository Layout

```text
.
├── .env.example                    # Frontend API URL template (http://127.0.0.1:8000)
├── .gitignore                      # Excludes .env, node_modules, dist, venvs, caches
├── backend/
│   ├── requirements.txt            # FastAPI, uvicorn, pandas, scikit-learn, pytest
│   ├── data/
│   │   └── sample_courses.json     # Reusable clearly labeled sample course catalog
│   ├── app/
│   │   ├── main.py                 # FastAPI routes & local-dev CORS middleware
│   │   ├── catalog.py              # Sample JSON -> pandas DataFrame loader
│   │   ├── recommender.py          # TF-IDF + cosine similarity ranking pipeline
│   │   └── schemas.py              # Pydantic request/response models
│   └── tests/
│       └── test_recommend.py       # 18 pytest tests (profiles, factors, validation, CORS)
└── src/
    ├── types/learning.ts           # TypeScript contracts aligned with Pydantic schemas
    ├── data/sampleData.ts          # Static UI option lists (career goals, skills, pacing)
    ├── services/apiClient.ts       # Live FastAPI fetch client with timeout & error typing
    ├── utils/roadmapBuilder.ts     # Sequences live recommendations into 4 roadmap phases
    ├── components/                 # Reusable layout, cards, score ring, drawer, error state
    └── pages/                      # Landing, Onboarding, Dashboard, Roadmap, Saved Courses
```

---

## How to Start Both Servers on Windows (PowerShell)

Open **two** separate PowerShell terminals:

### Terminal 1 — Start the Python FastAPI Backend

```powershell
cd "c:\Users\Dell\Intelligent Recommendation System for E-Learning Platforms\backend"
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

- Health check: `http://127.0.0.1:8000/health`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`

*(Using `python -m uvicorn` works reliably even when Python's `Scripts` folder is not on your Windows `PATH`.)*

### Terminal 2 — Start the React + Vite Frontend

```powershell
cd "c:\Users\Dell\Intelligent Recommendation System for E-Learning Platforms"
npm.cmd install
npm.cmd run dev
```

- Open the local URL printed by Vite (typically `http://localhost:5173`).
- Local CORS automatically allows any `localhost` or `127.0.0.1` dev port (e.g. `5173`, `5174`, `4173`) while blocking untrusted external origins.

### Optional `.env` Override

The frontend defaults to `http://127.0.0.1:8000` (which avoids Windows IPv6 fallback delay on `localhost:8000`). To point at a different backend URL, copy `.env.example` to `.env`:

```powershell
Copy-Item .env.example .env
```

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

---

## Internship Demo Walkthrough (~2–3 Minutes)

1. **Overview / Landing Page:** Show the dark-navy/violet hero, point out the **Sample Catalog** badge and **FastAPI Connected** indicator, and preview the live top-3 match stack pulled from `POST /recommend`.
2. **Student Onboarding (`Get Started`):**
   - Pick **Machine Learning Engineer**, select `Python` and `Statistics`, set **Intermediate**, and choose **60 min / day**.
   - Click **Generate My Recommendations**.
3. **Recommendation Dashboard & Explainability:**
   - Show the KPI summary (`Top Match Score`, `High-Fit Courses`, `Core Skill Readiness`, `Weekly Study Budget`).
   - Open **View Match Breakdown** on a top course to walk through the live `TF-IDF Cosine Similarity` (`cos=...`), `Difficulty Alignment`, and `Daily Study Pace Fit` bars plus the skill gaps closed.
   - Briefly test a filter (e.g., `Free` or `Min Match` slider) to demonstrate instant client-side filtering.
4. **Live Re-Ranking Contrast:**
   - Click **Update Goals & Skills**, switch to **Cybersecurity Analyst** (`Beginner`, `30 min / day`, `Linux`), and submit — highlight how both the course rankings and estimated completion days recalculate live via FastAPI.
5. **Learning Roadmap:** Open **Learning Roadmap** to show the 4 phased milestones paced to the learner's daily study budget.
6. **Saved Courses:** Bookmark a course, open **Saved Courses**, and update its status from `Want to Start` → `In Progress` to show local persistence and remaining-days recalculation.
7. *(Optional technical bonus)* Open `http://127.0.0.1:8000/docs` to show the typed OpenAPI/Swagger schema, or briefly stop the backend and click **Retry Connection** to show graceful error handling with no fabricated scores.

---

## Verification & Test Commands

```powershell
# Frontend lint, TypeScript check, and production build
cd "c:\Users\Dell\Intelligent Recommendation System for E-Learning Platforms"
npm.cmd run lint
npm.cmd run build

# Backend test suite (18 tests: ranking, factors, validation, CORS)
cd "c:\Users\Dell\Intelligent Recommendation System for E-Learning Platforms\backend"
python -m pytest -v
```
