"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Flame,
  Repeat,
  ListOrdered,
  BookOpen,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { QuestionCard } from "@/components/QuestionCard";
import {
  getSubjectBySlug,
  getTopicId,
  getEstimatedStatusLabel,
} from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

export default function UnitLearningPage() {
  const params = useParams<{ slug: string; unit: string }>();
  const subject = getSubjectBySlug(params?.slug || "");
  const unitNum = Number(params?.unit || "1");
  const unit = subject?.units.find((u) => u.unit_number === unitNum);

  const { getQuestionStatus, isTopicCompleted, toggleTopicComplete } =
    useStudy();
  const [practiceMarks, setPracticeMarks] = useState<string>("all");

  if (!subject || !unit) {
    return (
      <DashboardShell title="Unit Not Found">
        <div className="surface-card rounded-2xl p-8 text-center">
          <p className="text-[#A1A1AA]">We could not find that unit.</p>
          <Link
            href="/subjects"
            className="mt-4 inline-flex items-center gap-2 text-sm text-[#C084FC] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Subjects
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const topicsTotal = unit.topics.length;
  const topicsDone = unit.topics.filter((_, idx) =>
    isTopicCompleted(getTopicId(subject.slug, unit.unit_number, idx))
  ).length;

  const importantQs = unit.questions.filter((q) => q.is_important);
  const repeatedQs = unit.questions.filter((q) => q.is_repeated);
  const priorityRanked = [...unit.questions]
    .sort((a, b) => b.priority_score - a.priority_score)
    .slice(0, 8);

  const revisedQ = unit.questions.filter((q) => {
    const st = getQuestionStatus(q.id);
    return st === "revised" || st === "mastered";
  }).length;
  const masteredQ = unit.questions.filter(
    (q) => getQuestionStatus(q.id) === "mastered"
  ).length;

  const totalItems = topicsTotal + unit.questions.length;
  const doneItems = topicsDone + revisedQ;
  const unitPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  const practiceFiltered = unit.questions.filter((q) =>
    practiceMarks === "all" ? true : String(q.marks) === practiceMarks
  );

  return (
    <DashboardShell
      title={`${subject.subject} · Unit ${unit.unit_number}`}
      subtitle={unit.title}
    >
      <div className="space-y-8">
        {/* Top Breadcrumb & Unit Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/subjects/${subject.slug}`}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {subject.subject} Dashboard
          </Link>

          <div className="flex flex-wrap gap-1.5">
            {subject.units.map((u) => (
              <Link
                key={u.unit_number}
                href={`/subjects/${subject.slug}/units/${u.unit_number}`}
                className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                  u.unit_number === unit.unit_number
                    ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-white"
                    : "border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-white"
                }`}
              >
                Unit {u.unit_number}
              </Link>
            ))}
          </div>
        </div>

        {/* 1. Unit Overview & 8. My Preparation Progress */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="surface-card rounded-2xl p-6 lg:col-span-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              1. Unit Overview
            </div>
            <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-xl font-bold text-white">
              {unit.title}
            </h2>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              Course: {subject.course_code} — {subject.course_title}. Contains{" "}
              {topicsTotal} syllabus topics, {importantQs.length} important
              questions, and {repeatedQs.length} repeated questions.
            </p>
            {unit.missing_notice && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{unit.missing_notice}</span>
              </div>
            )}
          </div>

          <div className="surface-card rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              8. My Preparation Progress
            </div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {unitPct}%{" "}
              <span className="text-sm font-medium text-[#C084FC]">
                ({getEstimatedStatusLabel(unitPct)})
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#C084FC]"
                style={{ width: `${Math.max(unitPct, 2)}%` }}
              />
            </div>
            <div className="mt-4 space-y-1 text-xs text-[#A1A1AA]">
              <div>
                Topics completed:{" "}
                <strong className="text-white">
                  {topicsDone}/{topicsTotal}
                </strong>
              </div>
              <div>
                Questions revised/mastered:{" "}
                <strong className="text-white">
                  {revisedQ}/{unit.questions.length}
                </strong>{" "}
                ({masteredQ} mastered)
              </div>
            </div>
          </div>
        </section>

        {/* 2. Complete Topic List & 3. Topic Explanations */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
            <BookOpen className="h-3.5 w-3.5" />
            2 & 3. Complete Topic List & Teacher Explanations
          </div>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Click a topic to mark it completed. Your progress is saved
            automatically.
          </p>

          {unit.topics.length === 0 ? (
            <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-5 text-sm text-[#A1A1AA]">
              No topics extracted for this unit.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {unit.topics.map((t, idx) => {
                const tid = getTopicId(subject.slug, unit.unit_number, idx);
                const done = isTopicCompleted(tid);
                return (
                  <div
                    key={tid}
                    className={`rounded-xl border p-4 transition-all ${
                      done
                        ? "border-emerald-500/35 bg-emerald-500/[0.05]"
                        : "border-white/[0.07] bg-[#0B0B0F] hover:border-[#8B5CF6]/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/subjects/${subject.slug}/units/${unit.unit_number}/topics/${idx + 1}`}
                        className="text-sm font-semibold text-white hover:text-[#C084FC]"
                      >
                        {idx + 1}. {t.topic} →
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          toggleTopicComplete(tid, t.topic, subject.subject)
                        }
                        aria-label={`Toggle completion for ${t.topic}`}
                        className="shrink-0"
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Circle className="h-4 w-4 text-[#A1A1AA] hover:text-white" />
                        )}
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                      {t.explanation}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {t.subtopics.map((sub, sidx) => (
                        <span
                          key={sidx}
                          className="rounded-md border border-white/[0.08] bg-[#101014] px-2 py-0.5 text-[11px] text-[#A1A1AA]"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 4. Priority Rankings */}
        {priorityRanked.length > 0 && (
          <section className="surface-card rounded-2xl p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
              <ListOrdered className="h-3.5 w-3.5" />
              4. Evidence-Based Priority Rankings
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {priorityRanked.map((q, idx) => (
                <Link
                  key={q.id}
                  href={`/questions/${encodeURIComponent(q.id)}`}
                  className="block rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-4 transition-colors hover:border-[#8B5CF6]/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#C084FC]">
                      Rank {idx + 1} — {q.matched_topic}
                    </span>
                    <span className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-semibold text-rose-300">
                      {q.priority_level}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs font-medium text-white">
                    {q.question}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#A1A1AA]">
                    <span>{q.marks} Marks</span>
                    <span>·</span>
                    <span>{q.appearance_count} appearance(s)</span>
                    <span>·</span>
                    <span className="truncate">{q.source_document}</span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#A1A1AA]/90">
                    {q.ranking_reason}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 5. Important Questions */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C084FC]">
            <Flame className="h-3.5 w-3.5" />
            5. Important Questions ({importantQs.length})
          </div>
          {importantQs.length === 0 ? (
            <div className="surface-card rounded-2xl p-6 text-sm text-[#A1A1AA]">
              No important questions tagged in this unit.
            </div>
          ) : (
            <div className="space-y-3">
              {importantQs.slice(0, 12).map((q) => (
                <QuestionCard
                  key={`imp-${q.id}`}
                  q={{
                    ...q,
                    subjectSlug: subject.slug,
                    subjectName: subject.subject,
                    courseCode: subject.course_code,
                  }}
                />
              ))}
            </div>
          )}
        </section>

        {/* 6. Repeated Questions */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <Repeat className="h-3.5 w-3.5" />
            6. Repeated Questions ({repeatedQs.length})
          </div>
          {repeatedQs.length === 0 ? (
            <div className="surface-card rounded-2xl p-6 text-sm text-[#A1A1AA]">
              No repeated questions documented across multiple sources for this
              unit.
            </div>
          ) : (
            <div className="space-y-3">
              {repeatedQs.map((q) => (
                <QuestionCard
                  key={`rep-${q.id}`}
                  q={{
                    ...q,
                    subjectSlug: subject.slug,
                    subjectName: subject.subject,
                    courseCode: subject.course_code,
                  }}
                />
              ))}
            </div>
          )}
        </section>

        {/* 7. Practice Questions (All Unit Questions) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-semibold text-white">
              7. Practice Questions ({practiceFiltered.length})
            </h2>
            <div className="flex items-center gap-2">
              {["all", "2", "4", "12"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPracticeMarks(m)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    practiceMarks === m
                      ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-white"
                      : "border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {m === "all" ? "All Marks" : `${m} Marks`}
                </button>
              ))}
            </div>
          </div>

          {practiceFiltered.length === 0 ? (
            <div className="surface-card rounded-2xl p-6 text-sm text-[#A1A1AA]">
              No practice questions match this filter.
            </div>
          ) : (
            <div className="space-y-3">
              {practiceFiltered.map((q) => (
                <QuestionCard
                  key={`prac-${q.id}`}
                  q={{
                    ...q,
                    subjectSlug: subject.slug,
                    subjectName: subject.subject,
                    courseCode: subject.course_code,
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
