"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Layers,
  Lightbulb,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { useProgress } from "@/components/ProgressContext";
import { QuestionCard } from "@/components/QuestionCard";
import { getLessonById, getLevelById, getNextLessonId, isLessonUnlocked } from "@/lib/content";
import { appendMistakes, enqueueLessonFlashcards } from "@/lib/storage";
import { pickText, speakSunnyText, stopSunnySpeech } from "@/lib/sunny";

const STEP_LABELS = [
  "1. Sunny Voice & Script",
  "2. Notes & Mnemonic",
  "3. Timeline / Flowchart",
  "4. Quick Check",
  "5. Mastery Quiz (≥70%)",
  "6. Flashcard Deck",
];

export default function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = use(params);
  const { progress, updateProgress, updateSettings } = useProgress();
  const lang = progress.settings.language;

  const lesson = getLessonById(lessonId);
  const level = lesson ? getLevelById(lesson.levelId) : undefined;
  const levelLessonRef = level?.lessons.find((l) => l.lessonId === lessonId);
  const unlocked =
    level && levelLessonRef ? isLessonUnlocked(level, levelLessonRef.order, progress) : true;

  const [stepIdx, setStepIdx] = useState(0);
  const [speakingSegmentId, setSpeakingSegmentId] = useState<string | null>(null);

  // Step 4 Quick Check state
  const [qcAnswers, setQcAnswers] = useState<Record<string, "A" | "B" | "C" | "D">>({});
  const [qcSubmitted, setQcSubmitted] = useState(false);

  // Step 5 Mastery Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, "A" | "B" | "C" | "D">>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState<{ score: number; total: number; pct: number; passed: boolean } | null>(null);

  // Step 6 Flashcards flip state
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [deckEnqueued, setDeckEnqueued] = useState(false);

  useEffect(() => {
    return () => stopSunnySpeech();
  }, []);

  if (!lesson || !level) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">Lesson not found</h1>
        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-teal-700 hover:underline">
          ← Back to Level Map
        </Link>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-8 text-center space-y-3">
        <Lock className="h-10 w-10 text-amber-600 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Lesson Locked by 70% Mastery Gate</h1>
        <p className="text-sm text-slate-700 max-w-md mx-auto">
          Pass the previous lesson&apos;s Mastery Quiz with 70% or higher to unlock{" "}
          <strong>{lesson.title.en}</strong>, or toggle <strong>Free Explore</strong> in the top bar.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Level Map
        </Link>
      </div>
    );
  }

  const nextLessonId = getNextLessonId(lesson.lessonId);
  const passedBefore = progress.passedLessons[lesson.lessonId];

  const handleSpeakSegment = (segId: string, text: string) => {
    if (speakingSegmentId === segId) {
      stopSunnySpeech();
      setSpeakingSegmentId(null);
      return;
    }
    setSpeakingSegmentId(segId);
    const ok = speakSunnyText(text, lang, progress.settings.voiceRate, () => {
      setSpeakingSegmentId(null);
    });
    if (!ok) setSpeakingSegmentId(null);
  };

  const handleSpeakAll = () => {
    const full = lesson.steps.sunnyScript
      .map((s) => `${pickText(s.heading, lang).value}. ${pickText(s.spokenText, lang).value}`)
      .join(" ");
    setSpeakingSegmentId("ALL");
    const ok = speakSunnyText(full, lang, progress.settings.voiceRate, () => {
      setSpeakingSegmentId(null);
    });
    if (!ok) setSpeakingSegmentId(null);
  };

  const handleSubmitMasteryQuiz = () => {
    const qs = lesson.steps.lessonQuiz.questions;
    let correct = 0;
    const mistakesToAdd: Parameters<typeof appendMistakes>[1] = [];

    for (const q of qs) {
      const picked = quizAnswers[q.questionId];
      if (picked === q.correctOptionId) {
        correct += 1;
      } else {
        mistakesToAdd.push({
          questionId: q.questionId,
          lessonOrTestId: lesson.lessonId,
          levelId: lesson.levelId,
          topicTag: q.topicTag,
          stem: q.stem.en,
          chosenOptionId: picked ?? "Skipped",
          correctOptionId: q.correctOptionId,
          explanation: q.explanation.en,
          reason: "Conceptual Gap",
        });
      }
    }

    const pct = Math.round((correct / qs.length) * 100);
    const passed = pct >= lesson.steps.lessonQuiz.passingScorePercent;
    setQuizSubmitted(true);
    setQuizResult({ score: correct, total: qs.length, pct, passed });

    updateProgress((prev) => {
      let next = prev;
      if (mistakesToAdd.length > 0) {
        next = appendMistakes(next, mistakesToAdd);
      }
      if (passed) {
        const existingBest = next.passedLessons[lesson.lessonId]?.bestScorePercent ?? 0;
        next = {
          ...next,
          passedLessons: {
            ...next.passedLessons,
            [lesson.lessonId]: {
              bestScorePercent: Math.max(existingBest, pct),
              passedAt: new Date().toISOString(),
            },
          },
        };
        next = enqueueLessonFlashcards(
          next,
          lesson.lessonId,
          lesson.levelId,
          lesson.steps.flashcards.map((c) => c.cardId)
        );
      }
      return next;
    });
    if (passed) setDeckEnqueued(true);
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Header breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {level.levelId} Level Map
          </Link>
          <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
            {pickText(lesson.title, lang).value}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-emerald-800 border border-emerald-200 font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              {lesson.reviewStatus === "human_verified" ? "Verified Syllabus Content" : "Draft"}
            </span>
            <span>Units: {lesson.officialUnitRefs.join(", ")}</span>
            {passedBefore && (
              <span className="inline-flex items-center gap-1 rounded bg-teal-50 px-2 py-0.5 text-teal-800 font-bold border border-teal-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Passed ({passedBefore.bestScorePercent}%)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 6-Step Progress Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {STEP_LABELS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStepIdx(idx)}
            className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
              stepIdx === idx
                ? "border-teal-600 bg-teal-700 text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* STEP 1: SUNNY SPOKEN EXPLANATION */}
      {stepIdx === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
                <Volume2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Sunny&apos;s Spoken Explanation</h2>
                <p className="text-xs text-slate-500">
                  Web Speech API voice + synchronized syllabus text ({lang === "te" ? "Telugu / EN fallback" : "English"})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs text-slate-600 flex items-center gap-1.5">
                Speed:
                <select
                  value={progress.settings.voiceRate}
                  onChange={(e) => updateSettings({ voiceRate: Number(e.target.value) })}
                  className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold"
                >
                  <option value={0.85}>0.85x</option>
                  <option value={1}>1.0x</option>
                  <option value={1.25}>1.25x</option>
                </select>
              </label>

              {speakingSegmentId === "ALL" ? (
                <button
                  type="button"
                  onClick={() => {
                    stopSunnySpeech();
                    setSpeakingSegmentId(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white"
                >
                  <Square className="h-3.5 w-3.5" />
                  Stop Voice
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSpeakAll}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Play className="h-3.5 w-3.5" />
                  Listen to Full Lesson
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {lesson.steps.sunnyScript.map((seg) => {
              const heading = pickText(seg.heading, lang);
              const spoken = pickText(seg.spokenText, lang);
              const isActive = speakingSegmentId === seg.segmentId;
              return (
                <div
                  key={seg.segmentId}
                  className={`rounded-xl border p-4 transition ${
                    isActive
                      ? "border-teal-500 bg-teal-50/50"
                      : "border-slate-200 bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">{heading.value}</h3>
                    <button
                      type="button"
                      onClick={() => handleSpeakSegment(seg.segmentId, spoken.value)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-teal-500"
                    >
                      {isActive ? <Pause className="h-3.5 w-3.5 text-rose-600" /> : <Play className="h-3.5 w-3.5 text-teal-700" />}
                      {isActive ? "Stop" : "Play Segment"}
                    </button>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">{spoken.value}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: NOTES & MNEMONIC */}
      {stepIdx === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900">One-Page Syllabus Notes</h2>
            </div>
            {lesson.steps.notesAndMnemonic.onePageNotes.map((sec, idx) => (
              <div key={idx} className="space-y-2">
                <h3 className="font-bold text-slate-800">{pickText(sec.heading, lang).value}</h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
                  {sec.bullets.map((b, i) => (
                    <li key={i}>{pickText(b, lang).value}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-amber-900">
              <Lightbulb className="h-5 w-5 text-amber-600" />
              <h2 className="text-lg font-bold">Memory Hook & Mnemonic</h2>
            </div>
            <div className="font-bold text-slate-900 text-sm">
              {pickText(lesson.steps.notesAndMnemonic.mnemonic.hookTitle, lang).value}
            </div>
            <div className="rounded-xl bg-white border border-amber-200 p-3 font-mono text-xs sm:text-sm font-bold text-amber-900">
              {pickText(lesson.steps.notesAndMnemonic.mnemonic.formula, lang).value}
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800">
              {lesson.steps.notesAndMnemonic.mnemonic.breakdown.map((item, idx) => (
                <li key={idx}>• {pickText(item, lang).value}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* STEP 3: TIMELINE / FLOWCHART */}
      {stepIdx === 2 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-teal-700" />
            <h2 className="text-lg font-bold text-slate-900">
              Examples & Visual {lesson.steps.examplesAndTimeline.visualType.replace("_", " ").toUpperCase()}
            </h2>
          </div>

          <div className="space-y-3 border-l-2 border-teal-600 pl-5 ml-2">
            {lesson.steps.examplesAndTimeline.items.map((item, idx) => (
              <div key={idx} className="relative rounded-xl border border-slate-200 bg-slate-50 p-4">
                <span className="inline-block rounded-full bg-teal-700 px-2.5 py-0.5 text-xs font-bold text-white mb-1.5">
                  {item.label}
                </span>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  {pickText(item.title, lang).value}
                </h3>
                <p className="mt-1 text-sm text-slate-700">{pickText(item.detail, lang).value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 4: QUICK CHECK */}
      {stepIdx === 3 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Quick Check (Un-gated Recall Drill)</h2>
              <p className="text-xs text-slate-600">
                Click any option to see the correct answer and explanation immediately.
              </p>
            </div>
            {!qcSubmitted ? (
              <button
                type="button"
                onClick={() => setQcSubmitted(true)}
                className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                Check Quick Answers
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQcAnswers({});
                  setQcSubmitted(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Retry
              </button>
            )}
          </div>

          {lesson.steps.quickCheck.questions.map((q, idx) => (
            <QuestionCard
              key={q.questionId}
              question={q}
              index={idx}
              lang={lang}
              selectedOption={qcAnswers[q.questionId]}
              onSelect={(opt) => setQcAnswers((prev) => ({ ...prev, [q.questionId]: opt }))}
              showAnswerFeedback={qcSubmitted}
            />
          ))}
        </div>
      )}

      {/* STEP 5: MASTERY QUIZ (70% GATE) */}
      {stepIdx === 4 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ClipboardCheck className="h-6 w-6 text-teal-700" />
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Mastery Gate Quiz (Pass ≥ {lesson.steps.lessonQuiz.passingScorePercent}%)
                </h2>
                <p className="text-xs text-slate-600">
                  Your first choice locks and shows the correct answer immediately so you learn right away. Score ≥70% and submit to unlock the next lesson.
                </p>
              </div>
            </div>

            {!quizSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitMasteryQuiz}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
              >
                Submit Mastery Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Retake Quiz
              </button>
            )}
          </div>

          {quizResult && (
            <div
              className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                quizResult.passed
                  ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                  : "border-rose-300 bg-rose-50 text-rose-950"
              }`}
            >
              <div>
                <div className="text-base font-extrabold">
                  {quizResult.passed
                    ? `Mastery Unlocked! Score: ${quizResult.score}/${quizResult.total} (${quizResult.pct}%)`
                    : `Score: ${quizResult.score}/${quizResult.total} (${quizResult.pct}%) — Need 70% to Unlock`}
                </div>
                <div className="text-xs mt-0.5">
                  {quizResult.passed
                    ? "Next lesson unlocked and flashcards queued for Day-1/7/30/90 review."
                    : "Wrong answers have been logged to your Mistake Notebook. Review explanations and retake!"}
                </div>
              </div>
              {quizResult.passed && nextLessonId && (
                <Link
                  href={`/lesson/${nextLessonId}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  Next Lesson <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}

          {lesson.steps.lessonQuiz.questions.map((q, idx) => (
            <QuestionCard
              key={q.questionId}
              question={q}
              index={idx}
              lang={lang}
              selectedOption={quizAnswers[q.questionId]}
              onSelect={(opt) => setQuizAnswers((prev) => ({ ...prev, [q.questionId]: opt }))}
              showAnswerFeedback={quizSubmitted}
            />
          ))}
        </div>
      )}

      {/* STEP 6: FLASHCARD DECK */}
      {stepIdx === 5 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-teal-700" />
              <div>
                <h2 className="text-lg font-bold text-slate-900">Spaced-Repetition Flashcard Deck</h2>
                <p className="text-xs text-slate-600">
                  Tap cards to flip. Enqueue into your Day 1 / 7 / 30 / 90 SM-2 revision engine.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                updateProgress((prev) =>
                  enqueueLessonFlashcards(
                    prev,
                    lesson.lessonId,
                    lesson.levelId,
                    lesson.steps.flashcards.map((c) => c.cardId)
                  )
                );
                setDeckEnqueued(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {deckEnqueued ? "Enqueued in SM-2 Queue ✓" : "Send Deck to Spaced Repetition"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {lesson.steps.flashcards.map((card) => {
              const flipped = Boolean(flippedCards[card.cardId]);
              return (
                <button
                  key={card.cardId}
                  type="button"
                  onClick={() =>
                    setFlippedCards((prev) => ({ ...prev, [card.cardId]: !prev[card.cardId] }))
                  }
                  className={`min-h-[160px] rounded-xl border p-4 text-left transition flex flex-col justify-between ${
                    flipped
                      ? "border-teal-500 bg-teal-50 text-slate-900"
                      : "border-slate-200 bg-slate-50 hover:border-teal-400 text-slate-900"
                  }`}
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    {flipped ? "Answer" : "Prompt (Click to flip)"}
                  </div>
                  <div className="text-sm font-semibold leading-relaxed my-2">
                    {flipped
                      ? pickText(card.back, lang).value
                      : pickText(card.front, lang).value}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Intervals: {card.intervalPlanDays.join("d / ")}d
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <Link href="/revision" className="text-xs font-bold text-teal-700 hover:underline">
              Go to Spaced Repetition Reviewer →
            </Link>
            {nextLessonId && (
              <Link
                href={`/lesson/${nextLessonId}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
              >
                Continue to Next Lesson <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Bottom Step Navigator + Sources */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <button
          type="button"
          disabled={stepIdx === 0}
          onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Previous Step
        </button>

        <div className="text-[11px] text-slate-500">
          Sources: {lesson.sources.map((s) => s.citation).join(" · ")}
        </div>

        <button
          type="button"
          disabled={stepIdx === STEP_LABELS.length - 1}
          onClick={() => setStepIdx((s) => Math.min(STEP_LABELS.length - 1, s + 1))}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
        >
          Next Step <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
