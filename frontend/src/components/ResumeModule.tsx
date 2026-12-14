"use client";

import React, { useState } from "react";
import { FileSearch, CheckCircle2, XCircle, Upload } from "lucide-react";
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

const SAMPLE_RESUME = `SUMMARY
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
Python, PyTorch, scikit-learn, Machine Learning, SQL, Docker, Git, FastAPI`;

export default function ResumeModule({ roles }: { roles: string[] }) {
  const [resumeText, setResumeText] = useState(SAMPLE_RESUME);
  const [targetRole, setTargetRole] = useState("AI / ML Engineer");
  const [result, setResult] = useState<ResumeResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiPost<ResumeResult>("/api/resume/analyze", {
        resume_text: resumeText,
        target_role: targetRole,
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="space-y-6">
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
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
              className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 font-mono text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-700 disabled:opacity-50 transition cursor-pointer"
          >
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-6">
          {result ? (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <span className="text-xs text-slate-500">ATS Score</span>
                  <p className="mt-1 text-3xl font-bold text-indigo-600">{result.ats_score}%</p>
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
                <h3 className="text-sm font-semibold text-slate-800">Keyword Coverage</h3>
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
              Paste your resume or upload a PDF/TXT file and click{" "}
              <strong className="mx-1 text-slate-700">Analyze Resume</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
