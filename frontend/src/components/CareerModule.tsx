"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  IndianRupee,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { apiPost } from "@/lib/api";

interface CareerMatch {
  career_track: string;
  fit_score: number;
  ml_probability: number;
  matched_skills: string[];
  missing_skills: string[];
  fresher_salary?: string;
  avg_salary: string;
  demand_growth: string;
  min_cgpa?: number;
  cgpa_eligible?: boolean;
  top_recruiters?: string[];
  match_reasons?: string[];
  description: string;
}

export default function CareerModule({
  onSelectTrack,
}: {
  onSelectTrack?: (role: string, skills: string[]) => void;
}) {
  const [skillsText, setSkillsText] = useState("python, scikit-learn, sql, pandas, docker");
  const [interestsText, setInterestsText] = useState("artificial intelligence, models, analytics");
  const [mathScore, setMathScore] = useState(86);
  const [codingScore, setCodingScore] = useState(88);
  const [commScore, setCommScore] = useState(78);
  const [gpa, setGpa] = useState(8.4);
  const [matches, setMatches] = useState<CareerMatch[] | null>(null);
  const [loading, setLoading] = useState(false);

  const runRecommend = useCallback(
    async (sk: string, intr: string, math: number, cod: number, comm: number, g: number) => {
      setLoading(true);
      try {
        const data = await apiPost<{ recommendations: CareerMatch[] }>("/api/career/recommend", {
          skills: sk
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          interests: intr
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          math_score: math,
          coding_score: cod,
          communication_score: comm,
          gpa: g,
        });
        setMatches(data.recommendations);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    runRecommend(
      "python, scikit-learn, sql, pandas, docker",
      "artificial intelligence, models, analytics",
      86,
      88,
      78,
      8.4
    );
  }, [runRecommend]);

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    await runRecommend(skillsText, interestsText, mathScore, codingScore, commScore, gpa);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#86F2E4]/70 p-2.5 text-[#005750]">
          <Briefcase className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Career Recommendation Engine
          </h2>
          <p className="text-sm text-[#434655]">
            Match your skills, aptitude, and 10-point CGPA to real Indian engineering placement tracks.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleRecommend}
        className="glass-card grid grid-cols-1 gap-4 rounded-2xl p-5 md:grid-cols-2 lg:grid-cols-5"
      >
        <div className="md:col-span-2 lg:col-span-3">
          <label className="block text-xs font-semibold text-[#1E293B]">
            Technical Skills (comma-separated)
          </label>
          <input
            type="text"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#C4C5D7]/80 bg-white/85 px-3 py-2 text-sm text-[#0F172A] focus:border-[#0037B0] focus:ring-2 focus:ring-[#0037B0]/15 focus:outline-none transition"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-[#1E293B]">
            Career Interests (comma-separated)
          </label>
          <input
            type="text"
            value={interestsText}
            onChange={(e) => setInterestsText(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#C4C5D7]/80 bg-white/85 px-3 py-2 text-sm text-[#0F172A] focus:border-[#0037B0] focus:ring-2 focus:ring-[#0037B0]/15 focus:outline-none transition"
          />
        </div>

        <div>
          <label className="flex justify-between text-xs font-semibold text-[#1E293B]">
            <span>Math Aptitude</span>
            <span className="text-[#0037B0]">{mathScore}</span>
          </label>
          <input
            type="range"
            min="40"
            max="100"
            value={mathScore}
            onChange={(e) => setMathScore(Number(e.target.value))}
            className="mt-2.5 w-full"
          />
        </div>

        <div>
          <label className="flex justify-between text-xs font-semibold text-[#1E293B]">
            <span>Coding Aptitude</span>
            <span className="text-[#0037B0]">{codingScore}</span>
          </label>
          <input
            type="range"
            min="40"
            max="100"
            value={codingScore}
            onChange={(e) => setCodingScore(Number(e.target.value))}
            className="mt-2.5 w-full"
          />
        </div>

        <div>
          <label className="flex justify-between text-xs font-semibold text-[#1E293B]">
            <span>Communication</span>
            <span className="text-[#0037B0]">{commScore}</span>
          </label>
          <input
            type="range"
            min="40"
            max="100"
            value={commScore}
            onChange={(e) => setCommScore(Number(e.target.value))}
            className="mt-2.5 w-full"
          />
        </div>

        <div>
          <label className="flex justify-between text-xs font-semibold text-[#1E293B]">
            <span>Current CGPA</span>
            <span className="text-[#0037B0]">{gpa.toFixed(1)}</span>
          </label>
          <input
            type="range"
            min="4.0"
            max="10.0"
            step="0.1"
            value={gpa}
            onChange={(e) => setGpa(Number(e.target.value))}
            className="mt-2.5 w-full"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,55,176,0.4)] hover:from-[#002B8C] hover:to-[#1E40AF] active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Matching..." : "Find Best Career Tracks"}
          </button>
        </div>
      </form>

      {matches && (
        <div className="animate-stagger grid grid-cols-1 gap-4 md:grid-cols-2">
          {matches.map((m, i) => (
            <div
              key={m.career_track}
              className="glass-card rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/85 hover:border-[#0037B0]/30 hover:shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0037B0]">
                      Rank #{i + 1} Match
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0F172A]">
                      {m.career_track}
                    </h3>
                  </div>
                  <span className="rounded-xl bg-[#CAD3FF]/55 px-3 py-1 text-sm font-bold text-[#0037B0]">
                    {m.fit_score}% Fit
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#334155]">{m.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#1E293B]">
                  {m.fresher_salary && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#005750]">
                      <IndianRupee className="h-3.5 w-3.5" /> Fresher: {m.fresher_salary}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-medium text-[#434655]">
                    {m.avg_salary}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#0037B0]">
                    <TrendingUp className="h-3.5 w-3.5" /> {m.demand_growth}
                  </span>
                </div>

                {m.match_reasons && m.match_reasons.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.match_reasons.map((reason) => (
                      <span
                        key={reason}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/80 border border-[#C4C5D7]/60 px-2 py-0.5 text-[11px] font-medium text-[#1E293B]"
                      >
                        <CheckCircle2 className="h-3 w-3 text-[#006A61]" />
                        {reason}
                      </span>
                    ))}
                  </div>
                )}

                {m.top_recruiters && m.top_recruiters.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-[#434655]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1E293B]">
                      <Building2 className="h-3 w-3 text-[#0037B0]" /> Hiring in India:
                    </span>
                    {m.top_recruiters.map((co) => (
                      <span
                        key={co}
                        className="rounded-md bg-[#EBEEF2]/90 px-2 py-0.5 font-medium text-[#1E293B]"
                      >
                        {co}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2 border-t border-[#C4C5D7]/40 pt-3">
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
                {onSelectTrack && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectTrack(
                        m.career_track,
                        skillsText
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean)
                      )
                    }
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#0037B0] hover:underline cursor-pointer"
                  >
                    Build Learning Path for This Track <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
