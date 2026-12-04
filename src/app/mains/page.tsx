"use client";

import React, { useState } from "react";
import {
  BookCheck,
  CheckCircle2,
  FilePenLine,
  FileText,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useProgress } from "@/components/ProgressContext";
import { evaluateMainsAnswerLocal, type MainsPromptDef } from "@/lib/evaluator";
import { ESSAY_SECTIONS, GENERAL_ENGLISH_DRILLS, MAINS_ANSWER_PROMPTS } from "@/lib/mainsData";
import { recordMainsSubmission } from "@/lib/storage";

export default function MainsPage() {
  const { progress, updateProgress } = useProgress();
  const [tab, setTab] = useState<"papers" | "essay" | "english">("papers");

  // Papers II-VI Answer Writing state
  const [selectedPrompt, setSelectedPrompt] = useState<MainsPromptDef>(MAINS_ANSWER_PROMPTS[0]);
  const [answerText, setAnswerText] = useState("");
  const [showModelOutline, setShowModelOutline] = useState(false);

  // Essay state
  const [selectedEssayIds, setSelectedEssayIds] = useState<Record<string, string>>({
    "G1-P1-S1": ESSAY_SECTIONS[0].prompts[0].id,
    "G1-P1-S2": ESSAY_SECTIONS[1].prompts[0].id,
    "G1-P1-S3": ESSAY_SECTIONS[2].prompts[0].id,
  });
  const [activeEssaySec, setActiveEssaySec] = useState(0);
  const [essayDraft, setEssayDraft] = useState("");
  const [essayEvalMsg, setEssayEvalMsg] = useState<string | null>(null);

  // English Qualifying Drill state
  const [engPicks, setEngPicks] = useState<Record<string, number>>({});
  const [engChecked, setEngChecked] = useState(false);

  const wordCount = answerText.trim() ? answerText.trim().split(/\s+/).length : 0;
  const essayWordCount = essayDraft.trim() ? essayDraft.trim().split(/\s+/).length : 0;

  const handleEvaluateMains = () => {
    if (wordCount < 15) return;
    const result = evaluateMainsAnswerLocal(selectedPrompt, answerText);
    updateProgress((prev) =>
      recordMainsSubmission(prev, {
        ...result,
        id: `SUB-${Date.now()}`,
        createdAt: new Date().toISOString(),
      })
    );
  };

  const handleEvaluateEssay = () => {
    const sec = ESSAY_SECTIONS[activeEssaySec];
    const prompt = sec.prompts.find((p) => p.id === selectedEssayIds[sec.sectionId]) ?? sec.prompts[0];
    const syntheticPrompt: MainsPromptDef = {
      promptId: prompt.id,
      paperId: "G1-MAINS-P1",
      paperLabel: "Paper-I: General Essay",
      unitRef: sec.sectionId,
      title: prompt.title,
      directive: "Essay (50 Marks)",
      targetWords: 600,
      expectedKeywords: prompt.dataPoints.flatMap((d) => d.split(/[\s,/()]+/).filter((w) => w.length > 4)).slice(0, 8),
      telanganaMarkers: ["Telangana", "India", "Constitution"],
      modelOutline: {
        introduction: "Contextual hook + clear thesis statement.",
        bodyPoints: prompt.keyAngles,
        wayForward: "Constitutional & policy way forward.",
      },
    };
    const result = evaluateMainsAnswerLocal(syntheticPrompt, essayDraft);
    updateProgress((prev) =>
      recordMainsSubmission(prev, {
        ...result,
        id: `ESS-${Date.now()}`,
        createdAt: new Date().toISOString(),
      })
    );
    setEssayEvalMsg(
      `Essay scored ${result.totalScore}/100 (${essayWordCount} words). Saved to your Mains portfolio.`
    );
  };

  const latestSubmission = progress.mainsSubmissions.find(
    (s) => s.promptId === selectedPrompt.promptId
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900 p-6 text-white">
        <h1 className="text-2xl font-extrabold">Mains Writing Studio (900 Merit + Qualifying English)</h1>
        <p className="mt-1 text-sm text-slate-300">
          Practice General English (X Class qualifying), Paper-I General Essay (3 sections × 50 marks), and
          Papers II–VI descriptive answers with deterministic 5-criterion rubric feedback.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("papers")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
              tab === "papers" ? "bg-teal-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Papers II–VI Answer Writing
          </button>
          <button
            type="button"
            onClick={() => setTab("essay")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
              tab === "essay" ? "bg-teal-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Paper-I General Essay (3×50)
          </button>
          <button
            type="button"
            onClick={() => setTab("english")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
              tab === "english" ? "bg-teal-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            General English (Qualifying)
          </button>
        </div>
      </div>

      {/* TAB 1: PAPERS II-VI */}
      {tab === "papers" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Select Mains Question
            </h2>
            {MAINS_ANSWER_PROMPTS.map((p) => (
              <button
                key={p.promptId}
                type="button"
                onClick={() => {
                  setSelectedPrompt(p);
                  setShowModelOutline(false);
                }}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  selectedPrompt.promptId === p.promptId
                    ? "border-teal-600 bg-teal-50 shadow-xs"
                    : "border-slate-200 bg-white hover:border-teal-300"
                }`}
              >
                <div className="text-[11px] font-bold text-teal-700">
                  {p.paperLabel} · {p.unitRef}
                </div>
                <div className="mt-1 text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                  {p.title}
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                  {selectedPrompt.paperLabel} · Directive: {selectedPrompt.directive}
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  Word Count: <strong>{wordCount}</strong> / {selectedPrompt.targetWords} words
                </span>
              </div>

              <p className="text-base font-bold text-slate-900 leading-relaxed">
                {selectedPrompt.title}
              </p>

              <textarea
                rows={11}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Write your structured answer here:&#10;1. Introduction (context/definition)&#10;2. Sub-headed Body Points (Articles, Committees, Telangana data)&#10;3. Conclusion / Way Forward"
                className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowModelOutline((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <FileText className="h-4 w-4" />
                  {showModelOutline ? "Hide Model Outline" : "View Model Answer Outline"}
                </button>
                <button
                  type="button"
                  disabled={wordCount < 15}
                  onClick={handleEvaluateMains}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-40"
                >
                  <Sparkles className="h-4 w-4" />
                  Evaluate on 5-Criterion Rubric
                </button>
              </div>
            </div>

            {showModelOutline && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 space-y-2 text-sm text-slate-800">
                <div className="font-bold text-amber-950">Model Answer Framework</div>
                <p><strong>Introduction:</strong> {selectedPrompt.modelOutline.introduction}</p>
                <ul className="list-disc pl-5 space-y-1">
                  {selectedPrompt.modelOutline.bodyPoints.map((bp, i) => (
                    <li key={i}>{bp}</li>
                  ))}
                </ul>
                <p><strong>Way Forward:</strong> {selectedPrompt.modelOutline.wayForward}</p>
              </div>
            )}

            {latestSubmission && (
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-extrabold text-emerald-950">
                    <FilePenLine className="h-5 w-5 text-emerald-700" />
                    Rubric Evaluation Score: {latestSubmission.totalScore} / 100
                  </div>
                  <span className="text-xs text-slate-600">{latestSubmission.wordCount} words</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  <div className="rounded-lg bg-white p-2 border border-emerald-200">
                    <div className="text-slate-500">Directive</div>
                    <div className="font-bold">{latestSubmission.rubricScores.directiveAdherence}/20</div>
                  </div>
                  <div className="rounded-lg bg-white p-2 border border-emerald-200">
                    <div className="text-slate-500">Structure</div>
                    <div className="font-bold">{latestSubmission.rubricScores.structureClarity}/20</div>
                  </div>
                  <div className="rounded-lg bg-white p-2 border border-emerald-200">
                    <div className="text-slate-500">Facts/Depth</div>
                    <div className="font-bold">{latestSubmission.rubricScores.factualAndArticleDepth}/25</div>
                  </div>
                  <div className="rounded-lg bg-white p-2 border border-emerald-200">
                    <div className="text-slate-500">TG Context</div>
                    <div className="font-bold">{latestSubmission.rubricScores.telanganaContext}/20</div>
                  </div>
                  <div className="rounded-lg bg-white p-2 border border-emerald-200">
                    <div className="text-slate-500">Word Limit</div>
                    <div className="font-bold">{latestSubmission.rubricScores.wordLimitDiscipline}/15</div>
                  </div>
                </div>
                <ul className="list-disc pl-5 text-xs sm:text-sm text-slate-800 space-y-1">
                  {latestSubmission.feedback.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: GENERAL ESSAY */}
      {tab === "essay" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ESSAY_SECTIONS.map((sec, idx) => (
              <div
                key={sec.sectionId}
                onClick={() => setActiveEssaySec(idx)}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  activeEssaySec === idx
                    ? "border-teal-600 bg-teal-50/70 shadow-xs"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="text-xs font-extrabold text-teal-800">{sec.sectionTitle}</div>
                <div className="mt-2 space-y-2">
                  {sec.prompts.map((pr) => (
                    <label key={pr.id} className="flex items-start gap-2 text-xs text-slate-800 cursor-pointer">
                      <input
                        type="radio"
                        name={sec.sectionId}
                        checked={selectedEssayIds[sec.sectionId] === pr.id}
                        onChange={() => {
                          setSelectedEssayIds((prev) => ({ ...prev, [sec.sectionId]: pr.id }));
                          setActiveEssaySec(idx);
                        }}
                        className="mt-0.5"
                      />
                      <span className="font-medium">{pr.title}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {(() => {
            const sec = ESSAY_SECTIONS[activeEssaySec];
            const prompt = sec.prompts.find((p) => p.id === selectedEssayIds[sec.sectionId]) ?? sec.prompts[0];
            return (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Active Essay (50 Marks): {prompt.title}
                  </h2>
                  <span className="text-xs font-semibold text-slate-600">
                    Words: <strong>{essayWordCount}</strong> / 600–800 target
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200 text-xs">
                  <div>
                    <div className="font-bold text-slate-800 mb-1">Data & Constitutional Bank</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {prompt.dataPoints.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-bold text-slate-800 mb-1">PESTEL Essay Angles</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {prompt.keyAngles.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <textarea
                  rows={12}
                  value={essayDraft}
                  onChange={(e) => setEssayDraft(e.target.value)}
                  placeholder="Draft your 50-mark essay with Introduction, Multi-dimensional Body (PESTEL), Telangana examples, and Way Forward..."
                  className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />

                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-700 font-semibold">{essayEvalMsg ?? ""}</span>
                  <button
                    type="button"
                    disabled={essayWordCount < 30}
                    onClick={handleEvaluateEssay}
                    className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-40"
                  >
                    Score Essay & Save
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 3: GENERAL ENGLISH QUALIFYING */}
      {tab === "english" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookCheck className="h-5 w-5 text-teal-700" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  General English (X Class Standard — Qualifying Drill)
                </h2>
                <p className="text-xs text-slate-600">
                  Pick any option to see the correct answer & explanation right away.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEngPicks({});
                  setEngChecked(false);
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Reset Drills
              </button>
              <button
                type="button"
                onClick={() => setEngChecked((v) => !v)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
              >
                {engChecked ? "Hide Unanswered" : "Reveal All Answers"}
              </button>
            </div>
          </div>

          {GENERAL_ENGLISH_DRILLS.map((item, idx) => {
            const userPick = engPicks[item.id];
            const revealed = engChecked || userPick !== undefined;
            const isCorrect = userPick === item.correctIndex;
            return (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="text-xs font-bold text-teal-700">
                  #{idx + 1} · {item.category}
                </div>
                <p className="text-sm font-semibold text-slate-900">{item.prompt}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.options.map((opt, oIdx) => {
                    const picked = userPick === oIdx;
                    const isAns = oIdx === item.correctIndex;
                    let cls = "border-slate-200 bg-white hover:border-teal-400";
                    if (revealed) {
                      if (isAns) cls = "border-emerald-500 bg-emerald-50 font-semibold text-emerald-950 ring-1 ring-emerald-500";
                      else if (picked) cls = "border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-400";
                      else cls = "border-slate-200 bg-slate-50/60 text-slate-500";
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={revealed}
                        onClick={() => setEngPicks((prev) => ({ ...prev, [item.id]: oIdx }))}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs sm:text-sm ${cls}`}
                      >
                        <span>{opt}</span>
                        {revealed && isAns && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                        {revealed && picked && !isAns && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
                      </button>
                    );
                  })}
                </div>
                {revealed && (
                  <div
                    className={`text-xs rounded-lg p-3 border ${
                      isCorrect
                        ? "border-emerald-300 bg-emerald-50/80 text-emerald-950"
                        : "border-rose-300 bg-rose-50/70 text-slate-900"
                    }`}
                  >
                    <div className="font-bold mb-0.5">
                      {isCorrect
                        ? "Correct!"
                        : userPick !== undefined
                        ? `Wrong Choice — Correct Answer: "${item.options[item.correctIndex]}"`
                        : `Correct Answer: "${item.options[item.correctIndex]}"`}
                    </div>
                    <div className="text-slate-700">{item.explanation}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
