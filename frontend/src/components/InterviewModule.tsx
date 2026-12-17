"use client";

import React, { useEffect, useState } from "react";
import { MessageSquareCode, Send, Loader2 } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api";

interface Question {
  id: string;
  type: string;
  question: string;
  key_concepts: string[];
}

interface EvalResult {
  question_id: string;
  score_out_of_10: number;
  covered_concepts: string[];
  missing_concepts: string[];
  word_count: number;
  feedback: string[];
}

export default function InterviewModule({ roles }: { roles: string[] }) {
  const [role, setRole] = useState("AI / ML Engineer");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [answer, setAnswer] = useState("");
  const [evalResult, setEvalResult] = useState<EvalResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiGet<{ questions: Question[] }>(`/api/interview/questions?role=${encodeURIComponent(role)}`)
      .then((data) => {
        setQuestions(data.questions);
        if (data.questions.length > 0) {
          setSelectedId(data.questions[0].id);
        }
        setEvalResult(null);
      })
      .catch(() => {});
  }, [role]);

  const currentQ = questions.find((q) => q.id === selectedId) || questions[0];

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQ || answer.trim().length < 5) return;
    setLoading(true);
    try {
      const data = await apiPost<EvalResult>("/api/interview/evaluate", {
        role,
        question_id: currentQ.id,
        answer_text: answer,
      });
      setEvalResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-rose-100 p-2.5 text-rose-700">
            <MessageSquareCode className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              AI Interview Preparation Assistant
            </h2>
            <p className="text-sm text-slate-500">
              Practice role-specific questions with automated concept coverage & rubric scoring.
            </p>
          </div>
        </div>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
        >
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Select Interview Prompt
          </h3>
          {questions.map((q) => (
            <button
              key={q.id}
              onClick={() => {
                setSelectedId(q.id);
                setEvalResult(null);
              }}
              className={`w-full rounded-xl border p-4 text-left transition cursor-pointer ${
                q.id === selectedId
                  ? "border-indigo-500 bg-indigo-50/60 shadow-sm"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {q.type}
              </span>
              <p className="mt-2 text-sm font-medium text-slate-900">{q.question}</p>
            </button>
          ))}
        </div>

        <div className="space-y-4 lg:col-span-7">
          <form
            onSubmit={handleEvaluate}
            className="glass-card rounded-2xl p-5 space-y-4"
          >
            <div>
              <span className="text-xs font-semibold text-indigo-600">Active Prompt</span>
              <p className="mt-1 text-base font-semibold text-slate-900">
                {currentQ?.question || "Loading question..."}
              </p>
            </div>

            <textarea
              rows={6}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write your structured response here (mention architecture, trade-offs, metrics, or examples)..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition"
            />

            <button
              type="submit"
              disabled={loading || answer.trim().length < 5}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,55,176,0.4)] hover:from-[#002B8C] hover:to-[#1E40AF] active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {loading ? "Evaluating..." : "Evaluate Answer"}
            </button>
          </form>

          {evalResult && (
            <div className="glass-card animate-fade-slide-up rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-800">Rubric Evaluation</h4>
                <span className="rounded-xl bg-indigo-100 px-3 py-1 text-base font-bold text-indigo-700">
                  {evalResult.score_out_of_10} / 10
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {evalResult.covered_concepts.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                  >
                    ✓ {c}
                  </span>
                ))}
                {evalResult.missing_concepts.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                  >
                    Missing: {c}
                  </span>
                ))}
              </div>

              <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600">
                {evalResult.feedback.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
