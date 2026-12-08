"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Target,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useStudy } from "@/components/StudyProvider";

export default function StudyPlannerPage() {
  const {
    settings,
    updateSettings,
    plannerTasks,
    addPlannerTask,
    togglePlannerTask,
    deletePlannerTask,
  } = useStudy();

  const [newTask, setNewTask] = useState("");
  const [newSubject, setNewSubject] = useState("PHYSICS");

  const doneCount = plannerTasks.filter((t) => t.done).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    addPlannerTask(newTask.trim(), newSubject);
    setNewTask("");
  };

  return (
    <DashboardShell
      title="Study Planner"
      subtitle="Set daily study targets and manage your semester preparation checklist"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Daily Study Targets */}
        <section className="surface-card h-fit space-y-5 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Target className="h-4 w-4 text-[#C084FC]" />
            Daily Study Targets
          </div>

          <div>
            <label
              htmlFor="targetQuestions"
              className="block text-xs text-[#A1A1AA]"
            >
              Questions per Day
            </label>
            <input
              id="targetQuestions"
              type="number"
              min={1}
              max={100}
              value={settings.dailyTargetQuestions}
              onChange={(e) =>
                updateSettings({
                  dailyTargetQuestions: Math.max(1, Number(e.target.value) || 1),
                })
              }
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0B0F] px-3.5 py-2 text-sm text-white outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label
              htmlFor="targetTopics"
              className="block text-xs text-[#A1A1AA]"
            >
              Topics per Day
            </label>
            <input
              id="targetTopics"
              type="number"
              min={1}
              max={20}
              value={settings.dailyTargetTopics}
              onChange={(e) =>
                updateSettings({
                  dailyTargetTopics: Math.max(1, Number(e.target.value) || 1),
                })
              }
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0B0F] px-3.5 py-2 text-sm text-white outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <div>
            <label
              htmlFor="plannerExamDate"
              className="flex items-center gap-1.5 text-xs text-[#A1A1AA]"
            >
              <Calendar className="h-3.5 w-3.5" />
              Target Exam Date
            </label>
            <input
              id="plannerExamDate"
              type="date"
              value={settings.targetExamDate}
              onChange={(e) => updateSettings({ targetExamDate: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0B0F] px-3.5 py-2 text-sm text-white outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </section>

        {/* Daily Study Checklist */}
        <section className="surface-card rounded-2xl p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
                Daily Study Checklist
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                {doneCount} of {plannerTasks.length} tasks completed today
              </p>
            </div>
          </div>

          <form onSubmit={handleAdd} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add a study task (e.g., Revise Unit 3 K-Maps)..."
              className="flex-1 rounded-xl border border-white/10 bg-[#0B0B0F] px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA] outline-none focus:border-[#8B5CF6]"
            />
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0B0F] px-3 py-2.5 text-xs text-white outline-none focus:border-[#8B5CF6]"
            >
              <option value="ENGLISH">ENGLISH</option>
              <option value="PHYSICS">PHYSICS</option>
              <option value="EEE">EEE</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#A855F7]"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>

          <div className="mt-5 space-y-2.5">
            {plannerTasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  task.done
                    ? "border-emerald-500/30 bg-emerald-500/[0.05]"
                    : "border-white/[0.07] bg-[#0B0B0F]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => togglePlannerTask(task.id)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  {task.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
                  )}
                  <div>
                    <div
                      className={`text-sm ${
                        task.done ? "text-[#A1A1AA] line-through" : "text-white"
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="text-[10px] font-semibold uppercase text-[#C084FC]">
                      {task.subject}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => deletePlannerTask(task.id)}
                  aria-label="Delete task"
                  className="rounded-lg p-1.5 text-[#A1A1AA] hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
