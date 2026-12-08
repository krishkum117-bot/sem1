"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import {
  SUBJECTS,
  getTopicId,
  getEstimatedStatusLabel,
} from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

export default function AllUnitsPage() {
  const { getQuestionStatus, isTopicCompleted } = useStudy();

  return (
    <DashboardShell
      title="All Units"
      subtitle="All 15 units organized across English, Physics, and EEE"
    >
      <div className="space-y-10">
        {SUBJECTS.map((subj) => (
          <section key={subj.slug} className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-bold text-white">
                  {subj.subject}{" "}
                  <span className="text-xs font-normal text-[#A1A1AA]">
                    ({subj.course_code})
                  </span>
                </h2>
              </div>
              <Link
                href={`/subjects/${subj.slug}`}
                className="text-xs font-medium text-[#C084FC] hover:underline"
              >
                Open {subj.subject} Dashboard
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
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
                    className="surface-card group flex flex-col justify-between rounded-2xl p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#C084FC]">
                          Unit {u.unit_number}
                        </span>
                        <span className="text-[11px] text-[#A1A1AA]">
                          {pct}%
                        </span>
                      </div>
                      <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-white group-hover:text-[#E9D5FF]">
                        {u.title}
                      </h3>
                      {u.missing_notice ? (
                        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-300">
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          <span>No materials</span>
                        </div>
                      ) : (
                        <div className="mt-3 text-[11px] text-[#A1A1AA]">
                          {tTotal} topics · {u.questions.length} Qs
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] font-medium text-white">
                      <span>
                        {u.missing_notice
                          ? "Missing"
                          : getEstimatedStatusLabel(pct)}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#C084FC]" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </DashboardShell>
  );
}
