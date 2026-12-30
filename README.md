
# LearnLens AI
##  Live Demo

[Launch LearnLens AI](https://intelligent-recommendation-system-f-lac.vercel.app/)

[Backend API Documentation](https://intelligent-recommendation-system-for-e.onrender.com/docs)

The application is deployed using Vercel and Render and can be accessed without any local installation.

> Note: The free backend hosting may take 50 seconds or more to wake up after inactivity.

> Intelligent Recommendation System for E-Learning Platforms

LearnLens AI is an intelligent, content-based course recommendation system that helps learners discover relevant online courses based on their career goals, existing skills, preferred difficulty level, and daily study time.

The application combines machine learning techniques with an interactive web interface to deliver personalized recommendations, transparent match explanations, and adaptive learning roadmaps.

## Key Features

- Personalized course recommendations using TF-IDF and Cosine Similarity.
- A curated catalogue of 30 genuine courses and learning resources from recognized providers.
- Six career-oriented learning tracks.
- Explainable course match scores and skill-gap analysis.
- Official course links for direct access to learning platforms.
- Search, category, difficulty, pricing, and match-score filters.
- Four-phase adaptive learning roadmaps.
- Course bookmarks and learning-progress tracking.
- Browser-persisted learner preferences.
- Graceful loading and API connection-error handling.

## Course Catalogue

The application uses a curated catalogue stored in `backend/data/courses.json`.

| Category | Count |
|---|---:|
| Total learning resources | 30 |
| Free | 18 |
| Paid | 12 |
| Career tracks | 6 |

The catalogue includes courses, professional certificates, specializations, and guided learning resources from providers such as:

- Google
- Harvard University
- Stanford Online
- DeepLearning.AI
- IBM
- Microsoft
- Cisco Networking Academy
- University of Helsinki
- Kaggle
- Linux Foundation
- Amazon Web Services

Course records reference official provider pages. The catalogue is manually maintained rather than synchronized through a live provider API.

Unavailable ratings and learner counts are not fabricated. Some study durations are estimates, and pricing and certificate availability may change. Learners should confirm current details on official course pages.

## Career Tracks

1. Machine Learning Engineer
2. Data Scientist
3. Full-Stack Developer
4. Cloud & DevOps Engineer
5. AI Product Builder
6. Cybersecurity Analyst

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| Machine Learning | Scikit-learn, TF-IDF, Cosine Similarity |
| Data Processing | Pandas, NumPy |
| Data Storage | JSON course catalogue, browser local storage |
| Validation | Pydantic |
| Testing | Pytest, ESLint, TypeScript |

## Machine Learning Approach

LearnLens AI uses content-based filtering to recommend courses.

The recommendation engine converts course descriptions, titles, skills, categories, and career goals into numerical feature vectors using TF-IDF.

Cosine Similarity compares the learner profile with each course vector.

The final recommendation score combines three factors:

| Ranking Factor | Weight |
|---|---:|
| TF-IDF and Cosine Similarity | 58% |
| Difficulty Alignment | 22% |
| Study-Time Compatibility | 20% |

The resulting match score represents a relative recommendation score, not a guaranteed learning outcome or statistical probability.

Each recommendation also provides:

- Matched skills
- Skill gaps
- Difficulty compatibility
- Estimated completion time
- Ranking position
- Detailed recommendation explanation

## System Architecture

```text
Learner Profile
      |
      v
React + TypeScript Frontend
      |
      v
FastAPI REST API
      |
      v
Curated JSON Course Catalogue
      |
      v
Pandas + Scikit-learn
      |
      v
TF-IDF + Cosine Similarity
      |
      v
Weighted Ranking Engine
      |
      v
Personalized Recommendations
      |
      v
Learning Roadmap and Saved Courses
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Backend health and catalogue status |
| GET | /courses | Returns the curated course catalogue |
| POST | /recommend | Generates personalized recommendations |
| GET | /docs | Interactive Swagger API documentation |

## Project Structure

```text
LearnLens AI/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── catalog.py
│   │   ├── recommender.py
│   │   └── schemas.py
│   ├── data/
│   │   └── courses.json
│   ├── tests/
│   │   └── test_recommend.py
│   └── requirements.txt
├── src/
│   ├── components/
│   ├── data/
│   ├── pages/
│   ├── services/
│   ├── types/
│   ├── utils/
│   └── App.tsx
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Git
- A modern web browser

Clone the repository:

```bash
git clone https://github.com/vanditaawasthi/Intelligent-Recommendation-System-for-E-Learning-Platforms.git
cd Intelligent-Recommendation-System-for-E-Learning-Platforms
```

### Terminal 1 — Start the Backend

From the project root:

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

Backend health check:

http://127.0.0.1:8000/health

API documentation:

http://127.0.0.1:8000/docs

### Terminal 2 — Start the Frontend

Open another terminal in the project root:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL displayed by Vite, typically:

http://localhost:5173

Keep both terminals running.

### Optional Environment Configuration

The frontend connects to `http://127.0.0.1:8000` by default.

To configure a different backend address, create a `.env` file using `.env.example`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## How to Use

1. Open the LearnLens AI website.
2. Select Get Started.
3. Choose your preferred career track.
4. Select your existing technical skills.
5. Choose a difficulty level and daily study time.
6. Enter your display name.
7. Generate personalized recommendations.
8. Open View Match Breakdown to understand the ranking.
9. Click Visit Official Course to access the learning platform.
10. Save courses and follow your personalized learning roadmap.

## Testing and Validation

The project has passed the following checks:

| Test | Result |
|---|---|
| Backend automated tests | 18/18 passed |
| ESLint | Passed |
| TypeScript compilation | Passed |
| Vite production build | Passed |
| Course catalogue integration | Verified |
| Personalized recommendations | Verified |
| Official course link functionality | Manually checked |

Run frontend checks from the project root:

```powershell
npm.cmd run lint
npm.cmd run build
```

Run backend tests:

```powershell
cd backend
python -m pytest -v
```

## Limitations and Future Enhancements

- The initial curated catalogue contains 30 learning resources, primarily classified as Beginner or Intermediate.
- Course metadata requires periodic manual updates.
- User profiles and saved courses are stored locally in the browser.
- Multi-user authentication and centralized database storage are not implemented.
- Future versions may support larger course datasets, additional advanced-level courses, collaborative filtering, and real-time provider integrations.

## Author

**Vandita Awasthi**

B.Tech — Computer Science and Engineering (Artificial Intelligence)

Developed as an internship project demonstrating the practical integration of machine learning, recommendation systems, REST APIs, and modern full-stack web development.

---

## Project Screenshots

![LearnLens AI Screenshot 1](./Screenshot%20%2867%29.png)

![LearnLens AI Screenshot 2](./Screenshot%20%2868%29.png)

![LearnLens AI Screenshot 3](./Screenshot%20%2869%29.png)

![LearnLens AI Screenshot 4](./Screenshot%20%2870%29.png)

![LearnLens AI Screenshot 5](./Screenshot%20%2871%29.png)

![LearnLens AI Screenshot 6](./Screenshot%20%2872%29.png)

![LearnLens AI Screenshot 7](./Screenshot%20%2873%29.png)
