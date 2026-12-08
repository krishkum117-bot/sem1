import englishRaw from "@data/english.json";
import physicsRaw from "@data/physics.json";
import eeeRaw from "@data/eee.json";
import examPatternRaw from "@data/exam_pattern.json";
import topicGuidesRaw from "@data/topic_guides.json";

export type PrepStatus = "not_started" | "in_progress" | "revised" | "mastered";

export interface TopicItem {
  topic: string;
  subtopics: string[];
  explanation: string;
  source_origin?: string;
  teacher_source?: string;
}

export type PriorityLevel = "HIGH PRIORITY" | "MEDIUM PRIORITY" | "LOWER PRIORITY";

export interface QuestionItem {
  id: string;
  question: string;
  unit: number;
  topic: string;
  subtopic: string;
  marks: number;
  source_marks: number;
  question_type: string;
  source_document: string;
  source_origin?: string;
  priority_basis?: string;
  is_important: boolean;
  is_repeated: boolean;
  repeated_in: string[];
  priority_score: number;
  priority_level: PriorityLevel;
  appearance_count: number;
  ranking_reason: string;
  classification: string;
  exam_part: string;
  matched_topic: string;
  matched_topic_id: string | null;
  complete_answer: string;
  answer_length_label?: string;
  answers_by_marks?: {
    two_mark: string;
    four_mark: string;
    twelve_mark: string;
  };
  key_points: string[];
  either_or_group: string | null;
  preparation_status: PrepStatus;
}

export interface UnitData {
  unit_number: number;
  title: string;
  topics: TopicItem[];
  questions: QuestionItem[];
  missing_notice?: string;
}

export interface SubjectData {
  slug: "english" | "physics" | "eee";
  subject: string;
  course_code: string;
  course_title: string;
  tagline: string;
  source_documents: string[];
  units: UnitData[];
}

export const EXAM_PATTERN = examPatternRaw;

export const SUBJECTS: SubjectData[] = [
  {
    ...(englishRaw as Omit<SubjectData, "slug" | "tagline">),
    slug: "english",
    tagline: "Critical communication, technical writing, research literacy & identity",
  },
  {
    ...(physicsRaw as Omit<SubjectData, "slug" | "tagline">),
    slug: "physics",
    tagline: "Computational physics, statistical mechanics, quantum computing & sensors",
  },
  {
    ...(eeeRaw as Omit<SubjectData, "slug" | "tagline">),
    slug: "eee",
    tagline: "Circuits, semiconductor devices, digital logic & electrical machines",
  },
];

export function getSubjectBySlug(slug: string): SubjectData | undefined {
  return SUBJECTS.find((s) => s.slug === slug.toLowerCase());
}

export function getTopicId(
  subjectSlug: string,
  unitNumber: number,
  topicIndex: number
): string {
  return `${subjectSlug.toUpperCase()}-U${unitNumber}-T${topicIndex + 1}`;
}

export interface EnrichedQuestion extends QuestionItem {
  subjectSlug: "english" | "physics" | "eee";
  subjectName: string;
  courseCode: string;
}

export function getAllQuestions(): EnrichedQuestion[] {
  const all: EnrichedQuestion[] = [];
  for (const subj of SUBJECTS) {
    for (const unit of subj.units) {
      for (const q of unit.questions) {
        all.push({
          ...q,
          subjectSlug: subj.slug,
          subjectName: subj.subject,
          courseCode: subj.course_code,
        });
      }
    }
  }
  return all;
}

export function getQuestionById(id: string): EnrichedQuestion | undefined {
  return getAllQuestions().find((q) => q.id === id);
}

export function getTotalTopicsCount(): number {
  return SUBJECTS.reduce(
    (sum, s) => sum + s.units.reduce((uSum, u) => uSum + u.topics.length, 0),
    0
  );
}

export function getEstimatedStatusLabel(pct: number): string {
  if (pct === 0) return "Not Started";
  if (pct < 40) return "In Progress";
  if (pct < 80) return "On Track";
  return "Mastered";
}

export interface TopicGuide {
  topic_id: string;
  subject: string;
  subject_slug: string;
  unit_number: number;
  unit_title: string;
  topic: string;
  subtopics: string[];
  source_origin?: string;
  teacher_source: string;
  teacher_excerpts: string[];
  sections: {
    what_is_this: string;
    why_we_study: string;
    basic_concepts: string[];
    detailed_explanation: string;
    important_definitions: string[];
    important_formulas: string[];
    step_by_step_derivation: string[];
    solved_example: string;
    diagram_ascii: string;
    real_world_applications: string[];
    quick_revision_notes: string[];
    exam_ready_answers: {
      two_mark: string;
      four_mark: string;
      twelve_mark: string;
    };
  };
}

export function getTopicGuide(topicId: string): TopicGuide | undefined {
  return (topicGuidesRaw as Record<string, TopicGuide>)[topicId];
}
