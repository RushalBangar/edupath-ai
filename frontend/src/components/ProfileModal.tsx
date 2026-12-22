"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  GraduationCap,
  Loader2,
  Save,
  ShieldCheck,
  UserCog,
  X,
} from "lucide-react";
import { apiGet, apiPut } from "@/lib/api";
import type { AuthUser } from "@/components/StudentsModule";

export interface UserProfile {
  email: string;
  role: "staff" | "student";
  full_name: string;
  phone: string;
  department: string;
  bio: string;
  designation: string;
  employee_id: string;
  office_location: string;
  office_hours: string;
  staff_role?: string;
  assigned_subject?: string;
  prn_reg_no: string;
  semester: number;
  division: string;
  cgpa: number;
  target_role: string;
  skills: string;
  linkedin_url: string;
  github_url: string;
}

interface ProfileModalProps {
  open: boolean;
  roles: string[];
  onClose: () => void;
  onProfileSaved: (updatedUser: AuthUser) => void;
}

export default function ProfileModal({
  open,
  roles,
  onClose,
  onProfileSaved,
}: ProfileModalProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSavedMsg(null);
    setError(null);
    setLoading(true);
    apiGet<UserProfile>("/api/profile")
      .then((data) => setProfile(data))
      .catch(() => setError("Failed to load profile. Please try again."))
      .finally(() => setLoading(false));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isStaff = profile?.role === "staff";

  const updateField = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setProfile((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await apiPut<{ profile: UserProfile; user: AuthUser }>("/api/profile", {
        full_name: profile.full_name,
        phone: profile.phone,
        department: profile.department,
        bio: profile.bio,
        designation: profile.designation,
        employee_id: profile.employee_id,
        office_location: profile.office_location,
        office_hours: profile.office_hours,
        staff_role: profile.staff_role || "",
        assigned_subject: profile.assigned_subject || "",
        prn_reg_no: profile.prn_reg_no,
        semester: Number(profile.semester) || 4,
        division: profile.division,
        cgpa: Number(profile.cgpa) || 0,
        target_role: profile.target_role,
        skills: profile.skills,
        linkedin_url: profile.linkedin_url,
        github_url: profile.github_url,
      });
      setProfile(res.profile);
      onProfileSaved(res.user);
      setSavedMsg("Profile saved and synced.");
    } catch {
      setError("Could not save profile changes. Please verify your inputs.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-1 w-full rounded-xl border border-[#C4C5D7]/80 bg-white/80 px-3 py-2 text-sm text-[#0F172A] focus:border-[#0037B0] focus:bg-white focus:ring-2 focus:ring-[#0037B0]/15 focus:outline-none transition";

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="animate-modal-in relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/70 bg-white/85 backdrop-blur-2xl ring-1 ring-inset ring-white shadow-[0_32px_80px_-16px_rgba(0,55,176,0.22)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#C4C5D7]/45 px-6 py-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm ${
                isStaff
                  ? "bg-gradient-to-br from-[#0037B0] to-[#1D4ED8]"
                  : "bg-gradient-to-br from-[#005750] to-[#006F66]"
              }`}
            >
              <UserCog className="h-5 w-5" />
            </div>
            <div>
              <h2 id="profile-modal-title" className="font-display text-lg font-bold text-[#0F172A]">
                {isStaff ? "Staff & Faculty Profile" : "Student Profile"}
              </h2>
              <p className="text-xs text-[#434655]">
                {profile?.email || "Manage your institutional profile details"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {profile && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                  isStaff
                    ? "bg-[#CAD3FF]/50 text-[#0037B0] border-[#0037B0]/20"
                    : "bg-[#86F2E4]/55 text-[#005750] border-[#006A61]/20"
                }`}
              >
                {isStaff ? <ShieldCheck className="h-3 w-3" /> : <GraduationCap className="h-3 w-3" />}
                {isStaff ? "Staff" : "Student"}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile editor"
              className="rounded-lg p-1.5 text-[#434655] hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#434655]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0037B0]" />
              <span>Loading profile...</span>
            </div>
          ) : profile ? (
            <form id="profile-editor-form" onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B]">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profile.full_name}
                    onChange={(e) => updateField("full_name", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B]">Phone Number</label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B]">
                    {isStaff ? "Department" : "Branch / Program"}
                  </label>
                  <input
                    type="text"
                    value={profile.department}
                    onChange={(e) => updateField("department", e.target.value)}
                    placeholder="B.E. AI & Data Science"
                    className={inputClass}
                  />
                </div>

                {isStaff ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        Designation
                      </label>
                      <input
                        type="text"
                        value={profile.designation}
                        onChange={(e) => updateField("designation", e.target.value)}
                        placeholder="Assistant Professor / PTG Mentor"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        Employee / Faculty ID
                      </label>
                      <input
                        type="text"
                        value={profile.employee_id}
                        onChange={(e) => updateField("employee_id", e.target.value)}
                        placeholder="FAC-204"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        Cabin / Office Location
                      </label>
                      <input
                        type="text"
                        value={profile.office_location}
                        onChange={(e) => updateField("office_location", e.target.value)}
                        placeholder="Academic Block B · Room 302"
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        Mentoring / Office Hours
                      </label>
                      <input
                        type="text"
                        value={profile.office_hours}
                        onChange={(e) => updateField("office_hours", e.target.value)}
                        placeholder="Mon–Fri · 2:00 PM – 4:00 PM"
                        className={inputClass}
                      />
                    </div>
                    {profile.staff_role === "faculty" && (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-[#1E293B]">
                            Assigned Subject
                          </label>
                          <input
                            type="text"
                            value={profile.assigned_subject || ""}
                            onChange={(e) => updateField("assigned_subject", e.target.value)}
                            placeholder="Machine Learning"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#1E293B]">
                            Assigned Semester (1–8)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={8}
                            value={profile.semester}
                            onChange={(e) =>
                              updateField("semester", parseInt(e.target.value, 10) || 6)
                            }
                            className={inputClass}
                          />
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        PRN / Registration No
                      </label>
                      <input
                        type="text"
                        value={profile.prn_reg_no}
                        onChange={(e) => updateField("prn_reg_no", e.target.value)}
                        placeholder="25EN02U009F"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        Semester (1–8)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={profile.semester}
                        onChange={(e) => updateField("semester", parseInt(e.target.value, 10) || 1)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">Division</label>
                      <input
                        type="text"
                        value={profile.division}
                        onChange={(e) => updateField("division", e.target.value)}
                        placeholder="A"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        Current CGPA (0–10)
                      </label>
                      <input
                        type="number"
                        step="0.05"
                        min={0}
                        max={10}
                        value={profile.cgpa}
                        onChange={(e) => updateField("cgpa", parseFloat(e.target.value) || 0)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        T&amp;P Target Role
                      </label>
                      <select
                        value={profile.target_role}
                        onChange={(e) => updateField("target_role", e.target.value)}
                        className={inputClass}
                      >
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        Technical Skills (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={profile.skills}
                        onChange={(e) => updateField("skills", e.target.value)}
                        placeholder="python, react, sql, machine learning"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        LinkedIn URL
                      </label>
                      <input
                        type="url"
                        value={profile.linkedin_url}
                        onChange={(e) => updateField("linkedin_url", e.target.value)}
                        placeholder="https://linkedin.com/in/..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E293B]">
                        GitHub URL
                      </label>
                      <input
                        type="url"
                        value={profile.github_url}
                        onChange={(e) => updateField("github_url", e.target.value)}
                        placeholder="https://github.com/..."
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#1E293B]">About / Bio</label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) => updateField("bio", e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              {savedMsg && (
                <div className="animate-fade-slide-up flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{savedMsg}</span>
                </div>
              )}
            </form>
          ) : (
            <p className="py-8 text-center text-sm text-rose-600">
              {error || "Unable to load profile."}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#C4C5D7]/45 bg-white/50 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#C4C5D7]/70 bg-white px-4 py-2 text-xs font-semibold text-[#1E293B] hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
          <button
            type="submit"
            form="profile-editor-form"
            disabled={saving || loading || !profile}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm active:scale-[0.98] disabled:opacity-50 transition cursor-pointer ${
              isStaff
                ? "bg-gradient-to-r from-[#0037B0] to-[#1D4ED8] hover:from-[#002B8C] hover:to-[#1E40AF]"
                : "bg-gradient-to-r from-[#005750] to-[#006F66] hover:from-[#00453F] hover:to-[#005A52]"
            }`}
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
