"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileSearch, CheckCircle2, XCircle, Upload, ArrowRight, Loader2 } from "lucide-react";
import { apiPost, apiUpload } from "@/lib/api";

interface ResumeResult {
  target_role: string;
  ats_score: number;
  word_count: number;
  semantic_match_pct: number;
  matched_skills: string[];
  missing_skills: string[];
  sections_found: Record<string, boolean>;
  quantified_metrics_count: number;
  action_verbs_used: string[];
  suggestions: string[];
}

const SAMPLE_RESUMES: { label: string; role: string; text: string }[] = [
  {
    label: "Strong ML Intern",
    role: "AI / ML Engineer",
    text: `SUMMARY
Computer Science senior passionate about Machine Learning and backend systems.

EDUCATION
B.Tech in Computer Science, 2026 | GPA: 3.75/4.0

EXPERIENCE
AI Engineering Intern - TechNova Labs
- Engineered a Python and PyTorch NLP pipeline that improved classification accuracy by 14% and reduced inference latency by 35%.
- Built REST APIs with FastAPI and Docker serving 12,000+ student requests daily.

PROJECTS
Smart Campus Assistant
- Implemented semantic search using scikit-learn, SQL, and Git version control.

SKILLS
Python, PyTorch, scikit-learn, Machine Learning, SQL, Docker, Git, FastAPI`,
  },
  {
    label: "Full-Stack Dev",
    role: "Full-Stack Developer",
    text: `SUMMARY
Full-Stack Software Engineer experienced in React, Next.js, TypeScript, and Node.js.

EDUCATION
B.S. in Software Engineering | GPA: 3.55/4.0

EXPERIENCE
Web Developer Intern - CloudCart
- Architected Next.js and Tailwind dashboards reducing page load time by 42% for 8,500+ users.
- Developed PostgreSQL and REST API microservices with Docker and Git CI/CD.

SKILLS
TypeScript, JavaScript, React, Next.js, Node.js, PostgreSQL, REST API, Docker, Tailwind, Git`,
  },
  {
    label: "Needs Improvement",
    role: "Data Scientist",
    text: `OBJECTIVE
Looking for a job in data science.

EDUCATION
College graduate 2026.

PROJECTS
Did a project on house prices using python and excel.`,
  },
];

export default function ResumeModule({
  roles,
  onSendToLearningPath,
}: {
  roles: string[];
  onSendToLearningPath?: (role: string, skills: string[]) => void;
}) {
  const [resumeText, setResumeText] = useState(SAMPLE_RESUMES[0].text);
  const [targetRole, setTargetRole] = useState(SAMPLE_RESUMES[0].role);
  const [result, setResult] = useState<ResumeResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = useCallback(async (text: string, role: string) => {
    setLoading(true);
    try {
      const data = await apiPost<ResumeResult>("/api/resume/analyze", {
        resume_text: text,
        target_role: role,
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runAnalysis(SAMPLE_RESUMES[0].text, SAMPLE_RESUMES[0].role);
  }, [runAnalysis]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAnalysis(resumeText, targetRole);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("target_role", targetRole);
      const data = await apiUpload<ResumeResult>("/api/resume/upload", form);
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const score = result?.ats_score ?? 0;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-100 p-2.5 text-violet-700">
            <FileSearch className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">AI Resume Analyzer</h2>
            <p className="text-sm text-slate-500">
              NLP & TF-IDF ATS compatibility scoring, skill-gap detection, and impact audit.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_RESUMES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setResumeText(s.text);
                setTargetRole(s.role);
                runAnalysis(s.text, s.role);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAnalyze}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-600">Target Role</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <label className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:mt-5">
              <Upload className="h-3.5 w-3.5" /> Upload PDF/TXT
              <input
                type="file"
                accept=".pdf,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600">Resume Content</label>
            <textarea
              rows={12}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 font-mono text-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-6">
          {result ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm min-w-0">
                  <svg className="h-14 w-14 -rotate-90 shrink-0" viewBox="0 0 88 88">
                    <circle
                      cx="44"
                      cy="44"
                      r={radius}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="8"
                    />
                    <circle
                      cx="44"
                      cy="44"
                      r={radius}
                      fill="none"
                      stroke={score >= 75 ? "#10b981" : score >= 50 ? "#4f46e5" : "#f59e0b"}
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-slate-500">ATS Score</span>
                    <p className="text-2xl font-bold text-slate-900 truncate">{result.ats_score}%</p>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <span className="text-xs text-slate-500">Semantic Match</span>
                  <p className="mt-1 text-3xl font-bold text-slate-900">
                    {result.semantic_match_pct}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <span className="text-xs text-slate-500">Metrics Found</span>
                  <p className="mt-1 text-3xl font-bold text-emerald-600">
                    {result.quantified_metrics_count}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">Keyword Coverage</h3>
                  {onSendToLearningPath && result.missing_skills.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSendToLearningPath(result.target_role, result.matched_skills)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      Build Learning Path <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div>
                  <span className="text-xs font-medium text-emerald-700">Matched Skills</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.matched_skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-xs font-medium text-rose-700">Missing Keywords</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.missing_skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-800"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-800">Section Completeness</h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                  {Object.entries(result.sections_found).map(([sec, ok]) => (
                    <div key={sec} className="flex items-center gap-1.5">
                      {ok ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-500" />
                      )}
                      <span className={ok ? "text-slate-700" : "text-rose-700"}>{sec}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-800">Actionable Improvements</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-600">
                  {result.suggestions.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[300px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Analyzing resume with NLP &amp; TF-IDF...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
