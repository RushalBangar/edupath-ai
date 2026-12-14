"use client";

import React, { useState } from "react";
import { Activity, AlertCircle, CheckCircle2 } from "lucide-react";
import { apiPost } from "@/lib/api";

interface PerfResult {
  predicted_score: number;
  predicted_gpa: number;
  risk_level: "Low" | "Medium" | "High";
  risk_probabilities: Record<string, number>;
  recommendations: string[];
  feature_importances: Record<string, number>;
}

export default function PerformanceModule() {
  const [attendance, setAttendance] = useState(86);
  const [studyHours, setStudyHours] = useState(16);
  const [prevGpa, setPrevGpa] = useState(3.25);
  const [assignments, setAssignments] = useState(88);
  const [quizAvg, setQuizAvg] = useState(80);
  const [tutoring, setTutoring] = useState(2);
  const [result, setResult] = useState<PerfResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runPrediction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiPost<PerfResult>("/api/performance/predict", {
        attendance_rate: attendance,
        study_hours_per_week: studyHours,
        previous_gpa: prevGpa,
        assignment_completion: assignments,
        quiz_avg: quizAvg,
        tutoring_sessions: tutoring,
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
          <Activity className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Student Performance Prediction</h2>
          <p className="text-sm text-slate-500">
            Trained Random Forest Regressor & Classifier predicting final score, GPA, and risk tier.
          </p>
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
              <span>Previous GPA</span>
              <span className="text-indigo-600">{prevGpa.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min="1.5"
              max="4.0"
              step="0.05"
              value={prevGpa}
              onChange={(e) => setPrevGpa(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Assignment Completion</span>
              <span className="text-indigo-600">{assignments}%</span>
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
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-700 disabled:opacity-50 transition cursor-pointer"
          >
            {loading ? "Predicting..." : "Predict Student Outcome"}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {result ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <span className="text-xs font-medium text-slate-500">Predicted Final Score</span>
                  <p className="mt-1 text-3xl font-bold text-slate-900">
                    {result.predicted_score}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <span className="text-xs font-medium text-slate-500">Projected GPA</span>
                  <p className="mt-1 text-3xl font-bold text-indigo-600">
                    {result.predicted_gpa.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <span className="text-xs font-medium text-slate-500">Academic Risk Tier</span>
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
              Adjust the student academic parameters on the left and click{" "}
              <strong className="mx-1 text-slate-700">Predict Student Outcome</strong> to run the
              Random Forest ML models.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
