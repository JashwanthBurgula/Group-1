"use client";

import React, { useState } from "react";
import {
  Bot,
  Lightbulb,
  MessageCircleQuestion,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { getAllLessons } from "@/lib/content";
import { answerDoubtGrounded, pickText, speakSunnyText, stopSunnySpeech } from "@/lib/sunny";
import { useProgress } from "./ProgressContext";

interface SunnyDrawerProps {
  open: boolean;
  onClose: () => void;
  activeLessonId?: string;
}

interface ChatMsg {
  role: "user" | "sunny";
  text: string;
  citations?: { chunkId: string; lessonId: string; sourceCitation: string }[];
  grounded?: boolean;
}

export function SunnyDrawer({ open, onClose, activeLessonId }: SunnyDrawerProps) {
  const { progress } = useProgress();
  const lang = progress.settings.language;
  const lessons = getAllLessons();
  const activeLesson = lessons.find((l) => l.lessonId === activeLessonId);

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "sunny",
      text: "Hi! I'm Sunny, your grounded TGPSC Group-I teacher. Ask me any doubt from the vetted syllabus notes—I cite exact lesson chunks and won't invent facts.",
      grounded: true,
    },
  ]);

  if (!open) return null;

  const pushSunnyReply = (msg: ChatMsg) => {
    setMessages((prev) => [...prev, msg]);
  };

  const handleAskDoubt = (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = input.trim();
    if (!q) return;
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    const res = answerDoubtGrounded(q, lessons, activeLessonId, lang);
    pushSunnyReply({
      role: "sunny",
      text: res.answer,
      citations: res.citations,
      grounded: res.grounded,
    });
  };

  const handleExplainSimpler = () => {
    if (!activeLesson) {
      pushSunnyReply({
        role: "sunny",
        text: "Open any lesson on the Level Map and tap 'Explain simpler' for a plain-language summary of that unit.",
        grounded: true,
      });
      return;
    }
    const summary = pickText(activeLesson.sunnyAssist.plainSummary, lang).value;
    pushSunnyReply({
      role: "sunny",
      text: `Simpler explanation for ${activeLesson.lessonId}:\n\n${summary}`,
      citations: [
        {
          chunkId: "plainSummary",
          lessonId: activeLesson.lessonId,
          sourceCitation: activeLesson.sources[0]?.citation ?? "Official Syllabus",
        },
      ],
      grounded: true,
    });
  };

  const handleMnemonic = () => {
    if (!activeLesson) {
      pushSunnyReply({
        role: "sunny",
        text: "Open any lesson to pull its verified mnemonic formula!",
        grounded: true,
      });
      return;
    }
    const m = activeLesson.steps.notesAndMnemonic.mnemonic;
    const text = `${m.hookTitle.en}\nFormula: ${m.formula.en}\n\n${m.breakdown
      .map((b) => `• ${b.en}`)
      .join("\n")}`;
    pushSunnyReply({
      role: "sunny",
      text,
      grounded: true,
    });
  };

  const handleQuickQuiz = () => {
    const pool = activeLesson
      ? activeLesson.steps.quickCheck.questions
      : lessons[0].steps.quickCheck.questions;
    const q = pool[Math.floor(Math.random() * pool.length)];
    const opts = q.options.map((o) => `${o.id}) ${o.text.en}`).join("\n");
    pushSunnyReply({
      role: "sunny",
      text: `Quick Drill (${q.topicTag}):\n${q.stem.en}\n\n${opts}\n\nAnswer: ${q.correctOptionId} — ${q.explanation.en}`,
      grounded: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-slate-200">
        <div className="flex items-center justify-between bg-slate-900 px-4 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold text-sm">Sunny AI Teacher</div>
              <div className="flex items-center gap-1 text-[11px] text-teal-300">
                <ShieldCheck className="h-3 w-3" />
                Grounded Local Corpus (Zero Hallucination)
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSunnySpeech();
              onClose();
            }}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
            aria-label="Close Sunny Drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <button
            type="button"
            onClick={handleExplainSimpler}
            className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-white px-3 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Explain simpler
          </button>
          <button
            type="button"
            onClick={handleMnemonic}
            className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-50"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Give a mnemonic
          </button>
          <button
            type="button"
            onClick={handleQuickQuiz}
            className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <MessageCircleQuestion className="h-3.5 w-3.5" />
            Quiz me on this
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 p-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-3.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "ml-8 bg-teal-700 text-white"
                  : "mr-4 bg-slate-100 text-slate-900 border border-slate-200"
              }`}
            >
              <div className="whitespace-pre-line">{m.text}</div>
              {m.role === "sunny" && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2">
                  <button
                    type="button"
                    onClick={() => speakSunnyText(m.text, lang, progress.settings.voiceRate)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-900"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Read aloud
                  </button>
                  {m.citations && m.citations.length > 0 && (
                    <span className="text-[11px] text-slate-500">
                      Source: {m.citations.map((c) => `${c.lessonId}/${c.chunkId}`).join(", ")}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAskDoubt} className="border-t border-slate-200 p-3 bg-white">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. 'What was the 1919 Farman?' or 'Article 371-D'"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
