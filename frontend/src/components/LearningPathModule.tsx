"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, Clock, CheckCircle2, Loader2 } from "lucide-react";
import { apiPost } from "@/lib/api";

interface RoadmapStep {
  week: number;
  focus_skill: string;
  module_title: string;
  platform: string;
  estimated_hours: string;
  milestone: string;
}

interface LearningPathResult {
  target_role: string;
  already_mastered: string[];
  skills_to_learn: string[];
  total_estimated_hours: number;
  estimated_completion_weeks: number;
  roadmap: RoadmapStep[];
}

export default function LearningPathModule({
  roles,
  initialRole,
  initialSkills,
}: {
  roles: string[];
  initialRole?: string;
  initialSkills?: string[];
}) {
  const [targetRole, setTargetRole] = useState(initialRole || "AI / ML Engineer");
  const [currentSkills, setCurrentSkills] = useState(
    initialSkills?.length ? initialSkills.join(", ") : "python, sql, git"
  );
  const [hoursPerWeek, setHoursPerWeek] = useState(12);
  const [plan, setPlan] = useState<LearningPathResult | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = useCallback(async (role: string, skills: string, hrs: number) => {
    setLoading(true);
    try {
      const data = await apiPost<LearningPathResult>("/api/learning-path/generate", {
        target_role: role,
        current_skills: skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        hours_per_week: hrs,
      });
      setPlan(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const r = initialRole || "AI / ML Engineer";
    const s = initialSkills?.length ? initialSkills.join(", ") : "python, sql, git";
    setTargetRole(r);
    setCurrentSkills(s);
    generate(r, s, 12);
  }, [initialRole, initialSkills, generate]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await generate(targetRole, currentSkills, hoursPerWeek);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
          <BookOpen className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Personalized Learning Path Generator
          </h2>
          <p className="text-sm text-slate-500">
            Dynamic skill-gap curriculum tailored to your target career and weekly study capacity.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleGenerate}
        className="glass-card grid grid-cols-1 gap-4 rounded-2xl p-5 md:grid-cols-12"
      >
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-slate-600">Target Career</label>
          <select
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-slate-600">
            Skills You Already Have (comma-separated)
          </label>
          <input
            type="text"
            value={currentSkills}
            onChange={(e) => setCurrentSkills(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
          />
        </div>

        <div className="md:col-span-3 flex flex-col justify-center">
          <label className="flex justify-between text-xs font-semibold text-slate-600">
            <span>Weekly Study Time</span>
            <span className="text-indigo-600">{hoursPerWeek} hrs/wk</span>
          </label>
          <input
            type="range"
            min="4"
            max="35"
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(Number(e.target.value))}
            className="mt-3 w-full accent-indigo-600"
          />
        </div>

        <div className="md:col-span-2 flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,55,176,0.4)] hover:from-[#002B8C] hover:to-[#1E40AF] active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Building..." : "Generate"}
          </button>
        </div>
      </form>

      {plan && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-indigo-600" />
              <span>
                Total Effort: <strong>{plan.total_estimated_hours} hrs</strong> (approx.{" "}
                <strong>{plan.estimated_completion_weeks} weeks</strong>)
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {plan.already_mastered.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-800"
                >
                  <CheckCircle2 className="h-3 w-3" /> {s}
                </span>
              ))}
            </div>
          </div>

          <div className="animate-stagger grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {plan.roadmap.map((step) => (
              <div
                key={step.week}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/85 hover:border-[#0037B0]/30 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                      Week {step.week}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {step.estimated_hours}
                    </span>
                  </div>
                  <h4 className="mt-3 font-bold text-slate-900">{step.focus_skill}</h4>
                  <p className="mt-1 text-xs font-medium text-indigo-600">{step.module_title}</p>
                  <p className="text-[11px] text-slate-400">{step.platform}</p>
                </div>
                <p className="mt-4 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                  <strong>Milestone:</strong> {step.milestone}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
