"""
EduPathAI Machine Learning & Intelligence Engine.

Generates reproducible educational datasets, trains scikit-learn models for
Student Performance Prediction and Career Recommendation, and provides
NLP/heuristic intelligence for Resume Analysis, Admissions, Learning Paths,
and Interview Preparation.
"""

from __future__ import annotations

import json
import math
import re
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import accuracy_score, mean_absolute_error, r2_score
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.model_selection import train_test_split

DATA_DIR = Path(__file__).parent / "data"

CAREER_PROFILES: dict[str, dict[str, Any]] = {
    "AI / ML Engineer": {
        "skills": [
            "python", "pytorch", "tensorflow", "scikit-learn", "machine learning",
            "deep learning", "nlp", "transformers", "docker", "mlops", "sql", "git",
        ],
        "interests": ["artificial intelligence", "research", "models", "automation", "neural networks"],
        "fresher_salary": "₹6 – ₹15 LPA",
        "avg_salary": "₹14 – ₹30 LPA (3–5 yr)",
        "demand_growth": "+36% (5-yr)",
        "min_cgpa": 7.5,
        "top_recruiters": ["NVIDIA", "Microsoft", "Flipkart", "TCS Research", "Jio"],
        "aptitude_weights": (0.40, 0.45, 0.15),
        "description": "Designs, trains, and deploys production machine learning and LLM systems.",
    },
    "Full-Stack Developer": {
        "skills": [
            "typescript", "javascript", "react", "next.js", "node.js", "python",
            "fastapi", "postgresql", "rest api", "docker", "tailwind", "git",
        ],
        "interests": ["web development", "product building", "ui", "apis", "software engineering"],
        "fresher_salary": "₹5 – ₹12 LPA",
        "avg_salary": "₹12 – ₹24 LPA (3–5 yr)",
        "demand_growth": "+25% (5-yr)",
        "min_cgpa": 6.5,
        "top_recruiters": ["Razorpay", "Swiggy", "Zoho", "TCS Digital", "Infosys SP"],
        "aptitude_weights": (0.20, 0.55, 0.25),
        "description": "Builds end-to-end scalable web applications across frontend, backend, and databases.",
    },
    "Data Scientist": {
        "skills": [
            "python", "r", "sql", "pandas", "numpy", "statistics", "scikit-learn",
            "data visualization", "tableau", "a/b testing", "feature engineering",
        ],
        "interests": ["analytics", "statistics", "storytelling", "business insights", "experimentation"],
        "fresher_salary": "₹5.5 – ₹13 LPA",
        "avg_salary": "₹13 – ₹26 LPA (3–5 yr)",
        "demand_growth": "+31% (5-yr)",
        "min_cgpa": 7.0,
        "top_recruiters": ["Fractal", "Mu Sigma", "Amazon", "Walmart Global Tech", "Deloitte"],
        "aptitude_weights": (0.45, 0.30, 0.25),
        "description": "Extracts actionable insights and predictive models from complex organizational data.",
    },
    "Cloud & DevOps Engineer": {
        "skills": [
            "aws", "gcp", "docker", "kubernetes", "terraform", "ci/cd",
            "linux", "bash", "python", "prometheus", "networking", "security",
        ],
        "interests": ["infrastructure", "cloud", "reliability", "automation", "scalability"],
        "fresher_salary": "₹5 – ₹11 LPA",
        "avg_salary": "₹12 – ₹25 LPA (3–5 yr)",
        "demand_growth": "+28% (5-yr)",
        "min_cgpa": 6.5,
        "top_recruiters": ["AWS India", "Red Hat", "Accenture", "Wipro", "PhonePe"],
        "aptitude_weights": (0.25, 0.50, 0.25),
        "description": "Architects resilient cloud infrastructure, CI/CD pipelines, and observability systems.",
    },
    "Cybersecurity Analyst": {
        "skills": [
            "network security", "linux", "python", "siem", "penetration testing",
            "cryptography", "cloud security", "incident response", "owasp", "firewalls",
        ],
        "interests": ["security", "ethical hacking", "defense", "risk", "forensics"],
        "fresher_salary": "₹4.5 – ₹10 LPA",
        "avg_salary": "₹11 – ₹22 LPA (3–5 yr)",
        "demand_growth": "+32% (5-yr)",
        "min_cgpa": 6.5,
        "top_recruiters": ["CrowdStrike", "Palo Alto Networks", "KPMG", "EY", "Quick Heal"],
        "aptitude_weights": (0.30, 0.45, 0.25),
        "description": "Protects applications, networks, and cloud workloads from emerging cyber threats.",
    },
    "Product Manager (Tech)": {
        "skills": [
            "product strategy", "roadmapping", "sql", "a/b testing", "user research",
            "agile", "jira", "analytics", "wireframing", "stakeholder management",
        ],
        "interests": ["leadership", "strategy", "users", "business", "innovation"],
        "fresher_salary": "₹6 – ₹14 LPA",
        "avg_salary": "₹15 – ₹32 LPA (3–5 yr)",
        "demand_growth": "+19% (5-yr)",
        "min_cgpa": 7.0,
        "top_recruiters": ["CRED", "Meesho", "Paytm", "Zomato", "Atlassian"],
        "aptitude_weights": (0.25, 0.25, 0.50),
        "description": "Defines product vision, prioritizes roadmaps, and aligns engineering with user value.",
    },
    "UI / UX Engineer": {
        "skills": [
            "figma", "react", "typescript", "css", "tailwind", "accessibility",
            "design systems", "prototyping", "user testing", "html",
        ],
        "interests": ["design", "user experience", "frontend", "visuals", "accessibility"],
        "fresher_salary": "₹4.5 – ₹10 LPA",
        "avg_salary": "₹10 – ₹20 LPA (3–5 yr)",
        "demand_growth": "+21% (5-yr)",
        "min_cgpa": 6.0,
        "top_recruiters": ["Freshworks", "Zoho", "Postman", "BrowserStack", "Adobe"],
        "aptitude_weights": (0.15, 0.40, 0.45),
        "description": "Bridges human-centered design and frontend engineering for intuitive interfaces.",
    },
    "Quantitative / FinTech Analyst": {
        "skills": [
            "python", "sql", "statistics", "financial modeling", "excel",
            "time series", "pandas", "risk analysis", "econometrics", "machine learning",
        ],
        "interests": ["finance", "markets", "quantitative", "risk", "economics"],
        "fresher_salary": "₹7 – ₹16 LPA",
        "avg_salary": "₹16 – ₹35 LPA (3–5 yr)",
        "demand_growth": "+22% (5-yr)",
        "min_cgpa": 7.5,
        "top_recruiters": ["Goldman Sachs", "J.P. Morgan", "DE Shaw", "Barclays", "Morgan Stanley"],
        "aptitude_weights": (0.50, 0.30, 0.20),
        "description": "Applies statistical modeling and software engineering to financial data and risk.",
    },
}

ACTION_VERBS = {
    "architected", "automated", "built", "created", "delivered", "designed",
    "developed", "engineered", "enhanced", "executed", "implemented", "improved",
    "launched", "led", "migrated", "optimized", "reduced", "scaled", "shipped",
    "spearheaded", "streamlined", "trained",
}

SKILL_RESOURCES: dict[str, dict[str, str]] = {
    "python": {"title": "Python for Data Science & Engineering", "platform": "Coursera / Official Docs", "hours": "18h"},
    "pytorch": {"title": "Deep Learning with PyTorch", "platform": "PyTorch Tutorials", "hours": "24h"},
    "tensorflow": {"title": "TensorFlow Developer Specialization", "platform": "DeepLearning.AI", "hours": "22h"},
    "scikit-learn": {"title": "Applied Machine Learning with scikit-learn", "platform": "scikit-learn User Guide", "hours": "16h"},
    "machine learning": {"title": "Machine Learning Specialization", "platform": "Stanford / DeepLearning.AI", "hours": "30h"},
    "deep learning": {"title": "Neural Networks & Deep Learning", "platform": "fast.ai", "hours": "28h"},
    "nlp": {"title": "Natural Language Processing with Transformers", "platform": "Hugging Face Course", "hours": "20h"},
    "transformers": {"title": "LLM & Transformer Architectures", "platform": "Hugging Face", "hours": "18h"},
    "docker": {"title": "Docker & Containerization Mastery", "platform": "Docker Labs", "hours": "12h"},
    "mlops": {"title": "MLOps Fundamentals & Model Serving", "platform": "Made With ML", "hours": "20h"},
    "typescript": {"title": "TypeScript Deep Dive", "platform": "TypeScript Handbook", "hours": "14h"},
    "react": {"title": "Modern React & Hooks", "platform": "react.dev", "hours": "20h"},
    "next.js": {"title": "Next.js App Router Full-Stack", "platform": "Next.js Learn", "hours": "16h"},
    "node.js": {"title": "Node.js Backend Architecture", "platform": "Node.js Docs", "hours": "16h"},
    "fastapi": {"title": "FastAPI High-Performance APIs", "platform": "FastAPI Docs", "hours": "10h"},
    "postgresql": {"title": "PostgreSQL & Query Optimization", "platform": "PostgreSQL Tutorial", "hours": "14h"},
    "sql": {"title": "Advanced SQL & Analytics", "platform": "Mode SQL Tutorial", "hours": "12h"},
    "kubernetes": {"title": "Kubernetes for Developers", "platform": "Kubernetes.io", "hours": "22h"},
    "aws": {"title": "AWS Cloud Practitioner & Solutions", "platform": "AWS Skill Builder", "hours": "24h"},
    "gcp": {"title": "Google Cloud & Cloud Run", "platform": "Google Cloud Skills Boost", "hours": "18h"},
    "statistics": {"title": "Probability & Statistics for Data Science", "platform": "Khan Academy / StatQuest", "hours": "20h"},
    "data visualization": {"title": "Data Storytelling & Visualization", "platform": "Observable / Storytelling with Data", "hours": "12h"},
    "figma": {"title": "Design Systems in Figma", "platform": "Figma Learn", "hours": "14h"},
    "network security": {"title": "Network Security Fundamentals", "platform": "TryHackMe / Cisco", "hours": "20h"},
    "product strategy": {"title": "Product Strategy & Discovery", "platform": "Reforge / SVPG", "hours": "16h"},
}


def ensure_datasets() -> None:
    """Generate reproducible datasets on first run if missing."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(42)

    perf_path = DATA_DIR / "student_performance_dataset.csv"
    if not perf_path.exists():
        n = 1000
        attendance = np.clip(rng.normal(82, 12, n), 40, 100)
        study_hours = np.clip(rng.normal(15, 6, n), 2, 35)
        prev_gpa = np.clip(rng.normal(7.7, 1.1, n), 4.0, 10.0)
        assignment_completion = np.clip(attendance * 0.65 + rng.normal(30, 10, n), 30, 100)
        quiz_avg = np.clip(prev_gpa * 7.2 + study_hours * 0.7 + rng.normal(10, 7, n), 35, 100)
        tutoring = rng.integers(0, 6, n)

        raw_score = (
            0.28 * attendance
            + 0.75 * study_hours
            + 3.4 * prev_gpa
            + 0.22 * assignment_completion
            + 0.25 * quiz_avg
            + 1.1 * tutoring
            - 12.0
            + rng.normal(0, 3.2, n)
        )
        final_score = np.clip(np.round(raw_score, 1), 32.0, 99.5)
        risk_level = np.where(
            (final_score < 60) | (attendance < 75),
            "High",
            np.where(final_score < 76, "Medium", "Low"),
        )

        df_perf = pd.DataFrame({
            "attendance_rate": np.round(attendance, 1),
            "study_hours_per_week": np.round(study_hours, 1),
            "previous_gpa": np.round(prev_gpa, 2),
            "assignment_completion": np.round(assignment_completion, 1),
            "quiz_avg": np.round(quiz_avg, 1),
            "tutoring_sessions": tutoring,
            "final_score": final_score,
            "risk_level": risk_level,
        })
        df_perf.to_csv(perf_path, index=False)

    career_path = DATA_DIR / "career_dataset.csv"
    if not career_path.exists():
        rows = []
        careers = list(CAREER_PROFILES.keys())
        for _ in range(640):
            career = careers[int(rng.integers(0, len(careers)))]
            profile = CAREER_PROFILES[career]
            chosen_skills = rng.choice(profile["skills"], size=min(5, len(profile["skills"])), replace=False)
            chosen_interests = rng.choice(profile["interests"], size=2, replace=False)
            math_score = int(np.clip(rng.normal(82 if "AI" in career or "Data" in career or "Quant" in career else 72, 10), 45, 100))
            coding_score = int(np.clip(rng.normal(85 if "Developer" in career or "AI" in career or "Cloud" in career else 65, 11), 40, 100))
            comm_score = int(np.clip(rng.normal(86 if "Product" in career or "UI" in career else 73, 10), 45, 100))
            gpa = round(float(np.clip(rng.normal(8.2, 0.9), 5.0, 10.0)), 2)
            rows.append({
                "skills_text": ", ".join(chosen_skills),
                "interests_text": ", ".join(chosen_interests),
                "math_score": math_score,
                "coding_score": coding_score,
                "communication_score": comm_score,
                "gpa": gpa,
                "career_track": career,
            })
        pd.DataFrame(rows).to_csv(career_path, index=False)

    cohort_path = DATA_DIR / "students_cohort.json"
    if not cohort_path.exists():
        sample_cohort = [
            {"id": "STU-1001", "name": "Aarav Sharma", "program": "B.E. Computer Engineering", "semester": 6, "gpa": 8.95, "attendance": 92, "study_hours": 20, "risk": "Low", "target_career": "AI / ML Engineer"},
            {"id": "STU-1002", "name": "Ananya Deshmukh", "program": "B.E. AI & Data Science", "semester": 4, "gpa": 8.60, "attendance": 88, "study_hours": 17, "risk": "Low", "target_career": "Data Scientist"},
            {"id": "STU-1003", "name": "Rohan Kulkarni", "program": "B.E. Information Technology", "semester": 5, "gpa": 6.20, "attendance": 66, "study_hours": 9, "risk": "High", "target_career": "Full-Stack Developer"},
            {"id": "STU-1004", "name": "Priya Nair", "program": "B.Tech AI & Data Science", "semester": 6, "gpa": 9.42, "attendance": 95, "study_hours": 24, "risk": "Low", "target_career": "AI / ML Engineer"},
            {"id": "STU-1005", "name": "Sneha Joshi", "program": "B.E. E&TC Engineering", "semester": 6, "gpa": 7.35, "attendance": 77, "study_hours": 13, "risk": "Medium", "target_career": "Cybersecurity Analyst"},
            {"id": "STU-1006", "name": "Aditya Verma", "program": "B.E. Computer Engineering", "semester": 4, "gpa": 8.15, "attendance": 85, "study_hours": 15, "risk": "Low", "target_career": "UI / UX Engineer"},
            {"id": "STU-1007", "name": "Zara Patel", "program": "B.Tech Mechanical Engineering", "semester": 3, "gpa": 7.10, "attendance": 74, "study_hours": 11, "risk": "High", "target_career": "Product Manager (Tech)"},
            {"id": "STU-1008", "name": "Kabir Mehta", "program": "B.E. Cloud & DevOps", "semester": 7, "gpa": 6.05, "attendance": 61, "study_hours": 8, "risk": "High", "target_career": "Cloud & DevOps Engineer"},
        ]
        cohort_path.write_text(json.dumps(sample_cohort, indent=2), encoding="utf-8")

    programs_path = DATA_DIR / "admissions_programs.json"
    if not programs_path.exists():
        programs = [
            {
                "id": "be-honors-ai",
                "name": "B.E. / B.Tech Honors in AI & Data Science",
                "university": "In-College Departmental Honors Track",
                "min_gpa": 7.5,
                "min_test_score": 70,
                "acceptance_rate": 0.55,
                "required_skills": ["python", "statistics", "machine learning", "sql"],
                "tuition": "In-College Track",
            },
            {
                "id": "mtech-ai",
                "name": "M.Tech in Artificial Intelligence & ML",
                "university": "IIT / NIT / COEP via GATE",
                "min_gpa": 7.8,
                "min_test_score": 90,
                "acceptance_rate": 0.24,
                "required_skills": ["python", "linear algebra", "machine learning", "statistics"],
                "tuition": "₹95,000 / yr",
            },
            {
                "id": "mtech-cloud",
                "name": "M.Tech in Cloud & Cybersecurity Systems",
                "university": "IIIT / Autonomous Institute via GATE",
                "min_gpa": 7.2,
                "min_test_score": 82,
                "acceptance_rate": 0.38,
                "required_skills": ["networking", "linux", "security", "python"],
                "tuition": "₹1,60,000 / yr",
            },
            {
                "id": "pgdm-tech",
                "name": "MBA / PGDM in Tech & Product Management",
                "university": "IIM / JBIMS / Top B-School via CAT/CET",
                "min_gpa": 7.4,
                "min_test_score": 85,
                "acceptance_rate": 0.29,
                "required_skills": ["product strategy", "analytics", "communication", "leadership"],
                "tuition": "₹4,50,000 / yr",
            },
            {
                "id": "ms-cs-global",
                "name": "M.S. in Computer Science (Global Track)",
                "university": "International Research Universities",
                "min_gpa": 8.0,
                "min_test_score": 86,
                "acceptance_rate": 0.30,
                "required_skills": ["algorithms", "python", "research", "machine learning"],
                "tuition": "₹18,00,000 / yr",
            },
        ]
        programs_path.write_text(json.dumps(programs, indent=2), encoding="utf-8")


class MLEngine:
    """Singleton ML engine holding trained scikit-learn models and datasets."""

    def __init__(self) -> None:
        ensure_datasets()
        self.perf_features = [
            "attendance_rate",
            "study_hours_per_week",
            "previous_gpa",
            "assignment_completion",
            "quiz_avg",
            "tutoring_sessions",
        ]
        self._train_performance_models()
        self._train_career_model()

    def _train_performance_models(self) -> None:
        df = pd.read_csv(DATA_DIR / "student_performance_dataset.csv")
        X = df[self.perf_features]
        y_reg = df["final_score"]
        y_cls = df["risk_level"]

        X_train, X_test, y_reg_train, y_reg_test, y_cls_train, y_cls_test = train_test_split(
            X, y_reg, y_cls, test_size=0.2, random_state=42
        )

        self.perf_reg = RandomForestRegressor(n_estimators=120, max_depth=10, random_state=42)
        self.perf_reg.fit(X_train, y_reg_train)
        reg_preds = self.perf_reg.predict(X_test)

        self.perf_cls = RandomForestClassifier(n_estimators=120, max_depth=10, random_state=42)
        self.perf_cls.fit(X_train, y_cls_train)
        cls_preds = self.perf_cls.predict(X_test)

        self.perf_metrics = {
            "dataset_rows": len(df),
            "r2_score": round(float(r2_score(y_reg_test, reg_preds)), 4),
            "mae": round(float(mean_absolute_error(y_reg_test, reg_preds)), 2),
            "risk_accuracy": round(float(accuracy_score(y_cls_test, cls_preds)), 4),
            "feature_importances": {
                feat: round(float(imp), 4)
                for feat, imp in zip(self.perf_features, self.perf_reg.feature_importances_)
            },
        }

    def _train_career_model(self) -> None:
        df = pd.read_csv(DATA_DIR / "career_dataset.csv")
        df["combined_text"] = df["skills_text"] + " " + df["interests_text"]
        self.career_tfidf = TfidfVectorizer(ngram_range=(1, 2), max_features=300)
        X_text = self.career_tfidf.fit_transform(df["combined_text"]).toarray()
        X_num = df[["math_score", "coding_score", "communication_score", "gpa"]].values
        X = np.hstack([X_text, X_num])
        y = df["career_track"]

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        self.career_cls = RandomForestClassifier(n_estimators=150, random_state=42)
        self.career_cls.fit(X_train, y_train)
        preds = self.career_cls.predict(X_test)

        self.career_metrics = {
            "dataset_rows": len(df),
            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
            "num_tracks": len(CAREER_PROFILES),
        }

    def predict_performance(self, payload: dict[str, float]) -> dict[str, Any]:
        row = pd.DataFrame([{k: payload[k] for k in self.perf_features}])
        predicted_score = float(np.clip(self.perf_reg.predict(row)[0], 0, 100))
        predicted_gpa = round(float(np.clip((predicted_score / 100.0) * 10.0, 4.0, 10.0)), 2)
        risk_probs = self.perf_cls.predict_proba(row)[0]
        classes = list(self.perf_cls.classes_)
        risk_level = classes[int(np.argmax(risk_probs))]

        recommendations = []
        if payload["attendance_rate"] < 75:
            recommendations.append("Attendance is below the 75% university threshold — high risk of defaulter detention.")
        elif payload["attendance_rate"] < 82:
            recommendations.append("Keep attendance comfortably above 80% to maintain a safe margin over the 75% rule.")
        if payload["study_hours_per_week"] < 14:
            recommendations.append("Add 4–6 structured self-study hours per week for End-Sem and practical prep.")
        if payload["assignment_completion"] < 85:
            recommendations.append("Complete lab journals and term-work submissions on time; internals strongly impact SGPA.")
        if payload["quiz_avg"] < 75:
            recommendations.append("Attend 1–2 weekly PTG mentor/remedial sessions on weak unit-test topics.")
        if not recommendations:
            recommendations.append("Strong academic trajectory! Maintain your study cadence and focus on T&P placement projects.")

        return {
            "predicted_score": round(predicted_score, 1),
            "predicted_gpa": predicted_gpa,
            "risk_level": risk_level,
            "risk_probabilities": {c: round(float(p), 3) for c, p in zip(classes, risk_probs)},
            "recommendations": recommendations,
            "feature_importances": self.perf_metrics["feature_importances"],
        }

    def recommend_careers(
        self,
        skills: list[str],
        interests: list[str],
        math_score: float,
        coding_score: float,
        communication_score: float,
        gpa: float,
    ) -> list[dict[str, Any]]:
        combined = ", ".join(skills + interests)
        vec_text = self.career_tfidf.transform([combined]).toarray()
        vec_num = np.array([[math_score, coding_score, communication_score, gpa]])
        X_in = np.hstack([vec_text, vec_num])

        probs = self.career_cls.predict_proba(X_in)[0]
        classes = list(self.career_cls.classes_)
        alias_to_canonical = {
            "sklearn": "scikit-learn",
            "scikit learn": "scikit-learn",
            "ml": "machine learning",
            "dl": "deep learning",
            "reactjs": "react",
            "nextjs": "next.js",
            "nodejs": "node.js",
            "postgres": "postgresql",
            "k8s": "kubernetes",
            "tailwindcss": "tailwind",
            "cicd": "ci/cd",
            "rest apis": "rest api",
            "restful": "rest api",
        }
        user_skills_lower = {
            alias_to_canonical.get(s.strip().lower(), s.strip().lower())
            for s in skills
            if s.strip()
        }

        # Blend RF probability, direct skill overlap, and aptitude + CGPA alignment
        results = []
        for idx, track in enumerate(classes):
            prof = CAREER_PROFILES[track]
            req_skills = set(prof["skills"])
            matched = sorted(user_skills_lower & req_skills)
            missing = sorted(req_skills - user_skills_lower)
            overlap_ratio = len(matched) / max(len(req_skills), 1)

            w_math, w_code, w_comm = prof["aptitude_weights"]
            aptitude_score = (
                w_math * math_score + w_code * coding_score + w_comm * communication_score
            ) / 100.0
            cgpa_eligible = gpa >= prof["min_cgpa"]
            cgpa_factor = min(1.0, gpa / max(prof["min_cgpa"], 1.0))

            fit_score = round(
                min(
                    99.0,
                    (
                        0.45 * float(probs[idx])
                        + 0.35 * overlap_ratio
                        + 0.15 * aptitude_score
                        + 0.05 * cgpa_factor
                    )
                    * 100,
                ),
                1,
            )

            reasons = [
                f"{len(matched)}/{len(req_skills)} core skills matched",
                f"Aptitude index {round(aptitude_score * 100)}%",
                (
                    f"Meets {prof['min_cgpa']}+ CGPA cutoff"
                    if cgpa_eligible
                    else f"Target CGPA {prof['min_cgpa']}+ for top drives"
                ),
            ]

            results.append({
                "career_track": track,
                "fit_score": fit_score,
                "ml_probability": round(float(probs[idx]), 3),
                "matched_skills": matched,
                "missing_skills": missing[:6],
                "fresher_salary": prof["fresher_salary"],
                "avg_salary": prof["avg_salary"],
                "demand_growth": prof["demand_growth"],
                "min_cgpa": prof["min_cgpa"],
                "cgpa_eligible": cgpa_eligible,
                "top_recruiters": prof["top_recruiters"],
                "match_reasons": reasons,
                "description": prof["description"],
            })

        results.sort(key=lambda x: x["fit_score"], reverse=True)
        return results[:4]

    def analyze_resume(self, resume_text: str, target_role: str) -> dict[str, Any]:
        text_lower = resume_text.lower()
        words = re.findall(r"[a-zA-Z0-9+#./-]+", text_lower)
        word_count = len(words)

        role_info = CAREER_PROFILES.get(target_role, CAREER_PROFILES["AI / ML Engineer"])
        target_skills = role_info["skills"]

        skill_aliases: dict[str, list[str]] = {
            "scikit-learn": ["scikit-learn", "scikit learn", "sklearn"],
            "machine learning": ["machine learning", "ml"],
            "deep learning": ["deep learning", "dl", "neural network", "neural networks"],
            "nlp": ["nlp", "natural language processing"],
            "mlops": ["mlops", "ml ops", "model deployment", "mlflow"],
            "next.js": ["next.js", "nextjs", "next js"],
            "node.js": ["node.js", "nodejs", "node js"],
            "react": ["react", "reactjs", "react.js"],
            "postgresql": ["postgresql", "postgres", "psql"],
            "rest api": ["rest api", "rest apis", "restful", "fastapi", "express"],
            "tailwind": ["tailwind", "tailwindcss", "tailwind css"],
            "ci/cd": ["ci/cd", "cicd", "github actions", "jenkins"],
            "kubernetes": ["kubernetes", "k8s"],
            "a/b testing": ["a/b testing", "ab testing", "split testing"],
            "data visualization": ["data visualization", "matplotlib", "seaborn", "plotly", "power bi"],
            "financial modeling": ["financial modeling", "valuation", "dcf"],
            "user research": ["user research", "usability testing", "user interviews"],
        }

        def _has_term(term: str) -> bool:
            if term == "r":
                # Avoid false positives from initials (e.g., "R. Sharma") or PDF line wraps:
                # match explicit R language phrases or standalone uppercase "R" in skill lists.
                if re.search(
                    r"\b(?:r\s+programming|r\s+language|rstudio|r\s+studio|tidyverse|ggplot2)\b",
                    text_lower,
                ):
                    return True
                return bool(
                    re.search(
                        r"(?:^|[,;/|\n•]\s*)R(?:\s*(?:[,;/|\n•]|$))",
                        resume_text,
                        flags=re.MULTILINE,
                    )
                )

            candidates = skill_aliases.get(term, [term])
            for cand in candidates:
                pattern = rf"(?<![a-z0-9]){re.escape(cand)}(?![a-z0-9])"
                if re.search(pattern, text_lower):
                    return True
            return False

        matched_skills = [s for s in target_skills if _has_term(s)]
        missing_skills = [s for s in target_skills if s not in matched_skills]

        # Focused TF-IDF semantic similarity on matched domain terms + role profile
        ideal_doc = " ".join(target_skills + role_info["interests"])
        resume_domain_tokens = " ".join(matched_skills + [w for w in words if len(w) > 2])
        tfidf = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
        mat = tfidf.fit_transform([resume_domain_tokens, ideal_doc])
        raw_sim = float(cosine_similarity(mat[0:1], mat[1:2])[0][0])

        skill_ratio = len(matched_skills) / max(len(target_skills), 1)
        semantic_match_pct = round(min(100.0, (0.65 * skill_ratio + 0.35 * min(1.0, raw_sim * 1.8)) * 100), 1)

        # Structural & impact checks (Indian & global resume conventions)
        sections_found = {
            "Summary / Objective": any(k in text_lower for k in ["summary", "objective", "profile", "about"]),
            "Education": any(k in text_lower for k in ["education", "university", "college", "institute", "b.tech", "b.e", "b.s.", "m.tech", "m.s.", "cgpa", "sgpa", "gpa", "degree"]),
            "Experience / Internships": any(k in text_lower for k in ["experience", "intern", "internship", "engineer", "developer", "work"]),
            "Projects": "project" in text_lower,
            "Skills": any(k in text_lower for k in ["skill", "technologies", "tech stack", "tools"]),
        }
        section_score = sum(sections_found.values()) / len(sections_found)

        metric_matches = re.findall(
            r"(?:₹|\$)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:lpa|k|m|cr|lakh))?|\b\d+(?:\.\d+)?%|\b\d[\d,]*(?:\.\d+)?\s?(?:x|ms|s|sec|hrs|hours)\b|\b\d[\d,]*(?:\.\d+)?\+\s*(?:users|requests|students|clients|customers|records|projects)?",
            text_lower,
        )
        quantified_metrics = len(metric_matches)
        action_verbs_used = sorted({w for w in words if w in ACTION_VERBS})

        impact_score = min(1.0, (quantified_metrics / 3.0) * 0.6 + (len(action_verbs_used) / 4.0) * 0.4)
        ats_score = round(
            min(
                100.0,
                (
                    0.45 * skill_ratio
                    + 0.25 * section_score
                    + 0.20 * impact_score
                    + 0.10 * (semantic_match_pct / 100.0)
                )
                * 100,
            ),
            1,
        )

        suggestions = []
        if missing_skills:
            suggestions.append(f"Add missing high-impact keywords for {target_role}: {', '.join(missing_skills[:5])}.")
        if quantified_metrics < 2:
            suggestions.append("Quantify achievements with numbers (e.g., 'Improved accuracy by 14%' or 'Served 12,000+ requests').")
        if len(action_verbs_used) < 4:
            suggestions.append("Start bullet points with strong action verbs such as Architected, Engineered, Optimized, or Delivered.")
        for sec, present in sections_found.items():
            if not present:
                suggestions.append(f"Include a dedicated '{sec}' section for cleaner ATS parsing.")
        if word_count < 120:
            suggestions.append("Expand project descriptions with architecture, tools, and measurable outcomes (aim for 250–600 words).")

        return {
            "target_role": target_role,
            "ats_score": ats_score,
            "word_count": word_count,
            "semantic_match_pct": semantic_match_pct,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "sections_found": sections_found,
            "quantified_metrics_count": quantified_metrics,
            "action_verbs_used": action_verbs_used[:10],
            "suggestions": suggestions or ["100% ATS & role alignment! Ready for technical recruiter and campus placement screening."],
        }

    def generate_learning_path(
        self, target_role: str, current_skills: list[str], hours_per_week: int
    ) -> dict[str, Any]:
        role_info = CAREER_PROFILES.get(target_role, CAREER_PROFILES["AI / ML Engineer"])
        current_set = {s.strip().lower() for s in current_skills if s.strip()}
        missing = [s for s in role_info["skills"] if s not in current_set]
        if not missing:
            missing = role_info["skills"][:4]

        weeks = []
        for i, skill in enumerate(missing[:6], start=1):
            res = SKILL_RESOURCES.get(
                skill,
                {"title": f"Applied {skill.title()} Foundations", "platform": "Coursera / Official Docs", "hours": "14h"},
            )
            weeks.append({
                "week": i,
                "focus_skill": skill.title(),
                "module_title": res["title"],
                "platform": res["platform"],
                "estimated_hours": res["hours"],
                "milestone": f"Build and push a mini-project demonstrating {skill.title()} in a GitHub portfolio.",
            })

        total_hours = sum(int(w["estimated_hours"].replace("h", "")) for w in weeks)
        estimated_weeks = max(len(weeks), math.ceil(total_hours / max(hours_per_week, 1)))

        return {
            "target_role": target_role,
            "already_mastered": sorted(current_set & set(role_info["skills"])),
            "skills_to_learn": [s.title() for s in missing[:6]],
            "total_estimated_hours": total_hours,
            "estimated_completion_weeks": estimated_weeks,
            "roadmap": weeks,
        }

    def evaluate_admission(
        self, gpa: float, test_score: int, skills: list[str], essays_strength: int, extracurriculars: int
    ) -> list[dict[str, Any]]:
        programs = json.loads((DATA_DIR / "admissions_programs.json").read_text(encoding="utf-8"))
        user_skills = {s.strip().lower() for s in skills if s.strip()}
        evaluated = []

        for prog in programs:
            gpa_delta = (gpa - prog["min_gpa"]) * 0.85
            test_delta = (test_score - prog["min_test_score"]) / 10.0
            req = set(prog["required_skills"])
            skill_overlap = len(user_skills & req) / max(len(req), 1)
            bonus = (essays_strength - 3) * 0.25 + (extracurriculars - 3) * 0.15 + skill_overlap * 1.1
            logit = -0.2 + gpa_delta + test_delta + bonus + math.log(prog["acceptance_rate"] / (1 - prog["acceptance_rate"])) * 0.4
            prob = 1.0 / (1.0 + math.exp(-logit))
            prob_pct = round(min(96.0, max(6.0, prob * 100)), 1)

            tier = "Safe" if prob_pct >= 70 else ("Target" if prob_pct >= 42 else "Reach")
            missing_reqs = sorted(req - user_skills)

            evaluated.append({
                "program_id": prog["id"],
                "program_name": prog["name"],
                "university": prog["university"],
                "tuition": prog["tuition"],
                "admission_probability": prob_pct,
                "tier": tier,
                "missing_prerequisites": missing_reqs,
                "action_item": (
                    f"Build prerequisites ({', '.join(missing_reqs)}) before GATE / CAT / Honors registration."
                    if missing_reqs
                    else "Strong fit! You meet core eligibility for this PG / Honors track."
                ),
            })

        evaluated.sort(key=lambda x: x["admission_probability"], reverse=True)
        return evaluated

    def get_interview_questions(self, role: str) -> list[dict[str, Any]]:
        bank: dict[str, list[dict[str, Any]]] = {
            "AI / ML Engineer": [
                {
                    "id": "aiml-1",
                    "type": "Technical",
                    "question": "How do you diagnose and fix high variance (overfitting) in a tree-based or neural network model?",
                    "key_concepts": ["regularization", "cross-validation", "dropout", "early stopping", "more data", "pruning", "hyperparameter"],
                },
                {
                    "id": "aiml-2",
                    "type": "System Design",
                    "question": "How would you design a low-latency RAG pipeline for 1M academic documents?",
                    "key_concepts": ["chunking", "embeddings", "vector database", "reranking", "caching", "latency", "evaluation"],
                },
                {
                    "id": "aiml-3",
                    "type": "Behavioral",
                    "question": "Describe a time an ML model underperformed in production and how you resolved it.",
                    "key_concepts": ["data drift", "monitoring", "root cause", "metrics", "retraining", "impact", "stakeholder"],
                },
            ],
            "Full-Stack Developer": [
                {
                    "id": "fs-1",
                    "type": "Technical",
                    "question": "Explain how you optimize a slow React/Next.js dashboard backed by a PostgreSQL API.",
                    "key_concepts": ["indexing", "caching", "pagination", "memoization", "ssr", "n+1", "bundle"],
                },
                {
                    "id": "fs-2",
                    "type": "System Design",
                    "question": "How would you design authentication and role-based access control for a multi-tenant education platform?",
                    "key_concepts": ["jwt", "oauth", "rbac", "middleware", "refresh token", "encryption", "session"],
                },
                {
                    "id": "fs-3",
                    "type": "Behavioral",
                    "question": "Tell me about a challenging bug you debugged across frontend and backend.",
                    "key_concepts": ["logs", "reproduce", "network", "root cause", "fix", "tests", "learned"],
                },
            ],
            "Data Scientist": [
                {
                    "id": "ds-1",
                    "type": "Technical",
                    "question": "When would you choose precision-recall AUC over ROC AUC, and how do you handle class imbalance?",
                    "key_concepts": ["imbalanced", "false positives", "smote", "class weights", "threshold", "precision", "recall"],
                },
                {
                    "id": "ds-2",
                    "type": "Experimentation",
                    "question": "How do you design and analyze an A/B test for a new student recommendation feature?",
                    "key_concepts": ["hypothesis", "sample size", "power", "randomization", "p-value", "guardrail", "novelty"],
                },
            ],
            "Cloud & DevOps Engineer": [
                {
                    "id": "cloud-1",
                    "type": "Technical",
                    "question": "How do you design zero-downtime deployments and health checks for containerized microservices?",
                    "key_concepts": ["readiness", "liveness", "rolling update", "blue-green", "rollback", "load balancer", "graceful shutdown"],
                },
                {
                    "id": "cloud-2",
                    "type": "System Design",
                    "question": "How would you optimize Docker image size and cold-start latency for a serverless container?",
                    "key_concepts": ["multi-stage", "alpine", "slim", "caching", "layer", "concurrency", "cpu"],
                },
            ],
            "Cybersecurity Analyst": [
                {
                    "id": "sec-1",
                    "type": "Technical",
                    "question": "How do you detect and mitigate SQL injection and broken access control (OWASP Top 10) in REST APIs?",
                    "key_concepts": ["parameterized", "rbac", "validation", "least privilege", "audit", "waf", "token"],
                },
                {
                    "id": "sec-2",
                    "type": "Incident Response",
                    "question": "Walk through your incident response steps when a SIEM alert flags anomalous API data exfiltration.",
                    "key_concepts": ["triage", "contain", "isolate", "logs", "forensics", "remediate", "post-mortem"],
                },
            ],
            "Product Manager (Tech)": [
                {
                    "id": "pm-1",
                    "type": "Product Strategy",
                    "question": "How do you prioritize features between student retention improvements and new AI career tools?",
                    "key_concepts": ["rice", "impact", "reach", "retention", "north star", "metrics", "user research"],
                },
                {
                    "id": "pm-2",
                    "type": "Analytics",
                    "question": "Which metrics would you track to measure the success of an AI Resume Analyzer?",
                    "key_concepts": ["activation", "conversion", "retention", "ats", "interview rate", "nps", "funnel"],
                },
            ],
            "UI / UX Engineer": [
                {
                    "id": "ux-1",
                    "type": "Technical",
                    "question": "How do you ensure WCAG accessibility and responsive performance in a data-heavy dashboard?",
                    "key_concepts": ["aria", "contrast", "keyboard", "semantic", "responsive", "lazy", "focus"],
                },
                {
                    "id": "ux-2",
                    "type": "Design Systems",
                    "question": "How do you structure reusable design tokens and component variants across React and Tailwind?",
                    "key_concepts": ["tokens", "consistency", "variants", "props", "typography", "spacing", "reusable"],
                },
            ],
            "Quantitative / FinTech Analyst": [
                {
                    "id": "qf-1",
                    "type": "Technical",
                    "question": "How do you prevent look-ahead bias and overfitting when backtesting a time-series model?",
                    "key_concepts": ["walk-forward", "stationarity", "data leakage", "out-of-sample", "sharpe", "regularization", "cross-validation"],
                },
                {
                    "id": "qf-2",
                    "type": "Risk Modeling",
                    "question": "Compare Value at Risk (VaR) and Expected Shortfall for tail-risk measurement.",
                    "key_concepts": ["tail risk", "quantile", "expected shortfall", "cvar", "volatility", "distribution", "stress test"],
                },
            ],
        }
        return bank.get(role, bank["AI / ML Engineer"])

    def evaluate_interview_answer(
        self, role: str, question_id: str, answer_text: str
    ) -> dict[str, Any]:
        questions = self.get_interview_questions(role)
        q_obj = next((q for q in questions if q["id"] == question_id), questions[0])
        ans_lower = answer_text.lower()
        words = ans_lower.split()

        covered = [kw for kw in q_obj["key_concepts"] if kw in ans_lower]
        missing = [kw for kw in q_obj["key_concepts"] if kw not in ans_lower]

        concept_score = len(covered) / max(len(q_obj["key_concepts"]), 1)
        depth_score = min(1.0, len(words) / 70.0)
        structure_bonus = 0.12 if any(k in ans_lower for k in ["first", "second", "for example", "result", "impact", "because"]) else 0.0
        overall = round(min(10.0, (0.60 * concept_score + 0.28 * depth_score + structure_bonus) * 10), 1)

        feedback = []
        if covered:
            feedback.append(f"Good coverage of key concepts: {', '.join(covered)}.")
        if missing:
            feedback.append(f"Consider incorporating: {', '.join(missing[:4])}.")
        if len(words) < 35:
            feedback.append("Elaborate with a concrete example or trade-off to strengthen depth.")

        return {
            "question_id": q_obj["id"],
            "score_out_of_10": overall,
            "covered_concepts": covered,
            "missing_concepts": missing,
            "word_count": len(words),
            "feedback": feedback,
        }


ml_engine = MLEngine()
