"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Flame,
  BookOpen,
  Layers,
  Clock,
  Target,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { SubjectCard } from "@/components/SubjectCard";
import {
  SUBJECTS,
  getAllQuestions,
  getTotalTopicsCount,
  getTopicId,
} from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

export default function DashboardPage() {
  const { getQuestionStatus, isTopicCompleted, activities, settings } =
    useStudy();
  const allQuestions = getAllQuestions();

  const totalSubjects = SUBJECTS.length;
  const totalUnits = SUBJECTS.reduce((sum, s) => sum + s.units.length, 0);
  const totalTopics = getTotalTopicsCount();

  let topicsCompleted = 0;
  for (const subj of SUBJECTS) {
    for (const unit of subj.units) {
      unit.topics.forEach((_, idx) => {
        if (isTopicCompleted(getTopicId(subj.slug, unit.unit_number, idx))) {
          topicsCompleted += 1;
        }
      });
    }
  }
  const topicsRemaining = Math.max(0, totalTopics - topicsCompleted);

  const totalQuestions = allQuestions.length;
  const revisedQuestions = allQuestions.filter((q) => {
    const st = getQuestionStatus(q.id);
    return st === "revised" || st === "mastered";
  }).length;

  const importantQuestions = allQuestions.filter((q) => q.is_important);
  const importantRemaining = importantQuestions.filter((q) => {
    const st = getQuestionStatus(q.id);
    return st !== "revised" && st !== "mastered";
  }).length;

  // Overall semester preparation progress combines topic completion + question revision
  const totalItems = totalTopics + totalQuestions;
  const completedItems = topicsCompleted + revisedQuestions;
  const overallProgressPct =
    totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const upcomingTargets = allQuestions
    .filter((q) => getQuestionStatus(q.id) !== "mastered")
    .sort((a, b) => b.priority_score - a.priority_score)
    .slice(0, 4);

  return (
    <DashboardShell
      title="Dashboard"
      subtitle="Semester Examination Preparation Command Center"
    >
      <div className="space-y-8">
        {/* Welcome Banner */}
        <section className="surface-card relative overflow-hidden rounded-2xl p-6 sm:p-7">
          <div
            aria-hidden="true"
            className="hero-orb pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-60"
          />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
                <Sparkles className="h-3.5 w-3.5" />
                Welcome back, {settings.studentName}
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-2xl font-bold tracking-tight text-white">
                Overall Semester Preparation: {overallProgressPct}%
              </h2>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                {topicsCompleted} of {totalTopics} topics completed ·{" "}
                {revisedQuestions} of {totalQuestions} questions revised
                {settings.targetExamDate
                  ? ` · Target Exam: ${settings.targetExamDate}`
                  : ""}
              </p>
            </div>
            <div className="w-full md:w-64">
              <div className="mb-1.5 flex justify-between text-xs text-[#A1A1AA]">
                <span>Semester Readiness</span>
                <span className="font-semibold text-[#C084FC]">
                  {overallProgressPct}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#C084FC] transition-all duration-300"
                  style={{ width: `${Math.max(overallProgressPct, 2)}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Core Semester Metrics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Subjects & Units</span>
              <Layers className="h-4 w-4 text-[#C084FC]" />
            </div>
            <div className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {totalSubjects} Subjects
            </div>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              {totalUnits} Total Units (5 per subject)
            </p>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Topics Completed</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {topicsCompleted}
            </div>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Out of {totalTopics} syllabus topics
            </p>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Topics Remaining</span>
              <BookOpen className="h-4 w-4 text-[#C084FC]" />
            </div>
            <div className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {topicsRemaining}
            </div>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Across English, Physics & EEE
            </p>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Important Questions Left</span>
              <Flame className="h-4 w-4 text-[#A855F7]" />
            </div>
            <div className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {importantRemaining}
            </div>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Out of {importantQuestions.length} important questions
            </p>
          </div>
        </section>

        {/* Three Subject Dashboards */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-semibold text-white">
              Subject Dashboards
            </h2>
            <Link
              href="/units"
              className="text-xs font-medium text-[#C084FC] hover:underline"
            >
              View all 15 units
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {SUBJECTS.map((subj) => (
              <SubjectCard key={subj.slug} subject={subj} />
            ))}
          </div>
        </section>

        {/* Upcoming Targets & Study Activity */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[#C084FC]" />
                <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
                  High-Priority Targets
                </h2>
              </div>
              <Link
                href="/important-questions"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#C084FC] hover:underline"
              >
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {upcomingTargets.map((q) => (
                <Link
                  key={q.id}
                  href={`/subjects/${q.subjectSlug}/units/${q.unit}`}
                  className="block rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-3.5 transition-colors hover:border-[#8B5CF6]/40"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#A1A1AA]">
                    <span className="font-medium text-[#C084FC]">
                      {q.subjectName} · Unit {q.unit}
                    </span>
                    <span>
                      {q.marks} Marks · Priority {q.priority_score}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-white/90">
                    {q.question}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#C084FC]" />
              <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
                Study Activity
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              {activities.slice(0, 5).map((act) => (
                <div
                  key={act.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-3.5"
                >
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C084FC]">
                      {act.subject}
                    </div>
                    <p className="mt-1 text-sm text-white/90">{act.label}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#A1A1AA]">
                    {act.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
