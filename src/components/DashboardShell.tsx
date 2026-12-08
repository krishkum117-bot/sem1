"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  Flame,
  Repeat,
  Bookmark,
  TrendingUp,
  Settings,
  Home,
  Sparkles,
  Menu,
  X,
  Atom,
  Cpu,
  Languages,
  ClipboardCheck,
  RotateCcw,
  CalendarCheck,
} from "lucide-react";

const PRIMARY_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "All Units", href: "/units", icon: Layers },
  { label: "Question Bank", href: "/question-bank", icon: ClipboardCheck },
  { label: "Important Questions", href: "/important-questions", icon: Flame },
  { label: "Repeated Questions", href: "/repeated-questions", icon: Repeat },
  { label: "Mock Tests", href: "/mock-tests", icon: ClipboardCheck },
  { label: "Revision", href: "/revision", icon: RotateCcw },
  { label: "Study Planner", href: "/planner", icon: CalendarCheck },
  { label: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { label: "My Progress", href: "/progress", icon: TrendingUp },
  { label: "Settings", href: "/settings", icon: Settings },
];

const SUBJECT_NAV = [
  { label: "English", href: "/subjects/english", icon: Languages, code: "26LCA1001J" },
  { label: "Physics", href: "/subjects/physics", icon: Atom, code: "26PYB1001J" },
  { label: "EEE", href: "/subjects/eee", icon: Cpu, code: "26EEE1001T" },
];

export function DashboardShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <Link href="/" className="flex items-center gap-2.5 px-2 py-1 text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-[#C084FC]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <div className="font-[family-name:var(--font-jakarta)] text-sm font-bold tracking-[0.12em]">
              STUDY OS
            </div>
            <div className="text-[11px] text-[#A1A1AA]">Semester Prep</div>
          </div>
        </Link>

        {/* Subjects */}
        <div className="space-y-1">
          <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]/70">
            Subjects
          </div>
          {SUBJECT_NAV.map((subj) => {
            const Icon = subj.icon;
            const active = pathname.startsWith(subj.href);
            return (
              <Link
                key={subj.href}
                href={subj.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 text-white"
                    : "border border-transparent text-[#A1A1AA] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${active ? "text-[#C084FC]" : ""}`} />
                  {subj.label}
                </span>
                <span className="text-[10px] text-[#A1A1AA]/60">{subj.code}</span>
              </Link>
            );
          })}
        </div>

        {/* Workspace Navigation */}
        <div className="space-y-1">
          <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]/70">
            Study Workspace
          </div>
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 text-white"
                    : "border border-transparent text-[#A1A1AA] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-[#C084FC]" : ""}`} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/[0.07] pt-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-[#A1A1AA] transition-colors hover:bg-white/[0.04] hover:text-white"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#050505] text-white">
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.07] bg-[#0B0B0F] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent />
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 overflow-y-auto border-r border-white/[0.08] bg-[#0B0B0F]">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-[#A1A1AA] hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#050505]/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-white/10 bg-[#101014] p-2 text-[#A1A1AA] hover:text-white lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-[family-name:var(--font-jakarta)] text-lg font-semibold tracking-tight text-white sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden text-xs text-[#A1A1AA] sm:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-[11px] font-medium text-[#C084FC]">
                100 Marks · 3 Hrs Pattern
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
