"use client";

import React, { useState } from "react";
import { Briefcase, TrendingUp, DollarSign } from "lucide-react";
import { apiPost } from "@/lib/api";

interface CareerMatch {
  career_track: string;
  fit_score: number;
  ml_probability: number;
  matched_skills: string[];
  missing_skills: string[];
  avg_salary: string;
  demand_growth: string;
  description: string;
}

export default function CareerModule() {
  const [skillsText, setSkillsText] = useState("python, scikit-learn, sql, pandas, docker");
  const [interestsText, setInterestsText] = useState("artificial intelligence, models, analytics");
  const [mathScore, setMathScore] = useState(86);
  const [codingScore, setCodingScore] = useState(88);
  const [commScore, setCommScore] = useState(78);
  const [gpa, setGpa] = useState(3.6);
  const [matches, setMatches] = useState<CareerMatch[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiPost<{ recommendations: CareerMatch[] }>("/api/career/recommend", {
        skills: skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        interests: interestsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        math_score: mathScore,
        coding_score: codingScore,
        communication_score: commScore,
        gpa,
      });
      setMatches(data.recommendations);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
          <Briefcase className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Career Recommendation Engine</h2>
          <p className="text-sm text-slate-500">
            TF-IDF + Random Forest multi-class classifier matching your profile to high-growth tracks.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleRecommend}
        className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 lg:grid-cols-4"
      >
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-600">
            Technical Skills (comma-separated)
          </label>
          <input
            type="text"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-600">
            Career Interests (comma-separated)
          </label>
          <input
            type="text"
            value={interestsText}
            onChange={(e) => setInterestsText(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="flex justify-between text-xs font-semibold text-slate-600">
            <span>Math Aptitude</span>
            <span className="text-indigo-600">{mathScore}</span>
          </label>
          <input
            type="range"
            min="40"
            max="100"
            value={mathScore}
            onChange={(e) => setMathScore(Number(e.target.value))}
            className="mt-1.5 w-full accent-indigo-600"
          />
        </div>

        <div>
          <label className="flex justify-between text-xs font-semibold text-slate-600">
            <span>Coding Aptitude</span>
            <span className="text-indigo-600">{codingScore}</span>
          </label>
          <input
            type="range"
            min="40"
            max="100"
            value={codingScore}
            onChange={(e) => setCodingScore(Number(e.target.value))}
            className="mt-1.5 w-full accent-indigo-600"
          />
        </div>

        <div>
          <label className="flex justify-between text-xs font-semibold text-slate-600">
            <span>Communication</span>
            <span className="text-indigo-600">{commScore}</span>
          </label>
          <input
            type="range"
            min="40"
            max="100"
            value={commScore}
            onChange={(e) => setCommScore(Number(e.target.value))}
            className="mt-1.5 w-full accent-indigo-600"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-700 disabled:opacity-50 transition cursor-pointer"
          >
            {loading ? "Matching..." : "Find Best Career Tracks"}
          </button>
        </div>
      </form>

      {matches && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {matches.map((m, i) => (
            <div
              key={m.career_track}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    Rank #{i + 1} Match
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{m.career_track}</h3>
                </div>
                <span className="rounded-xl bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">
                  {m.fit_score}% Fit
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-600">{m.description}</p>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-medium">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-600" /> {m.avg_salary}
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <TrendingUp className="h-3.5 w-3.5 text-blue-600" /> {m.demand_growth}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {m.matched_skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                    >
                      ✓ {s}
                    </span>
                  ))}
                  {m.missing_skills.slice(0, 4).map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      + {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
