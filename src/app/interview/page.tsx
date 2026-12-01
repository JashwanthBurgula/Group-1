"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Mic, Play, ShieldAlert, Sparkles } from "lucide-react";
import { useProgress } from "@/components/ProgressContext";
import { INTERVIEW_QUESTION_BANK } from "@/lib/interviewData";
import { recordInterviewSession } from "@/lib/storage";
import { speakSunnyText, stopSunnySpeech } from "@/lib/sunny";

export default function InterviewPage() {
  const { progress, updateProgress, updateSettings } = useProgress();
  const lang = progress.settings.language;

  const [daf, setDaf] = useState({
    homeDistrict: "Karimnagar",
    degree: "B.Tech / Economics",
    workExperience: "2 years software / public policy",
    hobbies: "Reading Telangana history, chess",
    firstPreference: "Deputy Collector",
  });

  const [responses, setResponses] = useState<Record<string, { answer: string; score: number }>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSaveSession = () => {
    const entries = INTERVIEW_QUESTION_BANK.map((q) => ({
      questionId: q.id,
      category: q.category,
      question: q.question,
      userAnswer: responses[q.id]?.answer ?? "",
      selfScore: responses[q.id]?.score ?? 6,
    }));
    const avg = Math.round(
      (entries.reduce((acc, e) => acc + e.selfScore, 0) / entries.length) * 10
    );

    updateProgress((prev) =>
      recordInterviewSession(prev, {
        id: `INT-${Date.now()}`,
        dafProfile: daf,
        responses: entries,
        averageScore100: avg,
        createdAt: new Date().toISOString(),
      })
    );
    setSavedNotice(`Mock Board Session saved (${avg}/100).`);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900 p-6 text-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold">Interview & Personality Board Simulator</h1>
            <p className="mt-1 text-sm text-slate-300">
              DAF-based questioning, Telangana administrative scenarios, and Sunny voice board prompts.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-bold border border-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={progress.settings.interviewStageEnabled}
              onChange={(e) => updateSettings({ interviewStageEnabled: e.target.checked })}
            />
            <span>Include 100-Mark Interview in Rank Estimator</span>
          </label>
        </div>

        <div className="rounded-xl bg-amber-500/15 border border-amber-400/30 p-3 text-xs text-amber-100 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
          <span>
            <strong>Official PDF Verification Note:</strong> The uploaded Group-I Scheme PDF lists{" "}
            <strong>no Interview stage</strong> (only 150 Prelims + 150 Qualifying English + 900 Mains). Use this
            module for administrative/personality readiness and toggle the 100-mark mode only if a new TGPSC
            notification at <span className="underline">tgpsc.gov.in</span> includes interviews.
          </span>
        </div>
      </div>

      {/* DAF Profile Builder */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-teal-700" />
          <h2 className="text-base font-bold text-slate-900">Candidate Profile / DAF Context</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-slate-700">Home District (TG)</span>
            <input
              value={daf.homeDistrict}
              onChange={(e) => setDaf({ ...daf, homeDistrict: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-700">Degree / Optional</span>
            <input
              value={daf.degree}
              onChange={(e) => setDaf({ ...daf, degree: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-700">Work Experience</span>
            <input
              value={daf.workExperience}
              onChange={(e) => setDaf({ ...daf, workExperience: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-700">Hobbies</span>
            <input
              value={daf.hobbies}
              onChange={(e) => setDaf({ ...daf, hobbies: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-700">1st Post Preference</span>
            <input
              value={daf.firstPreference}
              onChange={(e) => setDaf({ ...daf, firstPreference: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
        </div>
      </section>

      {/* Mock Board Prompts */}
      <div className="space-y-4">
        {INTERVIEW_QUESTION_BANK.map((item, idx) => {
          const personalizedQ = item.question
            .replace("your home district in Telangana", `${daf.homeDistrict} district`)
            .replace("your academic degree and prior experience", `${daf.degree} (${daf.workExperience})`)
            .replace("a Deputy Collector or DSP", daf.firstPreference);

          const curr = responses[item.id] ?? { answer: "", score: 7 };

          return (
            <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 border border-teal-200">
                  Board Q{idx + 1} · {item.category}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakSunnyText(personalizedQ, lang, progress.settings.voiceRate)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-teal-500"
                  >
                    <Play className="h-3.5 w-3.5 text-teal-700" />
                    Sunny Asks Aloud
                  </button>
                  <button
                    type="button"
                    onClick={() => stopSunnySpeech()}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-500"
                  >
                    Stop
                  </button>
                </div>
              </div>

              <p className="text-sm sm:text-base font-bold text-slate-900">{personalizedQ}</p>

              <textarea
                rows={3}
                value={curr.answer}
                onChange={(e) =>
                  setResponses((prev) => ({
                    ...prev,
                    [item.id]: { ...curr, answer: e.target.value },
                  }))
                }
                placeholder="Draft your spoken points (concise, balanced, constitutional tone)..."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-teal-600 focus:outline-none"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs">
                <div>
                  <div className="font-bold text-slate-800 mb-1">Board Expectation</div>
                  <p className="text-slate-600">{item.boardHint}</p>
                </div>
                <div>
                  <div className="font-bold text-slate-800 mb-1">Checklist & Self-Rating ({curr.score}/10)</div>
                  <ul className="space-y-1 text-slate-700 mb-2">
                    {item.keyChecklist.map((c, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={curr.score}
                    onChange={(e) =>
                      setResponses((prev) => ({
                        ...prev,
                        [item.id]: { ...curr, score: Number(e.target.value) },
                      }))
                    }
                    className="w-full accent-teal-700"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
          <Mic className="h-4 w-4" />
          {savedNotice ?? `${progress.interviewSessions.length} mock board session(s) recorded locally.`}
        </div>
        <button
          type="button"
          onClick={handleSaveSession}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
        >
          <Sparkles className="h-4 w-4" />
          Save Mock Board Session
        </button>
      </div>
    </div>
  );
}
