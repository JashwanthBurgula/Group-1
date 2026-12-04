"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Flag,
  Play,
  RotateCcw,
  Timer,
} from "lucide-react";
import { useProgress } from "@/components/ProgressContext";
import { QuestionCard } from "@/components/QuestionCard";
import { buildTestPacks, type GeneratedTestPack } from "@/lib/content";
import { appendMistakes, recordTestAttempt } from "@/lib/storage";

export default function TestsPage() {
  const { progress, updateProgress } = useProgress();
  const lang = progress.settings.language;
  const packs = useMemo(() => buildTestPacks(), []);

  const [activePack, setActivePack] = useState<GeneratedTestPack | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, "A" | "B" | "C" | "D">>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [negativeMarking, setNegativeMarking] = useState(false);
  const [instantLearnMode, setInstantLearnMode] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [summary, setSummary] = useState<{
    score: number;
    maxScore: number;
    pct: number;
    correct: number;
    wrong: number;
    skipped: number;
    topicStats: Record<string, { correct: number; total: number }>;
  } | null>(null);

  useEffect(() => {
    if (!activePack || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activePack, submitted]);

  const startPack = (pack: GeneratedTestPack) => {
    setActivePack(pack);
    setCurrentIdx(0);
    setAnswers({});
    setMarked({});
    setSecondsLeft(pack.durationMinutes * 60);
    setSubmitted(false);
    setSummary(null);
  };

  const handleFinish = () => {
    if (!activePack) return;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const topicStats: Record<string, { correct: number; total: number }> = {};
    const mistakesToAdd: Parameters<typeof appendMistakes>[1] = [];

    for (const q of activePack.questions) {
      if (!topicStats[q.topicTag]) topicStats[q.topicTag] = { correct: 0, total: 0 };
      topicStats[q.topicTag].total += 1;

      const picked = answers[q.questionId];
      if (!picked) {
        skipped += 1;
      } else if (picked === q.correctOptionId) {
        correct += 1;
        topicStats[q.topicTag].correct += 1;
      } else {
        wrong += 1;
        mistakesToAdd.push({
          questionId: q.questionId,
          lessonOrTestId: activePack.id,
          levelId: q.sourceLevelId,
          topicTag: q.topicTag,
          stem: q.stem.en,
          chosenOptionId: picked,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation.en,
          reason: "Conceptual Gap",
        });
      }
    }

    const penalty = negativeMarking ? wrong * (1 / 3) : 0;
    const score = Number(Math.max(0, correct - penalty).toFixed(2));
    const maxScore = activePack.questions.length;
    const pct = Math.round((score / Math.max(1, maxScore)) * 100);
    const elapsed = activePack.durationMinutes * 60 - secondsLeft;

    setSubmitted(true);
    setSummary({ score, maxScore, pct, correct, wrong, skipped, topicStats });

    updateProgress((prev) => {
      let next = recordTestAttempt(prev, {
        attemptId: `ATT-${Date.now()}`,
        title: activePack.title,
        mode: activePack.mode,
        levelId: activePack.levelId,
        score,
        maxScore,
        percent: pct,
        correctCount: correct,
        wrongCount: wrong,
        skippedCount: skipped,
        durationSeconds: elapsed,
        topicBreakdown: topicStats,
        createdAt: new Date().toISOString(),
      });
      if (mistakesToAdd.length > 0) {
        next = appendMistakes(next, mistakesToAdd);
      }
      if (activePack.mode === "level_test" && pct >= 70) {
        const best = next.passedLevelTests[activePack.levelId]?.bestScorePercent ?? 0;
        next = {
          ...next,
          passedLevelTests: {
            ...next.passedLevelTests,
            [activePack.levelId]: {
              bestScorePercent: Math.max(best, pct),
              passedAt: new Date().toISOString(),
            },
          },
        };
      }
      return next;
    });
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  if (!activePack) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-slate-900 p-6 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold">Prelims Test Engine & Group-II Drills</h1>
            <p className="mt-1 text-sm text-slate-300">
              Level-weighted tests (never testing locked future topics), Checkpoint Cumulative Mocks, and Group-II
              crosswalk objective packs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold border border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={instantLearnMode}
                onChange={(e) => setInstantLearnMode(e.target.checked)}
                className="rounded"
              />
              <span>Instant Feedback (Show Answer on Pick)</span>
            </label>
            <label className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold border border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={negativeMarking}
                onChange={(e) => setNegativeMarking(e.target.checked)}
                className="rounded"
              />
              <span>Simulate -1/3 Negative Marking</span>
            </label>
          </div>
        </div>

        {(["level_test", "checkpoint_mock", "group2_drill"] as const).map((groupMode) => {
          const groupPacks = packs.filter((p) => p.mode === groupMode);
          const heading =
            groupMode === "level_test"
              ? "End-of-Level Weighted Tests (Pass ≥70%)"
              : groupMode === "checkpoint_mock"
              ? "Checkpoint Cumulative Prelims Mocks"
              : "TGPSC Group-II Crosswalk Objective Drills";
          return (
            <section key={groupMode} className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">{heading}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupPacks.map((pack) => {
                  const passed =
                    groupMode === "level_test"
                      ? progress.passedLevelTests[pack.levelId]
                      : undefined;
                  return (
                    <div
                      key={pack.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-teal-700">{pack.id}</span>
                          {passed && (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Best {passed.bestScorePercent}%
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 font-bold text-slate-900 text-sm">{pack.title}</h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {pack.questions.length} TGPSC-standard MCQs · {pack.durationMinutes} min timer
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => startPack(pack)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700 transition"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Start Timed Test
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  const currentQuestion = activePack.questions[currentIdx];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3 sticky top-16 z-20 shadow-xs">
        <div>
          <div className="text-xs font-bold text-teal-700">{activePack.id}</div>
          <h1 className="text-base font-extrabold text-slate-900">{activePack.title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {!submitted && (
            <button
              type="button"
              onClick={() => setInstantLearnMode((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                instantLearnMode
                  ? "border-teal-300 bg-teal-50 text-teal-800"
                  : "border-slate-300 bg-slate-50 text-slate-700"
              }`}
            >
              {instantLearnMode ? "Instant Feedback: ON" : "Exam Mode: Reveal at End"}
            </button>
          )}
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-mono font-bold text-amber-300">
            <Timer className="h-4 w-4" />
            {formatTimer(secondsLeft)}
          </div>
          {!submitted ? (
            <button
              type="button"
              onClick={handleFinish}
              className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              Submit Test
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActivePack(null)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" /> All Tests
            </button>
          )}
        </div>
      </div>

      {summary && (
        <div className="rounded-2xl border border-teal-300 bg-teal-50 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Award className="h-7 w-7 text-teal-700" />
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Score: {summary.score} / {summary.maxScore} ({summary.pct}%)
                </h2>
                <p className="text-xs text-slate-700">
                  Correct: {summary.correct} · Wrong: {summary.wrong} · Skipped: {summary.skipped}{" "}
                  {negativeMarking ? "(with -1/3 penalty)" : "(no negative marking)"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => startPack(activePack)}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {Object.entries(summary.topicStats).map(([topic, stat]) => (
              <div key={topic} className="rounded-lg bg-white border border-teal-200 p-2.5 text-xs">
                <div className="font-bold text-slate-900">{topic}</div>
                <div className="text-slate-600">
                  {stat.correct}/{stat.total} ({Math.round((stat.correct / stat.total) * 100)}%)
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-3 space-y-4">
          {submitted ? (
            activePack.questions.map((q, idx) => (
              <QuestionCard
                key={q.questionId}
                question={q}
                index={idx}
                lang={lang}
                selectedOption={answers[q.questionId]}
                onSelect={() => undefined}
                showAnswerFeedback={true}
              />
            ))
          ) : (
            <>
              <QuestionCard
                question={currentQuestion}
                index={currentIdx}
                lang={lang}
                selectedOption={answers[currentQuestion.questionId]}
                onSelect={(opt) =>
                  setAnswers((prev) =>
                    instantLearnMode && prev[currentQuestion.questionId]
                      ? prev
                      : { ...prev, [currentQuestion.questionId]: opt }
                  )
                }
                showAnswerFeedback={false}
                instantFeedback={instantLearnMode}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setMarked((prev) => ({
                      ...prev,
                      [currentQuestion.questionId]: !prev[currentQuestion.questionId],
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                    marked[currentQuestion.questionId]
                      ? "border-amber-400 bg-amber-50 text-amber-800"
                      : "border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {marked[currentQuestion.questionId] ? "Marked for Review" : "Mark for Review"}
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={currentIdx === activePack.questions.length - 1}
                    onClick={() =>
                      setCurrentIdx((i) => Math.min(activePack.questions.length - 1, i + 1))
                    }
                    className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-40"
                  >
                    Save & Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Question Palette */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 h-fit space-y-3">
          <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
            <ClipboardCheck className="h-4 w-4 text-teal-700" />
            Question Palette
          </div>
          <div className="grid grid-cols-5 gap-2">
            {activePack.questions.map((q, idx) => {
              const answered = Boolean(answers[q.questionId]);
              const isMarked = Boolean(marked[q.questionId]);
              const isCurr = idx === currentIdx && !submitted;
              let cls = "border-slate-200 bg-slate-50 text-slate-700";
              if (submitted || (instantLearnMode && answered)) {
                cls =
                  answers[q.questionId] === q.correctOptionId
                    ? "border-emerald-500 bg-emerald-100 text-emerald-900"
                    : "border-rose-400 bg-rose-100 text-rose-900";
              } else if (isMarked) {
                cls = "border-amber-500 bg-amber-100 text-amber-950";
              } else if (answered) {
                cls = "border-teal-600 bg-teal-600 text-white";
              }
              return (
                <button
                  key={q.questionId}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-lg border text-xs font-bold ${cls} ${
                    isCurr ? "ring-2 ring-slate-900" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 space-y-1">
            <div>Answered: {Object.keys(answers).length}/{activePack.questions.length}</div>
            <div>Marked: {Object.values(marked).filter(Boolean).length}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
