"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Activity, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { apiPost } from "@/lib/api";

interface PerfResult {
  predicted_score: number;
  predicted_gpa: number;
  risk_level: "Low" | "Medium" | "High";
  risk_probabilities: Record<string, number>;
  recommendations: string[];
  feature_importances: Record<string, number>;
}

const PRESETS = [
  { label: "Topper (9+ CGPA)", att: 94, hrs: 22, gpa: 9.2, assign: 96, quiz: 91, tut: 1 },
  { label: "Borderline (75% Att)", att: 75, hrs: 12, gpa: 7.2, assign: 75, quiz: 70, tut: 1 },
  { label: "Defaulter Alert (<75%)", att: 62, hrs: 6, gpa: 5.8, assign: 55, quiz: 52, tut: 0 },
];

export default function PerformanceModule() {
  const [attendance, setAttendance] = useState(86);
  const [studyHours, setStudyHours] = useState(16);
  const [prevGpa, setPrevGpa] = useState(7.8);
  const [assignments, setAssignments] = useState(88);
  const [quizAvg, setQuizAvg] = useState(80);
  const [tutoring, setTutoring] = useState(2);
  const [result, setResult] = useState<PerfResult | null>(null);
  const [loading, setLoading] = useState(false);

  const predict = useCallback(
    async (vals: {
      attendance_rate: number;
      study_hours_per_week: number;
      previous_gpa: number;
      assignment_completion: number;
      quiz_avg: number;
      tutoring_sessions: number;
    }) => {
      setLoading(true);
      try {
        const data = await apiPost<PerfResult>("/api/performance/predict", vals);
        setResult(data);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    predict({
      attendance_rate: 86,
      study_hours_per_week: 16,
      previous_gpa: 7.8,
      assignment_completion: 88,
      quiz_avg: 80,
      tutoring_sessions: 2,
    });
  }, [predict]);

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setAttendance(p.att);
    setStudyHours(p.hrs);
    setPrevGpa(p.gpa);
    setAssignments(p.assign);
    setQuizAvg(p.quiz);
    setTutoring(p.tut);
    predict({
      attendance_rate: p.att,
      study_hours_per_week: p.hrs,
      previous_gpa: p.gpa,
      assignment_completion: p.assign,
      quiz_avg: p.quiz,
      tutoring_sessions: p.tut,
    });
  };

  const runPrediction = async (e: React.FormEvent) => {
    e.preventDefault();
    await predict({
      attendance_rate: attendance,
      study_hours_per_week: studyHours,
      previous_gpa: prevGpa,
      assignment_completion: assignments,
      quiz_avg: quizAvg,
      tutoring_sessions: tutoring,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F172A]">Student Performance Prediction</h2>
            <p className="text-sm text-[#434655]">
              Predict End-Sem score, 10-point SGPA, and 75% attendance defaulter risk.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={runPrediction}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5"
        >
          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Attendance Rate</span>
              <span className="text-indigo-600">{attendance}%</span>
            </label>
            <input
              type="range"
              min="40"
              max="100"
              value={attendance}
              onChange={(e) => setAttendance(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Study Hours / Week</span>
              <span className="text-indigo-600">{studyHours} hrs</span>
            </label>
            <input
              type="range"
              min="2"
              max="35"
              value={studyHours}
              onChange={(e) => setStudyHours(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Previous CGPA (out of 10)</span>
              <span className="text-[#0037B0]">{prevGpa.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min="4.0"
              max="10.0"
              step="0.1"
              value={prevGpa}
              onChange={(e) => setPrevGpa(Number(e.target.value))}
              className="mt-1.5 w-full accent-[#0037B0]"
            />
          </div>

          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Term-Work / Lab Completion</span>
              <span className="text-[#0037B0]">{assignments}%</span>
            </label>
            <input
              type="range"
              min="30"
              max="100"
              value={assignments}
              onChange={(e) => setAssignments(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Quiz Average</span>
              <span className="text-indigo-600">{quizAvg}%</span>
            </label>
            <input
              type="range"
              min="35"
              max="100"
              value={quizAvg}
              onChange={(e) => setQuizAvg(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Tutoring Sessions / Month</span>
              <span className="text-indigo-600">{tutoring}</span>
            </label>
            <input
              type="range"
              min="0"
              max="8"
              value={tutoring}
              onChange={(e) => setTutoring(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,55,176,0.4)] hover:from-[#002B8C] hover:to-[#1E40AF] active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Predicting..." : "Predict Student Outcome"}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {result ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="glass-card rounded-2xl p-4">
                  <span className="text-xs font-medium text-[#434655]">Predicted Final Score</span>
                  <p className="font-display mt-1 text-3xl font-bold text-[#0F172A]">
                    {result.predicted_score}%
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <span className="text-xs font-medium text-[#434655]">Projected SGPA (10-pt)</span>
                  <p className="font-display mt-1 text-3xl font-bold text-[#0037B0]">
                    {result.predicted_gpa.toFixed(2)}
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <span className="text-xs font-medium text-[#434655]">Academic Risk Tier</span>
                  <p
                    className={`mt-1 text-2xl font-bold ${
                      result.risk_level === "Low"
                        ? "text-emerald-600"
                        : result.risk_level === "Medium"
                        ? "text-amber-600"
                        : "text-rose-600"
                    }`}
                  >
                    {result.risk_level} Risk
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-800">
                  Risk Tier Probability Distribution
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {(["Low", "Medium", "High"] as const).map((tier) => {
                    const prob = Math.round((result.risk_probabilities[tier] ?? 0) * 100);
                    const barColor =
                      tier === "Low"
                        ? "bg-emerald-500"
                        : tier === "Medium"
                        ? "bg-amber-400"
                        : "bg-rose-500";
                    return (
                      <div key={tier} className="rounded-lg bg-slate-50 p-2.5">
                        <div className="flex justify-between text-xs font-medium text-slate-600">
                          <span>{tier}</span>
                          <span className="font-bold text-slate-900">{prob}%</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full ${barColor} transition-all duration-500 ease-out`}
                            style={{ width: `${prob}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-800">
                  Model Feature Importances (Explainable AI)
                </h3>
                <div className="mt-3 space-y-2.5">
                  {Object.entries(result.feature_importances)
                    .sort((a, b) => b[1] - a[1])
                    .map(([feat, imp]) => (
                      <div key={feat}>
                        <div className="flex justify-between text-xs text-slate-600">
                          <span className="capitalize">{feat.replaceAll("_", " ")}</span>
                          <span className="font-semibold">{(imp * 100).toFixed(1)}%</span>
                        </div>
                        <div className="mt-1 h-2 w-full rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${Math.min(100, imp * 220)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-800">
                  Personalized Intervention Recommendations
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                  {result.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      {result.risk_level === "High" ? (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[300px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Loading Random Forest prediction...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
