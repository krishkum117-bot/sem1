# STUDY OS — Semester Examination Preparation Workspace

An AI-powered semester examination preparation platform built for **English (`26LCA1001J`)**, **Physics (`26PYB1001J`)**, and **EEE (`26EEE1001T`)** following the **SRMIST 2026 Regulations** examination pattern (100 Marks · 3 Hours).

## Project Structure

- `data/` — Structured, source-traceable academic JSON database:
  - `english.json`, `physics.json`, `eee.json` (15 units, 462 questions with documentary evidence)
  - `topic_guides.json` (51 beginner-friendly 12-section topic guides with teacher excerpts)
  - `exam_pattern.json` (SRMIST 2026 2M/4M/12M pattern)
  - `user_progress.json` (persisted student progress, notes, bookmarks, planner tasks, and mock test results)
- `src/app/` — Next.js App Router pages & API routes:
  - `/` — Landing page
  - `/dashboard` — Main Semester Dashboard
  - `/subjects`, `/subjects/[slug]` — Subject Dashboards (English, Physics, EEE)
  - `/subjects/[slug]/units/[unit]` — Unit Learning Pages (8 sections)
  - `/subjects/[slug]/units/[unit]/topics/[topicIndex]` — 12-Section Topic Learning Page + Study Assistant
  - `/question-bank` — 6-Filter Intelligent Question Bank + Part A/B/C Exam Pattern View
  - `/questions/[id]` — Dedicated Question Detail Page
  - `/mock-tests`, `/mock-tests/[slug]` — 100-Mark, 3-Hour Mock Examination System + Self-Evaluation Rubric
  - `/revision` — Revision Dashboard + Quick Revision Mode
  - `/planner` — Daily Study Targets & Checklist
  - `/progress`, `/bookmarks`, `/important-questions`, `/repeated-questions`, `/settings`
  - `/api/state` — Disk-backed persistence (`data/user_progress.json`)
  - `/api/tutor` — Teacher-grounded Study Assistant (uses `GEMINI_API_KEY` if configured, otherwise transparent Teacher-Notes Retrieval Mode)
- `src/components/` — Reusable UI components (`Navbar`, `DashboardShell`, `SubjectCard`, `QuestionCard`, `TopicAiTutor`, `StudyProvider`)

## Setup & Running Locally

1. Navigate to the project directory:
   ```bash
   cd C:\Users\krish\.gemini\antigravity\scratch\sem-exam-prep
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. *(Optional)* Enable live Gemini AI responses in `/api/tutor` by copying `.env.example` to `.env.local` and adding your key:
   ```bash
   GEMINI_API_KEY=your_api_key_here
   ```
4. Run in development mode:
   ```bash
   npm run dev
   ```
   Or build and run in production mode:
   ```bash
   npm run build
   npm run start
   ```
5. Open `http://localhost:3000` in your browser.
