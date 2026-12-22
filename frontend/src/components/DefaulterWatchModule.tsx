"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  FileWarning,
  Mail,
} from "lucide-react";
import type { StudentRecord } from "@/components/StudentsModule";

interface DefaulterWatchProps {
  students: StudentRecord[];
}

export default function DefaulterWatchModule({ students }: DefaulterWatchProps) {
  const [includeBorderline, setIncludeBorderline] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const defaulters = students
    .filter((s) => s.attendance < 75)
    .sort((a, b) => a.attendance - b.attendance);

  const borderline = students
    .filter((s) => s.attendance >= 75 && s.attendance < 80)
    .sort((a, b) => a.attendance - b.attendance);

  const displayed = includeBorderline ? [...defaulters, ...borderline] : defaulters;

  const buildNoticeText = (s: StudentRecord) => {
    const statusLine =
      s.attendance < 75
        ? `is currently at ${s.attendance}% attendance (below the mandatory 75% university threshold)`
        : `is currently at ${s.attendance}% attendance (borderline 75–80% zone)`;
    return `Subject: Attendance & PTG Mentor Advisory — ${s.name} (${s.id})

Dear Parent / Guardian & ${s.name},

This is an automated academic advisory from the Department PTG Mentor Cell (${s.program}, Semester ${s.semester}).

${s.name} ${statusLine}. To avoid End-Sem exam detention and maintain academic standing (Current CGPA: ${s.gpa.toFixed(2)}), the student is advised to:
1. Attend all upcoming lectures and practical labs without absence.
2. Meet the PTG Faculty Mentor within 3 working days with medical/supporting documents if applicable.
3. Complete pending term-work submissions before internal assessment lock.

Regards,
PTG Mentor & HOD Office`;
  };

  const handleCopyNotice = async (s: StudentRecord) => {
    try {
      await navigator.clipboard.writeText(buildNoticeText(s));
      setCopiedId(s.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setSelectedStudent(s);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-rose-100 p-2.5 text-rose-700">
            <FileWarning className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              Defaulter &amp; Attendance Watch
            </h2>
            <p className="text-sm text-[#434655]">
              Monitor the mandatory 75% attendance rule and issue PTG parent/student notices.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl border border-[#C4C5D7]/70 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#1E293B] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeBorderline}
            onChange={(e) => setIncludeBorderline(e.target.checked)}
            className="h-4 w-4 accent-[#0037B0]"
          />
          <span>Include Borderline (75–80%)</span>
        </label>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-4">
          <span className="text-xs font-medium text-[#434655]">Critical Defaulters (&lt;75%)</span>
          <p className="font-display mt-1.5 text-3xl font-bold text-rose-600">
            {defaulters.length}
          </p>
          <p className="mt-1 text-xs text-[#434655]">Immediate PTG / HOD notice required</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <span className="text-xs font-medium text-[#434655]">Borderline Watch (75–79.9%)</span>
          <p className="font-display mt-1.5 text-3xl font-bold text-amber-600">
            {borderline.length}
          </p>
          <p className="mt-1 text-xs text-[#434655]">At risk of slipping below 75%</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <span className="text-xs font-medium text-[#434655]">Safe Standing (≥80%)</span>
          <p className="font-display mt-1.5 text-3xl font-bold text-[#006A61]">
            {Math.max(0, students.length - defaulters.length - borderline.length)}
          </p>
          <p className="mt-1 text-xs text-[#434655]">Eligible for End-Sem examinations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-card overflow-x-auto rounded-2xl lg:col-span-7">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#C4C5D7]/50 bg-white/60 text-xs font-semibold uppercase text-[#434655]">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Branch &amp; Sem</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">Shortfall</th>
                <th className="px-4 py-3 text-right">PTG Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {displayed.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-[#434655]">
                    <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-emerald-600" />
                    No students below the attendance threshold.
                  </td>
                </tr>
              ) : (
                displayed.map((s) => {
                  const isCritical = s.attendance < 75;
                  const gap = Math.max(0, +(75 - s.attendance).toFixed(1));
                  return (
                    <tr
                      key={s.id}
                      className={`transition-colors hover:bg-white/75 ${
                        selectedStudent?.id === s.id ? "bg-[#CAD3FF]/25" : ""
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0F172A]">{s.name}</div>
                        <div className="text-xs text-[#434655]">
                          {s.id} · CGPA {s.gpa.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#334155]">
                        <div>{s.program}</div>
                        <div className="text-[#64748B]">Sem {s.semester}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isCritical
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          <AlertTriangle className="h-3 w-3" />
                          {s.attendance}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-[#334155]">
                        {isCritical ? `-${gap}% below 75%` : "Borderline"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(s)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#0037B0]/25 bg-white/85 px-2.5 py-1 text-xs font-semibold text-[#0037B0] hover:bg-[#CAD3FF]/30 transition cursor-pointer"
                        >
                          <Mail className="h-3 w-3" /> Draft Notice
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Notice Preview Panel */}
        <div className="glass-card rounded-2xl p-5 lg:col-span-5 flex flex-col justify-between">
          {selectedStudent ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0F172A]">
                    PTG / Parent Notice Draft
                  </h3>
                  <p className="text-xs text-[#434655]">
                    {selectedStudent.name} ({selectedStudent.id})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyNotice(selectedStudent)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:from-[#002B8C] hover:to-[#1E40AF] active:scale-[0.98] transition cursor-pointer"
                >
                  {copiedId === selectedStudent.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="h-3.5 w-3.5" /> Copy Notice
                    </>
                  )}
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-[#C4C5D7]/60 bg-white/80 p-3.5 font-sans text-xs leading-relaxed text-[#1E293B]">
                {buildNoticeText(selectedStudent)}
              </pre>
            </div>
          ) : (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center text-sm text-[#434655]">
              <Mail className="mb-2 h-8 w-8 text-[#0037B0]/50" />
              <p className="font-medium text-[#0F172A]">Select a student to draft a PTG notice</p>
              <p className="mt-1 max-w-xs text-xs text-[#434655]">
                Click &ldquo;Draft Notice&rdquo; on any defaulter or borderline student to generate
                a ready-to-send parent &amp; mentor advisory.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
