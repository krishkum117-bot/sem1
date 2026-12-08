"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Atom, Cpu, Languages } from "lucide-react";
import type { SubjectData } from "@/lib/academic-data";
import { useStudy } from "@/components/StudyProvider";

const SUBJECT_ICONS = {
  english: Languages,
  physics: Atom,
  eee: Cpu,
};

export function SubjectCard({ subject }: { subject: SubjectData }) {
  const { getQuestionStatus } = useStudy();
  const Icon = SUBJECT_ICONS[subject.slug];

  const allQuestions = subject.units.flatMap((u) => u.questions);
  const totalQ = allQuestions.length;
  const completedQ = allQuestions.filter((q) => {
    const st = getQuestionStatus(q.id);
    return st === "revised" || st === "mastered";
  }).length;

  const progressPct = totalQ > 0 ? Math.round((completedQ / totalQ) * 100) : 0;
  const activeUnits = subject.units.filter((u) => u.topics.length > 0).length;

  return (
    <div className="surface-card group flex flex-col justify-between rounded-2xl p-6">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-[#C084FC] transition-colors group-hover:border-[#A855F7]/50 group-hover:bg-[#8B5CF6]/20">
            <Icon className="h-5 w-5" />
          </div>
          <span className="rounded-full border border-white/10 bg-[#0B0B0F] px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA]">
            {subject.course_code.split(" ")[0]}
          </span>
        </div>

        <h3 className="mt-5 font-[family-name:var(--font-jakarta)] text-xl font-semibold tracking-tight text-white">
          {subject.subject}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
          {subject.tagline}
        </p>

        <div className="mt-5 flex items-center gap-4 text-xs text-[#A1A1AA]">
          <span>
            <strong className="font-semibold text-white">{activeUnits}</strong> / 5 Units
          </span>
          <span className="h-1 w-1 rounded-full bg-white/20" />
          <span>
            <strong className="font-semibold text-white">{totalQ}</strong> Questions
          </span>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {/* Progress bar */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-[#A1A1AA]">Preparation</span>
            <span className="font-medium text-[#C084FC]">{progressPct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#C084FC] transition-all duration-300"
              style={{ width: `${Math.max(progressPct, 2)}%` }}
            />
          </div>
        </div>

        <Link
          href={`/subjects/${subject.slug}`}
          className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#0B0B0F] px-4 py-2.5 text-sm font-medium text-white transition-all hover:border-[#8B5CF6]/50 hover:bg-[#8B5CF6]/15"
        >
          <span>Start Learning</span>
          <ArrowRight className="h-4 w-4 text-[#C084FC] transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
