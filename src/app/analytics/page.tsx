"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Award, BarChart3, TrendingUp } from "lucide-react";
import { useProgress } from "@/components/ProgressContext";
import { LEVEL_MAP } from "@/lib/content";
import { estimateRankAndPosts } from "@/lib/evaluator";
import type { ReservationCategory } from "@/lib/types";

const CATEGORIES: ReservationCategory[] = [
  "OC",
  "EWS",
  "BC-A",
  "BC-B",
  "BC-C",
  "BC-D",
  "BC-E",
  "SC",
  "ST",
];

export default function AnalyticsPage() {
  const { progress, updateSettings } = useProgress();

  // Compute defaults from real user attempts, with interactive sliders for what-if modeling
  const avgPrelimsPct = useMemo(() => {
    if (progress.testAttempts.length === 0) return 58;
    const sum = progress.testAttempts.reduce((acc, a) => acc + a.percent, 0);
    return Math.round(sum / progress.testAttempts.length);
  }, [progress.testAttempts]);

  const avgMainsProjected900 = useMemo(() => {
    if (progress.mainsSubmissions.length === 0) return 465;
    const avg100 =
      progress.mainsSubmissions.reduce((acc, s) => acc + s.totalScore, 0) /
      progress.mainsSubmissions.length;
    return Math.round((avg100 / 100) * 900);
  }, [progress.mainsSubmissions]);

  const [simPrelimsPct, setSimPrelimsPct] = useState<number>(avgPrelimsPct);
  const [simMains900, setSimMains900] = useState<number>(avgMainsProjected900);
  const [simInterview100, setSimInterview100] = useState<number>(65);

  const estimate = useMemo(
    () =>
      estimateRankAndPosts({
        mainsProjected900: simMains900,
        interviewScore100: simInterview100,
        interviewEnabled: progress.settings.interviewStageEnabled,
        prelimsMockPercent: simPrelimsPct,
        category: progress.settings.category,
        horizontalWomen: progress.settings.horizontalWomen,
      }),
    [
      simMains900,
      simInterview100,
      simPrelimsPct,
      progress.settings.interviewStageEnabled,
      progress.settings.category,
      progress.settings.horizontalWomen,
    ]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900 p-6 text-white">
        <div className="flex items-center gap-2 text-teal-300 text-xs font-bold uppercase tracking-wider">
          <BarChart3 className="h-4 w-4" />
          Performance Analytics & Rank Estimator
        </div>
        <h1 className="mt-1 text-2xl font-extrabold">
          Subject Mastery, Mock Trends & {progress.settings.category} Rank / Post Band Estimator
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Track accuracy across syllabus levels and simulate rank bands against reservation settings.
        </p>
      </div>

      {/* Level Completion Grid */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Syllabus Coverage by Level</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {LEVEL_MAP.levels.map((lvl) => {
            const passed = lvl.lessons.filter((l) => progress.passedLessons[l.lessonId]).length;
            const pct = Math.round((passed / Math.max(1, lvl.lessons.length)) * 100);
            return (
              <div key={lvl.levelId} className="rounded-xl border border-slate-200 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-900">{lvl.title.en}</span>
                  <span className="text-teal-700">{passed}/{lvl.lessons.length} ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-teal-600 transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Rank & Post Estimator */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Reservation & Score Simulator</h2>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">Category</span>
              <select
                value={progress.settings.category}
                onChange={(e) => updateSettings({ category: e.target.value as ReservationCategory })}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 font-semibold"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">Local Zone</span>
              <select
                value={progress.settings.localZone}
                onChange={(e) =>
                  updateSettings({ localZone: e.target.value as "Multi-Zone I" | "Multi-Zone II" })
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 font-semibold"
              >
                <option value="Multi-Zone I">Multi-Zone I</option>
                <option value="Multi-Zone II">Multi-Zone II</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={progress.settings.horizontalWomen}
                onChange={(e) => updateSettings({ horizontalWomen: e.target.checked })}
              />
              Women Reservation
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={progress.settings.interviewStageEnabled}
                onChange={(e) => updateSettings({ interviewStageEnabled: e.target.checked })}
              />
              100-Mark Interview Mode
            </label>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <div className="flex justify-between font-semibold">
                <span>Prelims Mock Accuracy</span>
                <span className="text-teal-700">{simPrelimsPct}% ({Math.round((simPrelimsPct / 100) * 150)}/150)</span>
              </div>
              <input
                type="range"
                min={20}
                max={95}
                value={simPrelimsPct}
                onChange={(e) => setSimPrelimsPct(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold">
                <span>Projected Mains Score (out of 900)</span>
                <span className="text-teal-700">{simMains900} / 900</span>
              </div>
              <input
                type="range"
                min={250}
                max={680}
                value={simMains900}
                onChange={(e) => setSimMains900(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            {progress.settings.interviewStageEnabled && (
              <div>
                <div className="flex justify-between font-semibold">
                  <span>Interview Score (out of 100)</span>
                  <span className="text-teal-700">{simInterview100} / 100</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={90}
                  value={simInterview100}
                  onChange={(e) => setSimInterview100(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-teal-700" />
              <h2 className="text-base font-bold text-slate-900">
                Estimated Standing ({progress.settings.category}) — Indicative Only
              </h2>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-900">
              ESTIMATE · NOT OFFICIAL
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-xs text-slate-500">Projected Merit Total</div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">
                {estimate.scoreNormalized900} / {estimate.totalScale}
              </div>
              <div className="text-[11px] text-teal-700 font-semibold mt-0.5">
                {estimate.prelimsSafeZoneEstimate}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-xs text-slate-500">Est. Overall Rank Band</div>
              <div className="mt-1 text-base font-extrabold text-slate-900">
                {estimate.estimatedOverallRankBand}
              </div>
            </div>
            <div className="rounded-xl bg-teal-50 border border-teal-200 p-3.5">
              <div className="text-xs text-teal-800">Est. {progress.settings.category} Rank Band</div>
              <div className="mt-1 text-base font-extrabold text-teal-950">
                {estimate.estimatedCategoryRankBand}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Indicative Post Band: {estimate.postTierLabel}
            </div>
            <div className="flex flex-wrap gap-2">
              {estimate.likelyPosts.map((post) => (
                <span
                  key={post}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                >
                  {post}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{estimate.disclaimer}</span>
          </div>
        </div>
      </section>

      {/* Recent Attempts */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-teal-700" />
          <h2 className="text-base font-bold text-slate-900">Recent Test & Mains Activity</h2>
        </div>
        {progress.testAttempts.length === 0 && progress.mainsSubmissions.length === 0 ? (
          <p className="text-xs text-slate-500">
            Complete a Prelims test or Mains rubric evaluation to populate your longitudinal score log.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {progress.testAttempts.slice(0, 6).map((a) => (
              <div key={a.attemptId} className="rounded-lg border border-slate-200 p-3 flex justify-between items-center">
                <div>
                  <div className="font-bold text-slate-900">{a.title}</div>
                  <div className="text-slate-500">{a.mode.replace("_", " ")} · {a.createdAt.slice(0, 10)}</div>
                </div>
                <span className="font-extrabold text-teal-700">{a.score}/{a.maxScore} ({a.percent}%)</span>
              </div>
            ))}
            {progress.mainsSubmissions.slice(0, 6).map((s) => (
              <div key={s.id} className="rounded-lg border border-slate-200 p-3 flex justify-between items-center">
                <div>
                  <div className="font-bold text-slate-900">{s.promptTitle.slice(0, 70)}...</div>
                  <div className="text-slate-500">{s.paperId} · {s.wordCount} words</div>
                </div>
                <span className="font-extrabold text-indigo-700">{s.totalScore}/100</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
