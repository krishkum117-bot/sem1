"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, CheckCircle2, Layers } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SubjectCard } from "@/components/SubjectCard";
import { EXAM_PATTERN, SUBJECTS } from "@/lib/academic-data";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="starfield-bg relative overflow-hidden border-b border-white/[0.06]">
        {/* Large soft purple glowing orb behind hero heading */}
        <div
          aria-hidden="true"
          className="hero-orb pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[640px] sm:w-[640px]"
        />

        <div className="relative mx-auto max-w-5xl px-4 pb-24 pt-24 text-center sm:px-6 sm:pb-28 sm:pt-32 lg:px-8">
          {/* Small badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/35 bg-[#101014]/80 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#C084FC] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#A855F7]" />
            YOUR AI SEMESTER COMPANION
          </div>

          {/* Main Heading */}
          <h1 className="mx-auto mt-8 max-w-4xl font-[family-name:var(--font-jakarta)] text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[68px]">
            Study Smarter.
            <br />
            <span className="bg-gradient-to-r from-white via-[#E9D5FF] to-[#C084FC] bg-clip-text text-transparent">
              Prepare With Confidence.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
            Your complete semester preparation workspace. Learn important topics,
            practise teacher-provided questions and track your progress across
            all three subjects.
          </p>

          {/* Actions */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B5CF6] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(139,92,246,0.35)] transition-all hover:bg-[#A855F7] sm:w-auto"
            >
              Start Learning
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/subjects"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#101014]/90 px-7 py-3.5 text-sm font-semibold text-white transition-all hover:border-[#8B5CF6]/50 hover:bg-[#16161C] sm:w-auto"
            >
              Explore Subjects
            </Link>
          </div>

          {/* Compact Exam Pattern Strip */}
          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
            {EXAM_PATTERN.parts.map((part) => (
              <div
                key={part.part}
                className="rounded-xl border border-white/[0.07] bg-[#0B0B0F]/80 px-4 py-3 text-left backdrop-blur-sm"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#C084FC]">
                  <span>{part.part}</span>
                  <span>{part.total_marks} Marks</span>
                </div>
                <div className="mt-1 text-xs text-[#A1A1AA]">
                  {part.questions_to_answer} × {part.marks_per_question}M ·{" "}
                  {part.type}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three Subject Cards */}
      <section id="subjects" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
              <Layers className="h-3.5 w-3.5" />
              Core Curriculum
            </div>
            <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Three Subjects. One Structured OS.
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#A1A1AA]">
            Every unit, topic, and question is traced directly to your
            faculty-provided notes, syllabi, and question banks.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SUBJECTS.map((subj) => (
            <SubjectCard key={subj.slug} subject={subj} />
          ))}
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-white/[0.06] bg-[#0B0B0F]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#A1A1AA] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#8B5CF6]" />
            <span>STUDY OS · SRMIST 2026 Regulations (100 Marks · 3 Hours)</span>
          </div>
          <div>462 Verified Questions · English · Physics · EEE</div>
        </div>
      </footer>
    </div>
  );
}
