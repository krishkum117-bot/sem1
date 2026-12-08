"use client";

import React, { useState } from "react";
import { Save, RotateCcw, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useStudy } from "@/components/StudyProvider";

export default function SettingsPage() {
  const { settings, updateSettings, resetAllProgress } = useStudy();
  const [name, setName] = useState(settings.studentName);
  const [examDate, setExamDate] = useState(settings.targetExamDate);
  const [dailyTarget, setDailyTarget] = useState(
    String(settings.dailyTargetQuestions)
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      studentName: name.trim() || "Scholar",
      targetExamDate: examDate,
      dailyTargetQuestions: Math.max(1, Number(dailyTarget) || 10),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <DashboardShell
      title="Settings"
      subtitle="Personalize your STUDY OS preferences and manage local progress"
    >
      <div className="max-w-2xl space-y-6">
        <form
          onSubmit={handleSave}
          className="surface-card space-y-5 rounded-2xl p-6"
        >
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
            Study Profile
          </h2>

          <div>
            <label
              htmlFor="studentName"
              className="block text-xs font-medium text-[#A1A1AA]"
            >
              Display Name
            </label>
            <input
              id="studentName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0B0F] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label
              htmlFor="examDate"
              className="block text-xs font-medium text-[#A1A1AA]"
            >
              Target Semester Exam Date
            </label>
            <input
              id="examDate"
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0B0F] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label
              htmlFor="dailyTarget"
              className="block text-xs font-medium text-[#A1A1AA]"
            >
              Daily Question Target
            </label>
            <input
              id="dailyTarget"
              type="number"
              min={1}
              max={100}
              value={dailyTarget}
              onChange={(e) => setDailyTarget(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0B0F] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A855F7]"
            >
              <Save className="h-4 w-4" />
              Save Settings
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Saved
              </span>
            )}
          </div>
        </form>

        <div className="surface-card rounded-2xl p-6">
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
            Reset Study Progress
          </h2>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Clears all completed topics, question statuses, bookmarks, and
            activity logs stored in this browser.
          </p>
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Are you sure you want to reset all saved study progress?"
                )
              ) {
                resetAllProgress();
              }
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All Progress
          </button>
        </div>
      </div>
    </DashboardShell>
  );
}
