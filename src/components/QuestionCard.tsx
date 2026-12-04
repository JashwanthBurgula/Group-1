"use client";

import React, { useState } from "react";
import { BookOpenCheck, CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { pickText } from "@/lib/sunny";
import type { Language, Question } from "@/lib/types";

interface QuestionCardProps {
  question: Question;
  index: number;
  lang: Language;
  selectedOption?: "A" | "B" | "C" | "D";
  onSelect: (optionId: "A" | "B" | "C" | "D") => void;
  showAnswerFeedback: boolean;
  instantFeedback?: boolean;
}

export function QuestionCard({
  question,
  index,
  lang,
  selectedOption,
  onSelect,
  showAnswerFeedback,
  instantFeedback = true,
}: QuestionCardProps) {
  const [showHint, setShowHint] = useState(false);
  const stem = pickText(question.stem, lang);
  const explanation = pickText(question.explanation, lang);
  const isCorrect = selectedOption === question.correctOptionId;
  const correctOptionObj = question.options.find((o) => o.id === question.correctOptionId);
  const correctOptionText = correctOptionObj ? pickText(correctOptionObj.text, lang).value : "";
  const revealed = showAnswerFeedback || (instantFeedback && Boolean(selectedOption));

  const formatLabel: Record<Question["format"], string> = {
    single_choice: "Single Choice",
    statement_analysis: "Statement Analysis",
    match_following: "Match the Following",
    assertion_reason: "Assertion & Reason",
    chronology: "Chronology",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
            {index + 1}
          </span>
          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 border border-teal-200">
            {formatLabel[question.format]}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {question.topicTag}
          </span>
        </div>
        {stem.pendingTelugu && (
          <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 border border-amber-200">
            Telugu translation pending — showing English
          </span>
        )}
      </div>

      <p className="whitespace-pre-line text-sm sm:text-base font-medium text-slate-900 leading-relaxed">
        {stem.value}
      </p>

      {question.statements && question.statements.length > 0 && (
        <ul className="mt-3 space-y-1.5 rounded-lg bg-slate-50 p-3 text-sm text-slate-800 border border-slate-200">
          {question.statements.map((st, idx) => (
            <li key={idx}>{pickText(st, lang).value}</li>
          ))}
        </ul>
      )}

      {question.matchPairs && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm border border-slate-200">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">List I</div>
            <ul className="space-y-1 text-slate-800">
              {question.matchPairs.left.map((item, idx) => (
                <li key={idx}>{pickText(item, lang).value}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">List II</div>
            <ul className="space-y-1 text-slate-800">
              {question.matchPairs.right.map((item, idx) => (
                <li key={idx}>{pickText(item, lang).value}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-2">
        {question.options.map((opt) => {
          const isPicked = selectedOption === opt.id;
          const isAnswer = opt.id === question.correctOptionId;
          let classes =
            "border-slate-200 bg-white hover:border-teal-400 hover:bg-teal-50/40 text-slate-800";
          if (revealed) {
            if (isAnswer) {
              classes = "border-emerald-500 bg-emerald-50 text-emerald-950 font-medium ring-1 ring-emerald-500";
            } else if (isPicked && !isAnswer) {
              classes = "border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-400";
            } else {
              classes = "border-slate-200 bg-slate-50/60 text-slate-500";
            }
          } else if (isPicked) {
            classes = "border-teal-600 bg-teal-50 text-teal-950 ring-1 ring-teal-600";
          }

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                if (!revealed) onSelect(opt.id);
              }}
              disabled={revealed}
              className={`flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition ${classes}`}
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                {opt.id}
              </span>
              <span className="flex-1">{pickText(opt.text, lang).value}</span>
              {revealed && isAnswer && (
                <span className="inline-flex items-center gap-1 shrink-0 text-xs font-bold text-emerald-700 mt-0.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Correct
                </span>
              )}
              {revealed && isPicked && !isAnswer && (
                <span className="inline-flex items-center gap-1 shrink-0 text-xs font-bold text-rose-700 mt-0.5">
                  <XCircle className="h-4 w-4 text-rose-600" />
                  Your pick
                </span>
              )}
            </button>
          );
        })}
      </div>

      {!revealed && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-700"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showHint ? "Hide Topic Tag" : "Syllabus Topic Hint"}
          </button>
        </div>
      )}

      {showHint && !revealed && (
        <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 border border-slate-200">
          Topic: <strong>{question.topicTag}</strong> · Difficulty: <strong>{question.difficulty}</strong>
        </div>
      )}

      {revealed && (
        <div
          className={`mt-4 rounded-lg border p-3.5 text-sm ${
            isCorrect
              ? "border-emerald-300 bg-emerald-50/80 text-emerald-950"
              : "border-rose-300 bg-rose-50/70 text-slate-900"
          }`}
        >
          <div className="flex items-center gap-1.5 font-bold mb-1">
            {isCorrect ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
            ) : (
              <BookOpenCheck className="h-4 w-4 text-rose-700 shrink-0" />
            )}
            <span>
              {isCorrect
                ? `Correct! (Option ${question.correctOptionId})`
                : selectedOption
                ? `Wrong Choice (${selectedOption}) — Correct Answer is Option ${question.correctOptionId}: "${correctOptionText}"`
                : `Skipped — Correct Answer is Option ${question.correctOptionId}: "${correctOptionText}"`}
            </span>
          </div>
          <p className="text-slate-700 leading-relaxed">{explanation.value}</p>
        </div>
      )}
    </div>
  );
}
