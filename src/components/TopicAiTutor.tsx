"use client";

import React, { useState } from "react";
import { Sparkles, Send, Bot, User } from "lucide-react";

const QUICK_PROMPTS = [
  "Explain this like I am a beginner",
  "Explain this sentence",
  "Give an example",
  "Explain the formula",
  "Give me a memory trick",
  "Explain the derivation step by step",
  "Give me an exam-ready answer",
  "Ask me questions to check my understanding",
];

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
}

export function TopicAiTutor({
  topicId,
  topicTitle,
  teacherSource,
}: {
  topicId: string;
  topicTitle: string;
  teacherSource: string;
}) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: `I'm your AI Doubt-Solving Assistant for "${topicTitle}". Every answer is grounded primarily in ${teacherSource}. Pick a quick prompt below or ask your own question!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [modeLabel, setModeLabel] = useState<string>("Teacher-Notes Mode");

  const askTutor = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId, prompt: trimmed }),
      });
      const data = await res.json();
      if (data.mode === "ai") {
        setModeLabel("Live Gemini AI + Teacher Notes");
      } else if (data.mode === "teacher-notes") {
        setModeLabel("Teacher-Notes Mode (set GEMINI_API_KEY for live AI)");
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || data.error || "Could not generate response.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Network error while contacting the AI tutor.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="surface-card rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-[#C084FC]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-white">
              Study Assistant
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              Primary source: {teacherSource} · {modeLabel}
            </p>
          </div>
        </div>
      </div>

      {/* 8 Quick Prompts */}
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            disabled={loading}
            onClick={() => askTutor(qp)}
            className="rounded-lg border border-white/10 bg-[#0B0B0F] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#8B5CF6]/50 hover:bg-[#8B5CF6]/15 hover:text-white disabled:opacity-50"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Chat History */}
      <div className="mt-5 max-h-96 space-y-3 overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex gap-3 rounded-xl border p-4 text-sm leading-relaxed ${
              m.role === "assistant"
                ? "border-white/[0.07] bg-[#0B0B0F] text-white/90"
                : "border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-white"
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {m.role === "assistant" ? (
                <Bot className="h-4 w-4 text-[#C084FC]" />
              ) : (
                <User className="h-4 w-4 text-[#A1A1AA]" />
              )}
            </div>
            <div className="whitespace-pre-wrap">{m.text}</div>
          </div>
        ))}
        {loading && (
          <div className="rounded-xl border border-white/[0.07] bg-[#0B0B0F] p-4 text-xs text-[#A1A1AA]">
            Checking teacher&apos;s notes...
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askTutor(input);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask any doubt about this topic..."
          className="flex-1 rounded-xl border border-white/10 bg-[#0B0B0F] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] outline-none focus:border-[#8B5CF6]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A855F7] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          Ask
        </button>
      </form>
    </div>
  );
}
