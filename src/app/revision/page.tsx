"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Layers,
  RotateCcw,
} from "lucide-react";
import { useProgress } from "@/components/ProgressContext";
import { getAllFlashcards } from "@/lib/content";
import {
  scheduleSm2Card,
  todayIso,
  toggleMistakeResolved,
  updateMistakeReason,
} from "@/lib/storage";
import { pickText } from "@/lib/sunny";
import type { MistakeReason } from "@/lib/types";

const DAILY_ROUTINE = [
  { id: "CA", label: "Newspaper & Current Affairs (1 hr, short syllabus-tagged notes)" },
  { id: "CORE", label: "Main Study Block: Core Syllabus Topic + 1-Page Note (3–4 hrs)" },
  { id: "REV", label: "Spaced Repetition Revision: Flashcards & Old Notes (1 hr)" },
  { id: "PRAC", label: "Practice Block: MCQs / Reasoning-DI / 1 Mains Answer (1 hr)" },
];

export default function RevisionPage() {
  const { progress, updateProgress, updateSettings } = useProgress();
  const lang = progress.settings.language;
  const allCards = useMemo(() => getAllFlashcards(), []);
  const today = todayIso();

  const [tab, setTab] = useState<"flashcards" | "mistakes" | "planner">("flashcards");
  const [showBack, setShowBack] = useState(false);

  const dueCards = useMemo(() => {
    return allCards.filter((card) => {
      const state = progress.flashcards[card.cardId];
      return state ? state.nextDueDate <= today : false;
    });
  }, [allCards, progress.flashcards, today]);

  const activeCard = dueCards[0] ?? allCards[0];

  const handleRateCard = (quality: 1 | 3 | 4 | 5) => {
    if (!activeCard) return;
    updateProgress((prev) => ({
      ...prev,
      flashcards: {
        ...prev.flashcards,
        [activeCard.cardId]: scheduleSm2Card(
          prev.flashcards[activeCard.cardId],
          activeCard.cardId,
          activeCard.lessonId,
          activeCard.levelId,
          quality
        ),
      },
    }));
    setShowBack(false);
  };

  // Adaptive planner calculations
  const daysLeft = useMemo(() => {
    const target = new Date(`${progress.settings.targetExamDate}T00:00:00`);
    const now = new Date();
    return Math.max(14, Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  }, [progress.settings.targetExamDate]);

  const phases = useMemo(() => {
    const p0 = Math.max(5, Math.round(daysLeft * 0.05));
    const p1 = Math.max(14, Math.round(daysLeft * 0.42));
    const p2 = Math.max(10, Math.round(daysLeft * 0.18));
    const p3 = Math.max(14, Math.round(daysLeft * 0.25));
    const p4 = Math.max(7, daysLeft - (p0 + p1 + p2 + p3));
    return [
      { name: "Phase 0: Foundation & Diagnostic", days: p0, focus: "Syllabus map, L0 Diagnostic, daily newspaper habit." },
      { name: "Phase 1: Core GS & Telangana Movement", days: p1, focus: "L1 Telangana Movement → L2 Polity → L3 Economy → L4 History → L5 Geo → L6 Env/S&T." },
      { name: "Phase 2: Prelims Sprint & PYQs", days: p2, focus: "L7 Reasoning/DI, Checkpoint Mocks, Group-II Crosswalk Drills." },
      { name: "Phase 3: Mains & Qualifying English", days: p3, focus: "L8 English, L9 Paper-I Essays, daily rubric-graded answers." },
      { name: "Phase 4: Final Polish & Revision", days: p4, focus: "Mistake Notebook zeroing, SM-2 final sweep, full simulations." },
    ];
  }, [daysLeft]);

  const todayDone = progress.dailyChecklist[today] ?? [];

  const toggleRoutineBlock = (id: string) => {
    updateProgress((prev) => {
      const existing = prev.dailyChecklist[today] ?? [];
      const next = existing.includes(id)
        ? existing.filter((x) => x !== id)
        : [...existing, id];
      return {
        ...prev,
        dailyChecklist: { ...prev.dailyChecklist, [today]: next },
      };
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900 p-6 text-white">
        <h1 className="text-2xl font-extrabold">Spaced Repetition, Mistake Notebook & Study Planner</h1>
        <p className="mt-1 text-sm text-slate-300">
          Memory is built in spaced cycles (Day 1 → 7 → 30 → 90) and by eliminating repeated mistakes.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("flashcards")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
              tab === "flashcards" ? "bg-teal-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            SM-2 Flashcards ({dueCards.length} Due)
          </button>
          <button
            type="button"
            onClick={() => setTab("mistakes")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
              tab === "mistakes" ? "bg-teal-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Mistake Notebook ({progress.mistakes.filter((m) => !m.resolved).length} Open)
          </button>
          <button
            type="button"
            onClick={() => setTab("planner")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
              tab === "planner" ? "bg-teal-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Adaptive Study Planner
          </button>
        </div>
      </div>

      {/* TAB 1: FLASHCARDS */}
      {tab === "flashcards" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-teal-700" />
              <div>
                <h2 className="font-bold text-slate-900">
                  {dueCards.length > 0
                    ? `${dueCards.length} Due Card(s) Today`
                    : "All Queued Cards Caught Up — Practice Preview Card"}
                </h2>
                <p className="text-xs text-slate-500">
                  Total cards queued: {Object.keys(progress.flashcards).length} / {allCards.length}
                </p>
              </div>
            </div>
          </div>

          {activeCard && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center space-y-4">
              <div className="text-xs font-bold text-teal-700">
                {activeCard.levelId} · {activeCard.lessonTitle}
              </div>
              <div className="text-lg font-extrabold text-slate-900">
                {pickText(activeCard.front, lang).value}
              </div>

              {showBack ? (
                <div className="rounded-xl bg-white border border-teal-200 p-4 text-sm text-slate-800 max-w-2xl mx-auto">
                  {pickText(activeCard.back, lang).value}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowBack(true)}
                  className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
                >
                  Reveal Answer
                </button>
              )}

              {showBack && (
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleRateCard(1)}
                    className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    Again (1d)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRateCard(3)}
                    className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    Hard (1–3d)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRateCard(4)}
                    className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white"
                  >
                    Good (7d→30d)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRateCard(5)}
                    className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
                  >
                    Easy (14d+)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MISTAKE NOTEBOOK */}
      {tab === "mistakes" && (
        <div className="space-y-3">
          {progress.mistakes.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              No mistakes logged yet. Any wrong answer in Lesson Mastery Quizzes or Prelims Tests automatically
              appears here for review.
            </div>
          ) : (
            progress.mistakes.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-4 space-y-2 ${
                  m.resolved ? "border-emerald-200 bg-emerald-50/40 opacity-75" : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <AlertCircle className="h-4 w-4 text-rose-600" />
                    <span className="font-bold text-slate-900">{m.levelId} · {m.topicTag}</span>
                    <span className="text-slate-500">({m.lessonOrTestId})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={m.reason}
                      onChange={(e) =>
                        updateProgress((prev) =>
                          updateMistakeReason(prev, m.id, e.target.value as MistakeReason)
                        )
                      }
                      className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold"
                    >
                      <option value="Conceptual Gap">Conceptual Gap</option>
                      <option value="Fact / Date Slip">Fact / Date Slip</option>
                      <option value="Reading / Statement Trap">Reading / Statement Trap</option>
                      <option value="Time Pressure">Time Pressure</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => updateProgress((prev) => toggleMistakeResolved(prev, m.id))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      {m.resolved ? <RotateCcw className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                      {m.resolved ? "Reopen" : "Mark Fixed"}
                    </button>
                  </div>
                </div>
                <p className="text-sm font-semibold text-slate-900">{m.stem}</p>
                <div className="text-xs text-slate-700">
                  Picked: <strong className="text-rose-700">{m.chosenOptionId}</strong> · Correct:{" "}
                  <strong className="text-emerald-700">{m.correctOptionId}</strong> — {m.explanation}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: ADAPTIVE STUDY PLANNER */}
      {tab === "planner" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-teal-700" />
                <h2 className="font-bold text-slate-900">Exam-Date Phase Roadmap ({daysLeft} days)</h2>
              </div>
              <input
                type="date"
                value={progress.settings.targetExamDate}
                onChange={(e) => updateSettings({ targetExamDate: e.target.value })}
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold"
              />
            </div>

            <div className="space-y-2.5">
              {phases.map((ph) => (
                <div key={ph.name} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span>{ph.name}</span>
                    <span className="text-teal-700">{ph.days} days</span>
                  </div>
                  <p className="mt-1 text-slate-600">{ph.focus}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="font-bold text-slate-900">Today&apos;s 6-Hour Study Routine ({today})</h2>
            <div className="space-y-2.5">
              {DAILY_ROUTINE.map((block) => {
                const checked = todayDone.includes(block.id);
                return (
                  <label
                    key={block.id}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm cursor-pointer ${
                      checked
                        ? "border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold"
                        : "border-slate-200 bg-white text-slate-800"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRoutineBlock(block.id)}
                      className="h-4 w-4 accent-teal-700"
                    />
                    <span>{block.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
