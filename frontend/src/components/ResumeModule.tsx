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
  extracted_text?: string;
}

const SAMPLE_RESUMES: { label: string; role: string; text: string }[] = [
  {
    label: "Strong ML Intern",
    role: "AI / ML Engineer",
    text: `SUMMARY
Final-year B.E. AI & Data Science student specializing in Machine Learning, Deep Learning, NLP, and MLOps pipelines.

EDUCATION
B.E. in Artificial Intelligence & Data Science, 2026 | CGPA: 8.95/10.0

EXPERIENCE
AI Engineering Intern - TechNova Labs
- Engineered a Python, PyTorch, and Transformers NLP pipeline that improved classification accuracy by 14% and reduced inference latency by 35%.
- Built and deployed FastAPI microservices with Docker and MLOps monitoring serving 12,000+ student requests daily.

PROJECTS
Smart Campus Placement & Risk Engine
- Architected predictive models using TensorFlow, scikit-learn, SQL, and Git version control.

SKILLS
Python, PyTorch, TensorFlow, scikit-learn, Machine Learning, Deep Learning, NLP, Transformers, Docker, MLOps, SQL, Git`,
  },
  {
    label: "Full-Stack Dev",
    role: "Full-Stack Developer",
    text: `SUMMARY
Full-Stack Engineering student experienced in React, Next.js, TypeScript, Node.js, Python, and FastAPI.

EDUCATION
B.E. in Computer Engineering, 2026 | CGPA: 8.55/10.0

EXPERIENCE
Web Developer Intern - CloudCart
- Architected Next.js, React, and Tailwind dashboards reducing page load time by 42% for 8,500+ users.
- Developed PostgreSQL, Node.js, and FastAPI REST API microservices with Docker and Git.

PROJECTS
Campus Placement Portal
- Built role-based dashboards in TypeScript, JavaScript, and Python.

SKILLS
TypeScript, JavaScript, React, Next.js, Node.js, Python, FastAPI, PostgreSQL, REST API, Docker, Tailwind, Git`,
  },
  {
    label: "Needs Improvement",
    role: "Data Scientist",
    text: `OBJECTIVE
Looking for a job in data science.

EDUCATION
Engineering student 2026.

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
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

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
    setUploadError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("target_role", targetRole);
      const data = await apiUpload<ResumeResult>("/api/resume/upload", form);
      if (data.extracted_text) {
        setResumeText(data.extracted_text);
      }
      setUploadedFileName(file.name);
      setResult(data);
    } catch {
      setUploadError("Could not extract text from that file. Please upload a text-based PDF or TXT resume.");
    } finally {
      setLoading(false);
      e.target.value = "";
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
          className="glass-card space-y-4 rounded-2xl p-5 lg:col-span-6"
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
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-600">Resume Content</label>
              {uploadedFileName && (
                <span className="rounded-full bg-[#CAD3FF]/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0037B0]">
                  Loaded: {uploadedFileName}
                </span>
              )}
            </div>
            {uploadError && (
              <p className="mt-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700">
                {uploadError}
              </p>
            )}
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,55,176,0.4)] hover:from-[#002B8C] hover:to-[#1E40AF] active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-6">
          {result ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="glass-card flex items-center gap-2.5 rounded-2xl p-3.5">
                  <svg className="h-12 w-12 -rotate-90 shrink-0" viewBox="0 0 88 88">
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
                      stroke={score >= 75 ? "#006A61" : score >= 50 ? "#0037B0" : "#B45309"}
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <div>
                    <span className="text-[11px] font-medium text-[#434655]">ATS Score</span>
                    <p className="font-display text-xl sm:text-2xl font-bold whitespace-nowrap text-[#0F172A]">
                      {result.ats_score}%
                    </p>
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <span className="text-xs text-[#434655]">Semantic Match</span>
                  <p className="font-display mt-1 text-2xl sm:text-3xl font-bold whitespace-nowrap text-[#0F172A]">
                    {result.semantic_match_pct}%
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <span className="text-xs text-[#434655]">Metrics Found</span>
                  <p className="font-display mt-1 text-2xl sm:text-3xl font-bold text-[#006A61]">
                    {result.quantified_metrics_count}
                  </p>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-3">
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

              <div className="glass-card rounded-2xl p-5">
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

              <div className="glass-card rounded-2xl p-5">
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
