"use client";

import React, { useCallback, useEffect, useState } from "react";
import { GraduationCap, CheckCircle2, AlertTriangle, Sparkles, Loader2 } from "lucide-react";
import { apiPost } from "@/lib/api";

interface ProgramResult {
  program_id: string;
  program_name: string;
  university: string;
  tuition: string;
  admission_probability: number;
  tier: "Safe" | "Target" | "Reach";
  missing_prerequisites: string[];
  action_item: string;
}

export default function AdmissionModule() {
  const [gpa, setGpa] = useState(8.2);
  const [testScore, setTestScore] = useState(88);
  const [skillsText, setSkillsText] = useState("python, statistics, machine learning, sql");
  const [essays, setEssays] = useState(4);
  const [extra, setExtra] = useState(4);
  const [results, setResults] = useState<ProgramResult[] | null>(null);
  const [loading, setLoading] = useState(false);

  const evaluate = useCallback(
    async (g: number, ts: number, sk: string, ess: number, ex: number) => {
      setLoading(true);
      try {
        const skills = sk
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const data = await apiPost<{ programs: ProgramResult[] }>("/api/admission/evaluate", {
          gpa: g,
          test_score: ts,
          skills,
          essays_strength: ess,
          extracurriculars: ex,
        });
        setResults(data.programs);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    evaluate(8.2, 88, "python, statistics, machine learning, sql", 4, 4);
  }, [evaluate]);

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    await evaluate(gpa, testScore, skillsText, essays, extra);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#CAD3FF]/65 p-2.5 text-[#0037B0]">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Higher Studies &amp; PG Readiness
          </h2>
          <p className="text-sm text-[#434655]">
            Evaluate eligibility for M.Tech (GATE), MBA (CAT/CET), MS, and Departmental Honors.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleEvaluate}
        className="glass-card grid grid-cols-1 gap-4 rounded-2xl p-5 md:grid-cols-2 lg:grid-cols-5"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600">
            CGPA (0 - 10.0): <span className="text-[#0037B0]">{gpa.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="4.0"
            max="10.0"
            step="0.1"
            value={gpa}
            onChange={(e) => setGpa(parseFloat(e.target.value))}
            className="mt-2 w-full accent-[#0037B0]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">
            GATE / CAT / GRE %ile: <span className="text-[#0037B0]">{testScore}</span>
          </label>
          <input
            type="range"
            min="40"
            max="100"
            step="1"
            value={testScore}
            onChange={(e) => setTestScore(parseInt(e.target.value, 10))}
            className="mt-2 w-full accent-[#0037B0]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">
            Projects &amp; Labs (1-5): <span className="text-[#0037B0]">{essays}/5</span>
          </label>
          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={essays}
            onChange={(e) => setEssays(parseInt(e.target.value, 10))}
            className="mt-2 w-full accent-[#0037B0]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">
            Internships / Hackathons: <span className="text-[#0037B0]">{extra}/5</span>
          </label>
          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={extra}
            onChange={(e) => setExtra(parseInt(e.target.value, 10))}
            className="mt-2 w-full accent-indigo-600"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,55,176,0.4)] hover:from-[#002B8C] hover:to-[#1E40AF] active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Evaluating..." : "Evaluate Higher Studies"}
          </button>
        </div>

        <div className="md:col-span-2 lg:col-span-5">
          <label className="block text-xs font-semibold text-slate-600">
            Completed Prerequisite Skills (comma-separated)
          </label>
          <input
            type="text"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
            placeholder="python, linear algebra, statistics, sql..."
          />
        </div>
      </form>

      {results && (
        <div className="animate-stagger grid grid-cols-1 gap-4 md:grid-cols-2">
          {results.map((p) => {
            const tierColor =
              p.tier === "Safe"
                ? "bg-emerald-100 text-emerald-800"
                : p.tier === "Target"
                ? "bg-blue-100 text-blue-800"
                : "bg-amber-100 text-amber-800";

            return (
              <div
                key={p.program_id}
                className="glass-card rounded-2xl p-5 transition-all duration-200 hover:bg-white/85 hover:border-[#0037B0]/30 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">{p.program_name}</h3>
                    <p className="text-xs text-slate-500">
                      {p.university} · {p.tuition}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tierColor}`}>
                    {p.tier}
                  </span>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-medium text-slate-600">
                    <span>Estimated Admission Probability</span>
                    <span className="font-bold text-slate-900">{p.admission_probability}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0037B0] to-[#006A61] transition-all duration-500 ease-out"
                      style={{ width: `${p.admission_probability}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  {p.missing_prerequisites.length > 0 ? (
                    <div className="flex items-start gap-1.5 text-amber-700">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>Missing prerequisites: {p.missing_prerequisites.join(", ")}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>All core prerequisites satisfied</span>
                    </div>
                  )}
                  <div className="flex items-start gap-1.5 text-slate-600">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                    <span>{p.action_item}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
