# EduPathAI — AI-Powered Education & Career Intelligence Platform

**Live Application:** [https://edupath-ai-xg3j.onrender.com](https://edupath-ai-xg3j.onrender.com)  
**Project Documentation:** [EduPathAI_Documentation.pdf](docs/EduPathAI_Documentation.pdf)

EduPathAI is an end-to-end, AI-powered Education and Career Intelligence Platform built for **Problem Statement 01**. It unifies academic advising, student performance telemetry, predictive machine learning, NLP-based resume diagnostics, personalized learning roadmaps, and interview coaching into a single web application.

---

## Key Modules (7 Integrated Intelligence Tools)

1. **AI Admission Assistant** — Logistic probability scoring across degree programs with Safe / Target / Reach tiering and prerequisite gap checks.
2. **Smart Student Management** — Cohort dashboard tracking GPA, attendance, study hours, and automated Low / Medium / High risk flags.
3. **Student Performance Prediction** — Trained `RandomForestRegressor` and `RandomForestClassifier` predicting final exam scores, projected GPA, risk tier probabilities, and intervention plans.
4. **AI Resume Analyzer** — TF-IDF semantic similarity + ATS parser evaluating keyword coverage, section completeness, action verbs, and quantified impact (supports pasted text and PDF/TXT uploads).
5. **Career Recommendation Engine** — Multi-class `RandomForestClassifier` + TF-IDF + skill-overlap engine ranking 8 high-growth tech and analytics career tracks.
6. **Personalized Learning Path Generator** — Dynamic week-by-week curriculum tailored to skill gaps and weekly study capacity.
7. **AI Interview Preparation Assistant** — Role-specific technical, system design, and behavioral prompt bank with automated concept-rubric scoring.

---

## Screenshots

| Overview Dashboard | Performance Predictor |
| :---: | :---: |
| ![Overview](docs/screenshots/overview.png) | ![Performance Predictor](docs/screenshots/performance.png) |

| AI Resume Analyzer | Career Recommendation Engine |
| :---: | :---: |
| ![Resume Analyzer](docs/screenshots/resume.png) | ![Career Engine](docs/screenshots/career.png) |

> Additional screenshots for all 8 views are available in [`docs/screenshots/`](docs/screenshots/) and embedded in [`docs/EduPathAI_Documentation.pdf`](docs/EduPathAI_Documentation.pdf).

---

## Tech Stack & Architecture

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend API:** Python 3.12+, FastAPI, Uvicorn, Pydantic v2, `python-multipart`, `pypdf`
- **AI / ML Engine:** `scikit-learn`, `pandas`, `numpy` (Random Forest, TF-IDF, Cosine Similarity)
- **Deployment:** Multi-stage `Dockerfile` running Next.js standalone (`:8080`) with internal `/api/ml/*` proxy rewrites to FastAPI (`127.0.0.1:8000`)

### Verified ML Model Metrics

| Model | Algorithm | Verified Metrics |
| :--- | :--- | :--- |
| Performance Regressor | `RandomForestRegressor` (120 trees, `max_depth=10`) | **R² = 0.8357**, **MAE = 3.1 pts** (1,000 records) |
| Academic Risk Classifier | `RandomForestClassifier` (120 trees, `max_depth=10`) | **93.5% Accuracy** (Low / Medium / High Risk) |
| Career Recommender | `TfidfVectorizer` (1–2 grams) + `RandomForestClassifier` (150 trees) | **100.0% Test Accuracy** across 8 tracks (640 profiles) |

---

## API Endpoints

| Method & Endpoint | Module | Description |
| :--- | :--- | :--- |
| `GET /health` | System | Container health check |
| `GET /api/models/metrics` | Overview | Live R², MAE, classifier accuracies, and career tracks |
| `POST /api/admission/evaluate` | Admission Assistant | Scores admission probability and missing prerequisites |
| `GET` / `POST /api/students` | Student Management | Lists cohort records or adds a student with auto-risk tagging |
| `POST /api/performance/predict` | Performance Predictor | Predicts final score, GPA, risk tier, and interventions |
| `POST /api/resume/analyze` & `/upload` | Resume Analyzer | Evaluates pasted text or uploaded PDF/TXT resumes |
| `POST /api/career/recommend` | Career Engine | Returns top 4 ranked career recommendations |
| `POST /api/learning-path/generate` | Learning Path | Generates week-by-week skill-gap roadmap |
| `GET /api/interview/questions` & `POST /evaluate` | Interview Prep | Fetches role prompts and scores candidate responses |

---

## Local Development

### 1. Start the FastAPI ML Backend
```bash
pip install -r backend/requirements.txt
# Optional: set DATABASE_URL to persist student records in Neon PostgreSQL
# export DATABASE_URL="postgresql://user:password@ep-xxx.neon.tech/neondb?sslmode=require"
uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

### 2. Start the Next.js Frontend
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000). Next.js automatically proxies `/api/ml/*` to `http://127.0.0.1:8000` (configurable via `BACKEND_URL`).

### 3. Run with Docker (Single Container)
```bash
docker build -t edupath-ai .
docker run -p 8080:8080 edupath-ai
```
Open [http://localhost:8080](http://localhost:8080).

### 4. Split Deployment (Vercel Frontend + Render Backend)
- **Backend (Render):** Deploy `backend/` using [`render.yaml`](render.yaml) (or a Python Web Service with root directory `backend`, build `pip install -r requirements.txt`, start `uvicorn main:app --host 0.0.0.0 --port $PORT`). Set `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_PASSWORD`, and `STUDENT_PASSWORD`.
- **Frontend (Vercel):** Import the repo in Vercel with **Root Directory** set to `frontend` and add environment variable:
  - `NEXT_PUBLIC_API_URL=https://<your-render-backend>.onrender.com` (direct API calls, recommended for Render free-tier cold starts) or `BACKEND_URL=https://<your-render-backend>.onrender.com` (for `/api/ml/*` proxy rewrites).
