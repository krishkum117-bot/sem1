"use client";

import React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Flame,
  Repeat,
  BookOpen,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import {
  getSubjectBySlug,
  getTopicId,
  getEstimatedStatusLabel,
} from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

export default function SubjectDashboardPage() {
  const params = useParams<{ slug: string }>();
  const subject = getSubjectBySlug(params?.slug || "");
  const { getQuestionStatus, isTopicCompleted } = useStudy();

  if (!subject) {
    return (
      <DashboardShell title="Subject Not Found">
        <div className="surface-card rounded-2xl p-8 text-center">
          <p className="text-[#A1A1AA]">We could not find that subject.</p>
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

  const allQuestions = subject.units.flatMap((u) => u.questions);
  const totalTopics = subject.units.reduce((s, u) => s + u.topics.length, 0);

  let completedTopics = 0;
  for (const unit of subject.units) {
    unit.topics.forEach((_, idx) => {
      if (isTopicCompleted(getTopicId(subject.slug, unit.unit_number, idx))) {
        completedTopics += 1;
      }
    });
  }

  const importantCount = allQuestions.filter((q) => q.is_important).length;
  const repeatedCount = allQuestions.filter((q) => q.is_repeated).length;
  const revisedQ = allQuestions.filter((q) => {
    const st = getQuestionStatus(q.id);
    return st === "revised" || st === "mastered";
  }).length;

  const totalItems = totalTopics + allQuestions.length;
  const doneItems = completedTopics + revisedQ;
  const overallPct =
    totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
  const prepStatus = getEstimatedStatusLabel(overallPct);

  return (
    <DashboardShell
      title={`${subject.subject} Dashboard`}
      subtitle={`${subject.course_code} · ${subject.course_title}`}
    >
      <div className="space-y-8">
        {/* Subject Summary Metrics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="surface-card rounded-2xl p-5">
            <div className="text-xs text-[#A1A1AA]">Overall Completion</div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {overallPct}%
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#C084FC]"
                style={{ width: `${Math.max(overallPct, 2)}%` }}
              />
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Topics Completed</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {completedTopics}/{totalTopics}
            </div>
            <div className="mt-1 text-xs text-[#A1A1AA]">Across 5 Units</div>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Important Questions</span>
              <Flame className="h-4 w-4 text-[#A855F7]" />
            </div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {importantCount}
            </div>
            <div className="mt-1 text-xs text-[#A1A1AA]">High-priority pool</div>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Repeated Questions</span>
              <Repeat className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-white">
              {repeatedCount}
            </div>
            <div className="mt-1 text-xs text-[#A1A1AA]">Verified repeats</div>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Preparation Status</span>
              <BookOpen className="h-4 w-4 text-[#C084FC]" />
            </div>
            <div className="mt-2 font-[family-name:var(--font-jakarta)] text-2xl font-bold text-[#C084FC]">
              {prepStatus}
            </div>
            <div className="mt-1 text-xs text-[#A1A1AA]">
              {revisedQ}/{allQuestions.length} questions revised
            </div>
          </div>
        </section>

        {/* Five Units Grid */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-semibold text-white">
              Units (Unit 1 – Unit 5)
            </h2>
            <span className="text-xs text-[#A1A1AA]">
              Click any unit to open its dedicated learning workspace
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {subject.units.map((u) => {
              const uTopicsTotal = u.topics.length;
              const uTopicsDone = u.topics.filter((_, idx) =>
                isTopicCompleted(getTopicId(subject.slug, u.unit_number, idx))
              ).length;
              const uImp = u.questions.filter((q) => q.is_important).length;
              const uRep = u.questions.filter((q) => q.is_repeated).length;
              const uRevQ = u.questions.filter((q) => {
                const st = getQuestionStatus(q.id);
                return st === "revised" || st === "mastered";
              }).length;

              const uTotal = uTopicsTotal + u.questions.length;
              const uDone = uTopicsDone + uRevQ;
              const uPct = uTotal > 0 ? Math.round((uDone / uTotal) * 100) : 0;
              const uStatus = u.missing_notice
                ? "No Materials"
                : getEstimatedStatusLabel(uPct);

              return (
                <Link
                  key={u.unit_number}
                  href={`/subjects/${subject.slug}/units/${u.unit_number}`}
                  className="surface-card group flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-2.5 py-1 text-xs font-semibold text-[#C084FC]">
                        Unit {u.unit_number}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          u.missing_notice
                            ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                            : "border-white/10 bg-[#0B0B0F] text-[#A1A1AA]"
                        }`}
                      >
                        {uStatus}
                      </span>
                    </div>

                    <h3 className="mt-4 font-[family-name:var(--font-jakarta)] text-base font-semibold leading-snug text-white group-hover:text-[#E9D5FF]">
                      {u.title}
                    </h3>

                    {u.missing_notice && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-amber-300/90">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>Missing from uploaded files</span>
                      </div>
                    )}

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-3 text-center">
                      <div>
                        <div className="text-sm font-bold text-white">
                          {uTopicsTotal}
                        </div>
                        <div className="text-[10px] text-[#A1A1AA]">Topics</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">
                          {uImp}
                        </div>
                        <div className="text-[10px] text-[#A1A1AA]">
                          Important
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">
                          {uRep}
                        </div>
                        <div className="text-[10px] text-[#A1A1AA]">
                          Repeated
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-[#A1A1AA]">Unit Completion</span>
                        <span className="font-medium text-[#C084FC]">
                          {uPct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#C084FC]"
                          style={{ width: `${Math.max(uPct, 2)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs font-medium text-white">
                      <span>Open Unit {u.unit_number}</span>
                      <ArrowRight className="h-4 w-4 text-[#C084FC] transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
