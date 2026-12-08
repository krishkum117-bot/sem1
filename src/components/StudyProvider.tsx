"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { PrepStatus } from "@/lib/academic-data";

export interface ActivityEntry {
  id: string;
  label: string;
  subject: string;
  timestamp: string;
}

export interface UserSettings {
  studentName: string;
  targetExamDate: string;
  dailyTargetQuestions: number;
  dailyTargetTopics: number;
}

export interface MockTestResult {
  id: string;
  subjectSlug: string;
  subjectName: string;
  score: number;
  totalMarks: number;
  durationUsedSeconds: number;
  completedAt: string;
  wrongQuestionIds: string[];
}

export interface PlannerTask {
  id: string;
  title: string;
  subject: string;
  done: boolean;
}

interface StudyContextValue {
  statuses: Record<string, PrepStatus>;
  completedTopics: string[];
  bookmarkedTopics: string[];
  difficultTopics: string[];
  reviseLaterTopics: string[];
  topicNotes: Record<string, string>;
  bookmarks: string[];
  wrongQuestionIds: string[];
  mockTestResults: MockTestResult[];
  plannerTasks: PlannerTask[];
  activities: ActivityEntry[];
  settings: UserSettings;
  setQuestionStatus: (
    id: string,
    status: PrepStatus,
    label?: string,
    subject?: string
  ) => void;
  toggleTopicComplete: (
    topicId: string,
    topicTitle?: string,
    subject?: string
  ) => void;
  isTopicCompleted: (topicId: string) => boolean;
  toggleTopicBookmark: (topicId: string, topicTitle?: string, subject?: string) => void;
  isTopicBookmarked: (topicId: string) => boolean;
  toggleTopicDifficult: (topicId: string, topicTitle?: string, subject?: string) => void;
  isTopicDifficult: (topicId: string) => boolean;
  toggleTopicReviseLater: (topicId: string, topicTitle?: string, subject?: string) => void;
  isTopicReviseLater: (topicId: string) => boolean;
  setTopicNote: (topicId: string, note: string) => void;
  getTopicNote: (topicId: string) => string;
  toggleBookmark: (id: string, label?: string, subject?: string) => void;
  isBookmarked: (id: string) => boolean;
  getQuestionStatus: (id: string) => PrepStatus;
  saveMockTestResult: (result: MockTestResult) => void;
  addPlannerTask: (title: string, subject: string) => void;
  togglePlannerTask: (id: string) => void;
  deletePlannerTask: (id: string) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  resetAllProgress: () => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

const STORAGE_KEY = "study_os_state_v2";

const DEFAULT_SETTINGS: UserSettings = {
  studentName: "Scholar",
  targetExamDate: "",
  dailyTargetQuestions: 10,
  dailyTargetTopics: 2,
};

const DEFAULT_PLANNER: PlannerTask[] = [
  { id: "p-1", title: "Revise 1 HIGH PRIORITY topic in Physics", subject: "PHYSICS", done: false },
  { id: "p-2", title: "Solve 2 K-Map / Combinational problems in EEE", subject: "EEE", done: false },
  { id: "p-3", title: "Practice 1 BLUF / IMRD writing prompt in English", subject: "ENGLISH", done: false },
];

const DEFAULT_ACTIVITIES: ActivityEntry[] = [
  {
    id: "init-1",
    label: "Loaded 253 Physics questions across Units 1–5",
    subject: "PHYSICS",
    timestamp: "Ready",
  },
  {
    id: "init-2",
    label: "Loaded 110 English revision & self-check items",
    subject: "ENGLISH",
    timestamp: "Ready",
  },
  {
    id: "init-3",
    label: "Flagged 19 repeated K-Map & Machine questions",
    subject: "EEE",
    timestamp: "Ready",
  },
];

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [statuses, setStatuses] = useState<Record<string, PrepStatus>>({});
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);
  const [bookmarkedTopics, setBookmarkedTopics] = useState<string[]>([]);
  const [difficultTopics, setDifficultTopics] = useState<string[]>([]);
  const [reviseLaterTopics, setReviseLaterTopics] = useState<string[]>([]);
  const [topicNotes, setTopicNotes] = useState<Record<string, string>>({});
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [wrongQuestionIds, setWrongQuestionIds] = useState<string[]>([]);
  const [mockTestResults, setMockTestResults] = useState<MockTestResult[]>([]);
  const [plannerTasks, setPlannerTasks] = useState<PlannerTask[]>(DEFAULT_PLANNER);
  const [activities, setActivities] =
    useState<ActivityEntry[]>(DEFAULT_ACTIVITIES);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from server /api/state first, falling back to localStorage
  useEffect(() => {
    let active = true;
    async function loadState() {
      let loaded: Record<string, unknown> | null = null;
      try {
        const res = await fetch("/api/state");
        if (res.ok) {
          const serverData = await res.json();
          if (serverData && Object.keys(serverData).length > 0) {
            loaded = serverData;
          }
        }
      } catch {
        // ignore network error
      }
      if (!loaded) {
        try {
          const raw =
            localStorage.getItem(STORAGE_KEY) ||
            localStorage.getItem("study_os_state_v1");
          if (raw) loaded = JSON.parse(raw);
        } catch {
          // ignore
        }
      }
      if (active && loaded) {
        if (loaded.statuses) setStatuses(loaded.statuses as Record<string, PrepStatus>);
        if (loaded.completedTopics) setCompletedTopics(loaded.completedTopics as string[]);
        if (loaded.bookmarkedTopics) setBookmarkedTopics(loaded.bookmarkedTopics as string[]);
        if (loaded.difficultTopics) setDifficultTopics(loaded.difficultTopics as string[]);
        if (loaded.reviseLaterTopics) setReviseLaterTopics(loaded.reviseLaterTopics as string[]);
        if (loaded.topicNotes) setTopicNotes(loaded.topicNotes as Record<string, string>);
        if (loaded.bookmarks) setBookmarks(loaded.bookmarks as string[]);
        if (loaded.wrongQuestionIds) setWrongQuestionIds(loaded.wrongQuestionIds as string[]);
        if (loaded.mockTestResults) setMockTestResults(loaded.mockTestResults as MockTestResult[]);
        if (Array.isArray(loaded.plannerTasks) && loaded.plannerTasks.length > 0) {
          setPlannerTasks(loaded.plannerTasks as PlannerTask[]);
        }
        if (Array.isArray(loaded.activities) && loaded.activities.length > 0) {
          setActivities(loaded.activities as ActivityEntry[]);
        }
        if (loaded.settings) {
          setSettings({ ...DEFAULT_SETTINGS, ...(loaded.settings as Partial<UserSettings>) });
        }
      }
      if (active) setHydrated(true);
    }
    loadState();
    return () => {
      active = false;
    };
  }, []);

  // Persist to both localStorage and /api/state
  useEffect(() => {
    if (!hydrated) return;
    const payload = {
      statuses,
      completedTopics,
      bookmarkedTopics,
      difficultTopics,
      reviseLaterTopics,
      topicNotes,
      bookmarks,
      wrongQuestionIds,
      mockTestResults,
      plannerTasks,
      activities,
      settings,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
    fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }, [
    statuses,
    completedTopics,
    bookmarkedTopics,
    difficultTopics,
    reviseLaterTopics,
    topicNotes,
    bookmarks,
    wrongQuestionIds,
    mockTestResults,
    plannerTasks,
    activities,
    settings,
    hydrated,
  ]);

  const pushActivity = (label: string, subject: string) => {
    setActivities((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        subject,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev.slice(0, 14),
    ]);
  };

  const setQuestionStatus = (
    id: string,
    status: PrepStatus,
    label?: string,
    subject?: string
  ) => {
    setStatuses((prev) => ({ ...prev, [id]: status }));
    if (status === "mastered" || status === "revised") {
      setWrongQuestionIds((prev) => prev.filter((qid) => qid !== id));
    }
    if (label && subject) {
      pushActivity(
        `Marked "${label.slice(0, 44)}${label.length > 44 ? "..." : ""}" as ${status.replace("_", " ")}`,
        subject
      );
    }
  };

  const toggleTopicComplete = (
    topicId: string,
    topicTitle?: string,
    subject?: string
  ) => {
    setCompletedTopics((prev) => {
      const exists = prev.includes(topicId);
      if (!exists && topicTitle && subject) {
        pushActivity(`Completed topic "${topicTitle}"`, subject);
      }
      return exists ? prev.filter((id) => id !== topicId) : [topicId, ...prev];
    });
  };

  const isTopicCompleted = (topicId: string) =>
    completedTopics.includes(topicId);

  const toggleTopicBookmark = (
    topicId: string,
    topicTitle?: string,
    subject?: string
  ) => {
    setBookmarkedTopics((prev) => {
      const exists = prev.includes(topicId);
      if (!exists && topicTitle && subject) {
        pushActivity(`Bookmarked topic "${topicTitle}"`, subject);
      }
      return exists ? prev.filter((id) => id !== topicId) : [topicId, ...prev];
    });
  };

  const isTopicBookmarked = (topicId: string) =>
    bookmarkedTopics.includes(topicId);

  const toggleTopicDifficult = (
    topicId: string,
    topicTitle?: string,
    subject?: string
  ) => {
    setDifficultTopics((prev) => {
      const exists = prev.includes(topicId);
      if (!exists && topicTitle && subject) {
        pushActivity(`Flagged "${topicTitle}" as difficult`, subject);
      }
      return exists ? prev.filter((id) => id !== topicId) : [topicId, ...prev];
    });
  };

  const isTopicDifficult = (topicId: string) =>
    difficultTopics.includes(topicId);

  const toggleTopicReviseLater = (
    topicId: string,
    topicTitle?: string,
    subject?: string
  ) => {
    setReviseLaterTopics((prev) => {
      const exists = prev.includes(topicId);
      if (!exists && topicTitle && subject) {
        pushActivity(`Added "${topicTitle}" to Revise Later`, subject);
      }
      return exists ? prev.filter((id) => id !== topicId) : [topicId, ...prev];
    });
  };

  const isTopicReviseLater = (topicId: string) =>
    reviseLaterTopics.includes(topicId);

  const setTopicNote = (topicId: string, note: string) => {
    setTopicNotes((prev) => ({ ...prev, [topicId]: note }));
  };

  const getTopicNote = (topicId: string) => topicNotes[topicId] || "";

  const toggleBookmark = (id: string, label?: string, subject?: string) => {
    setBookmarks((prev) => {
      const exists = prev.includes(id);
      if (!exists && label && subject) {
        pushActivity(
          `Bookmarked "${label.slice(0, 44)}${label.length > 44 ? "..." : ""}"`,
          subject
        );
      }
      return exists ? prev.filter((item) => item !== id) : [id, ...prev];
    });
  };

  const isBookmarked = (id: string) => bookmarks.includes(id);
  const getQuestionStatus = (id: string): PrepStatus =>
    statuses[id] || "not_started";

  const saveMockTestResult = (result: MockTestResult) => {
    setMockTestResults((prev) => [result, ...prev]);
    if (result.wrongQuestionIds.length > 0) {
      setWrongQuestionIds((prev) =>
        Array.from(new Set([...result.wrongQuestionIds, ...prev]))
      );
    }
    pushActivity(
      `Completed ${result.subjectName} Mock Test: ${result.score}/${result.totalMarks}`,
      result.subjectName
    );
  };

  const addPlannerTask = (title: string, subject: string) => {
    setPlannerTasks((prev) => [
      {
        id: `task-${Date.now()}`,
        title,
        subject,
        done: false,
      },
      ...prev,
    ]);
  };

  const togglePlannerTask = (id: string) => {
    setPlannerTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deletePlannerTask = (id: string) => {
    setPlannerTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const updateSettings = (partial: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const resetAllProgress = () => {
    setStatuses({});
    setCompletedTopics([]);
    setBookmarkedTopics([]);
    setDifficultTopics([]);
    setReviseLaterTopics([]);
    setTopicNotes({});
    setBookmarks([]);
    setWrongQuestionIds([]);
    setMockTestResults([]);
    setPlannerTasks(DEFAULT_PLANNER);
    setActivities(DEFAULT_ACTIVITIES);
  };

  return (
    <StudyContext.Provider
      value={{
        statuses,
        completedTopics,
        bookmarkedTopics,
        difficultTopics,
        reviseLaterTopics,
        topicNotes,
        bookmarks,
        wrongQuestionIds,
        mockTestResults,
        plannerTasks,
        activities,
        settings,
        setQuestionStatus,
        toggleTopicComplete,
        isTopicCompleted,
        toggleTopicBookmark,
        isTopicBookmarked,
        toggleTopicDifficult,
        isTopicDifficult,
        toggleTopicReviseLater,
        isTopicReviseLater,
        setTopicNote,
        getTopicNote,
        toggleBookmark,
        isBookmarked,
        getQuestionStatus,
        saveMockTestResult,
        addPlannerTask,
        togglePlannerTask,
        deletePlannerTask,
        updateSettings,
        resetAllProgress,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy must be used within StudyProvider");
  return ctx;
}
