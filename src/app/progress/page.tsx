"use client";

import React from "react";
import Link from "next/link";
import { Trophy, Clock } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import {
  SUBJECTS,
  getAllQuestions,
  getTopicId,
  getEstimatedStatusLabel,
} from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

export default function MyProgressPage() {
  const { getQuestionStatus, isTopicCompleted, mockTestResults, activities } =
    useStudy();
  const allQuestions = getAllQuestions();

  const counts = {
    not_started: allQuestions.filter(
      (q) => getQuestionStatus(q.id) === "not_started"
    ).length,
    in_progress: allQuestions.filter(
      (q) => getQuestionStatus(q.id) === "in_progress"
    ).length,
    revised: allQuestions.filter((q) => getQuestionStatus(q.id) === "revised")
      .length,
    mastered: allQuestions.filter(
      (q) => getQuestionStatus(q.id) === "mastered"
    ).length,
  };

  return (
    <DashboardShell
      title="My Progress"
      subtitle="Subject-wise, unit-wise, mock test, and topic completion analytics"
    >
      <div className="space-y-8">
        {/* Question Status Breakdown */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="surface-card rounded-2xl p-5">
            <div className="text-xs text-[#A1A1AA]">Not Started</div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {counts.not_started}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <div className="text-xs text-[#A1A1AA]">In Progress</div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-[#C084FC]">
              {counts.in_progress}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <div className="text-xs text-[#A1A1AA]">Revised</div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {counts.revised}
            </div>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <div className="text-xs text-[#A1A1AA]">Mastered</div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-emerald-400">
              {counts.mastered}
            </div>
          </div>
        </section>

        {/* Subject-Wise Progress Chart */}
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
            Subject-Wise Completion Chart
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SUBJECTS.map((subj) => {
              const sQs = subj.units.flatMap((u) => u.questions);
              const sTopics = subj.units.reduce((a, u) => a + u.topics.length, 0);
              let tDone = 0;
              subj.units.forEach((u) => {
                u.topics.forEach((_, idx) => {
                  if (isTopicCompleted(getTopicId(subj.slug, u.unit_number, idx))) {
                    tDone += 1;
                  }
                });
              });
              const qDone = sQs.filter((q) => {
                const st = getQuestionStatus(q.id);
                return st === "revised" || st === "mastered";
              }).length;
              const pct =
                sTopics + sQs.length > 0
                  ? Math.round(((tDone + qDone) / (sTopics + sQs.length)) * 100)
                  : 0;

              return (
                <div
                  key={subj.slug}
                  className="rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">
                      {subj.subject}
                    </span>
                    <span className="text-sm font-bold text-[#C084FC]">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#C084FC]"
                      style={{ width: `${Math.max(pct, 2)}%` }}
                    />
                  </div>
                  <div className="mt-3 text-xs text-[#A1A1AA]">
                    Topics: {tDone}/{sTopics} · Questions: {qDone}/{sQs.length}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Mock Test Scores & Study Activity */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Trophy className="h-4 w-4 text-[#C084FC]" />
              Mock Test Scores
            </div>
            {mockTestResults.length === 0 ? (
              <p className="mt-4 text-xs text-[#A1A1AA]">
                No mock test results recorded yet.{" "}
                <Link href="/mock-tests" className="text-[#C084FC] hover:underline">
                  Take a 100-mark mock test
                </Link>
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {mockTestResults.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-3.5 text-xs"
                  >
                    <div>
                      <strong className="text-white">{r.subjectName}</strong>
                      <div className="text-[11px] text-[#A1A1AA]">
                        {r.completedAt}
                      </div>
                    </div>
                    <span className="font-bold text-[#C084FC]">
                      {r.score} / {r.totalMarks}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Clock className="h-4 w-4 text-[#C084FC]" />
              Recent Study Activity
            </div>
            <div className="mt-4 space-y-2.5">
              {activities.slice(0, 6).map((a) => (
                <div
                  key={a.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-3 text-xs"
                >
                  <span className="text-white/90">{a.label}</span>
                  <span className="shrink-0 text-[11px] text-[#A1A1AA]">
                    {a.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Per-Subject Unit Breakdown */}
        <section className="space-y-6">
          {SUBJECTS.map((subj) => (
            <div key={subj.slug} className="surface-card rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-bold text-white">
                  {subj.subject} ({subj.course_code})
                </h2>
                <Link
                  href={`/subjects/${subj.slug}`}
                  className="text-xs font-medium text-[#C084FC] hover:underline"
                >
                  Open Subject
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                {subj.units.map((u) => {
                  const tTotal = u.topics.length;
                  const tDone = u.topics.filter((_, idx) =>
                    isTopicCompleted(getTopicId(subj.slug, u.unit_number, idx))
                  ).length;
                  const qRev = u.questions.filter((q) => {
                    const st = getQuestionStatus(q.id);
                    return st === "revised" || st === "mastered";
                  }).length;
                  const total = tTotal + u.questions.length;
                  const done = tDone + qRev;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                  return (
                    <Link
                      key={u.unit_number}
                      href={`/subjects/${subj.slug}/units/${u.unit_number}`}
                      className="block rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-4 transition-colors hover:border-[#8B5CF6]/40"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-white">
                          Unit {u.unit_number}: {u.title}
                        </span>
                        <span className="text-[#C084FC]">
                          {pct}% · {getEstimatedStatusLabel(pct)}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#C084FC]"
                          style={{ width: `${Math.max(pct, 2)}%` }}
                        />
                      </div>
                      <div className="mt-2 text-[11px] text-[#A1A1AA]">
                        Topics: {tDone}/{tTotal} · Questions revised: {qRev}/
                        {u.questions.length}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      </div>
    </DashboardShell>
  );
}
