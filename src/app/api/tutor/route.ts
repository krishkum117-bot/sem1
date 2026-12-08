import { NextRequest, NextResponse } from "next/server";
import topicGuidesRaw from "@data/topic_guides.json";
import type { TopicGuide } from "@/lib/academic-data";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { topicId, prompt } = body as { topicId?: string; prompt?: string };

    if (!topicId || !prompt) {
      return NextResponse.json(
        { error: "topicId and prompt are required" },
        { status: 400 }
      );
    }

    const guide = (topicGuidesRaw as Record<string, TopicGuide>)[topicId];
    if (!guide) {
      return NextResponse.json(
        { error: "Topic guide not found" },
        { status: 404 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const s = guide.sections;

    // 1. Live AI generation when GEMINI_API_KEY is securely configured on the server
    if (apiKey) {
      const systemContext = [
        `You are a beginner-friendly semester exam tutor for ${guide.subject} (Unit ${guide.unit_number}: ${guide.unit_title}).`,
        `Topic: ${guide.topic}`,
        `Subtopics: ${guide.subtopics.join(", ")}`,
        `Primary Teacher Source: ${guide.teacher_source}`,
        `Teacher Excerpts:\n${guide.teacher_excerpts.map((e) => `- ${e}`).join("\n")}`,
        `Core Explanation: ${s.what_is_this} ${s.detailed_explanation}`,
        `Formulas: ${s.important_formulas.join("; ") || "None"}`,
        `Rules: Always ground your answer in the teacher's material first, label [From Teacher's Material] vs [External Clarification], and keep explanations clear for a beginner.`,
      ].join("\n\n");

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemContext}\n\nStudent Question: ${prompt}` }],
              },
            ],
          }),
        }
      );

      if (geminiRes.ok) {
        const geminiData = await geminiRes.json();
        const aiText =
          geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (aiText.trim()) {
          return NextResponse.json({
            reply: aiText.trim(),
            source: guide.teacher_source,
            mode: "ai",
          });
        }
      }
    }

    // 2. Honest Teacher-Notes Retrieval Fallback when no AI API key is configured
    const low = prompt.toLowerCase();
    const excerptBlock =
      guide.teacher_excerpts.length > 0
        ? `\n\n[From Teacher's Material — ${guide.teacher_source}]\n• ${guide.teacher_excerpts[0]}`
        : `\n\n[Primary Source: ${guide.teacher_source}]`;

    let reply = "";

    if (low.includes("beginner")) {
      reply =
        `[From Teacher's Material — ${guide.teacher_source}]\n` +
        `${s.what_is_this}\n\n` +
        `[Beginner Breakdown]\n` +
        `${s.why_we_study}\n` +
        s.basic_concepts.map((c, i) => `${i + 1}. ${c}`).join("\n");
    } else if (low.includes("sentence")) {
      reply =
        `[From Teacher's Material — ${guide.teacher_source}]\n` +
        `${guide.teacher_excerpts[0] || s.detailed_explanation}\n\n` +
        `[Plain-English Summary]\n` +
        `${s.what_is_this}`;
    } else if (low.includes("example")) {
      reply =
        `[From Teacher's Material — ${guide.teacher_source}]\n` +
        `Example:\n${s.solved_example}\n\n` +
        `[Applications]\n` +
        s.real_world_applications.map((a) => `• ${a}`).join("\n");
    } else if (low.includes("formula")) {
      if (s.important_formulas.length > 0) {
        reply =
          `[From Teacher's Material — ${guide.teacher_source}]\n` +
          `Key Formulas:\n` +
          s.important_formulas.map((f) => `• ${f}`).join("\n");
      } else {
        reply =
          `[From Teacher's Material — ${guide.teacher_source}]\n` +
          `${guide.topic} is conceptual rather than formula-driven. Key points:\n` +
          guide.subtopics.map((sub, i) => `${i + 1}. ${sub}`).join("\n");
      }
    } else if (low.includes("memory") || low.includes("trick")) {
      const initials = guide.subtopics
        .map((sub) => sub.trim().charAt(0).toUpperCase())
        .join(" - ");
      reply =
        `[Study Anchor — ${guide.topic}]\n` +
        `Sequence: "${initials}" → ${guide.subtopics.join(" → ")}\n\n` +
        `[From Teacher's Material — ${guide.teacher_source}]\n` +
        `${s.quick_revision_notes[0] || s.what_is_this}`;
    } else if (low.includes("derivation")) {
      if (s.step_by_step_derivation.length > 0) {
        reply =
          `[From Teacher's Material — ${guide.teacher_source}]\n` +
          s.step_by_step_derivation
            .map((step, i) => `Step ${i + 1}: ${step}`)
            .join("\n");
      } else {
        reply =
          `[From Teacher's Material — ${guide.teacher_source}]\n` +
          `No formal derivation required; follow these core steps:\n` +
          s.basic_concepts.map((c, i) => `Step ${i + 1}: ${c}`).join("\n");
      }
    } else if (low.includes("exam-ready") || low.includes("exam ready")) {
      reply =
        `[From Teacher's Material — ${guide.teacher_source}]\n` +
        `• 2-Mark Answer:\n${s.exam_ready_answers.two_mark}\n\n` +
        `• 4-Mark Answer:\n${s.exam_ready_answers.four_mark}\n\n` +
        `• 12-Mark Structure:\n${s.exam_ready_answers.twelve_mark}`;
    } else if (low.includes("check my understanding") || low.includes("ask me")) {
      reply =
        `[Self-Check Prompts — ${guide.topic}]\n` +
        `1. (2 Marks) Define ${guide.topic}.\n` +
        `2. (4 Marks) Explain ${guide.subtopics[0] || guide.topic} with an example.\n` +
        `3. (12 Marks) Outline the complete structure of ${guide.topic} and one application.`;
    } else {
      reply =
        `[From Teacher's Material — ${guide.teacher_source}]\n` +
        `${s.detailed_explanation}${excerptBlock}`;
    }

    return NextResponse.json({
      reply,
      source: guide.teacher_source,
      mode: "teacher-notes",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process tutor request" },
      { status: 500 }
    );
  }
}
