"use client";

import React from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { SubjectCard } from "@/components/SubjectCard";
import { SUBJECTS } from "@/lib/academic-data";

export default function SubjectsPage() {
  return (
    <DashboardShell
      title="Subjects"
      subtitle="Select a subject to explore units, teacher explanations, and exam questions"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {SUBJECTS.map((subj) => (
          <SubjectCard key={subj.slug} subject={subj} />
        ))}
      </div>
    </DashboardShell>
  );
}
