"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Layers,
  Lock,
  PlayCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useProgress } from "@/components/ProgressContext";
import {
  GROUP1_GROUP2_CROSSWALK,
  LEVEL_MAP,
  OFFICIAL_G1_SYLLABUS,
  getAllLessons,
  isLessonUnlocked,
  isLevelUnlocked,
} from "@/lib/content";
import { pickText } from "@/lib/sunny";

export default function HomePage() {
  const { progress, dueFlashcardCount } = useProgress();
  const lang = progress.settings.language;
  const [activeTab, setActiveTab] = useState<"map" | "syllabus" | "crosswalk">("map");

  const totalLessons = getAllLessons().length;
  const passedLessonCount = Object.keys(progress.passedLessons).length;
  const completionPct = Math.round((passedLessonCount / Math.max(1, totalLessons)) * 100);

  return (
    <div className="space-y-6">
      {/* Top Hero & Honest Guarantee Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-6 text-white shadow-lg border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 border border-teal-500/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              Official TGPSC Group-I & Group-II Syllabus Verified
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              TGPSC Group-I Mastery: Prelims, Mains & Interview
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              One integrated depth-first roadmap starting with{" "}
              <strong className="text-white">Telangana Movement (Paper VI)</strong>. Every lesson enforces Sunny&apos;s
              voice explanation, one-page mnemonic notes, timeline, quick check,{" "}
              <strong className="text-amber-300">70%+ mastery quiz gate</strong>, and SM-2 spaced repetition.
            </p>
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-100 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
              <span>
                <strong>Honest Scope & Official PDF Check:</strong> No platform can guarantee selection in a rank-based
                exam. Uploaded official Group-I PDF shows <strong>150 Prelims</strong> +{" "}
                <strong>150 Qualifying English</strong> + <strong>900 Mains (Papers I–VI)</strong> with{" "}
                <strong>no Interview stage listed</strong>. Re-verify latest notifications at{" "}
                <span className="underline">tgpsc.gov.in</span> (you can toggle 100-mark Interview prep in Rank & Interview).
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[300px]">
            <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-3.5">
              <div className="text-xs text-slate-400">Syllabus Mastery</div>
              <div className="mt-1 text-2xl font-extrabold text-teal-300">{completionPct}%</div>
              <div className="text-[11px] text-slate-400">
                {passedLessonCount}/{totalLessons} lessons passed
              </div>
            </div>
            <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-3.5">
              <div className="text-xs text-slate-400">Due Flashcards</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-300">{dueFlashcardCount}</div>
              <Link href="/revision" className="text-[11px] text-teal-300 hover:underline">
                Open SM-2 Queue →
              </Link>
            </div>
            <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-3.5">
              <div className="text-xs text-slate-400">Mistake Notebook</div>
              <div className="mt-1 text-2xl font-extrabold text-rose-300">
                {progress.mistakes.filter((m) => !m.resolved).length}
              </div>
              <Link href="/revision" className="text-[11px] text-slate-300 hover:underline">
                Active errors to review →
              </Link>
            </div>
            <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-3.5">
              <div className="text-xs text-slate-400">Tests & Mains</div>
              <div className="mt-1 text-2xl font-extrabold text-white">
                {progress.testAttempts.length + progress.mainsSubmissions.length}
              </div>
              <Link href="/analytics" className="text-[11px] text-teal-300 hover:underline">
                View Rank Estimate →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("map")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === "map"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Layers className="h-4 w-4" />
            Level Map (L0–L9 + CA)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("syllabus")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === "syllabus"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Official Group-I Syllabus
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("crosswalk")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === "crosswalk"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Group-I ↔ Group-II Overlap Matrix
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span>
            Mode:{" "}
            <strong className="text-slate-900">
              {progress.settings.unlockMode === "strict"
                ? "Strict 70% Mastery Gate"
                : "Free Explore (All Unlocked)"}
            </strong>
          </span>
        </div>
      </div>

      {/* TAB 1: LEVEL MAP */}
      {activeTab === "map" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {LEVEL_MAP.levels.map((level) => {
              const unlocked = isLevelUnlocked(level, progress);
              const passedInLevel = level.lessons.filter(
                (l) => progress.passedLessons[l.lessonId]
              ).length;
              const levelTitle = pickText(level.title, lang);
              const checkpointAfter = LEVEL_MAP.checkpointMocks.find(
                (m) => m.unlockAfterLevelId === level.levelId
              );

              return (
                <div key={level.levelId} className="space-y-3">
                  <div
                    className={`rounded-2xl border p-5 transition ${
                      unlocked
                        ? "border-slate-200 bg-white shadow-sm"
                        : "border-slate-200 bg-slate-100/80 opacity-85"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-extrabold ${
                              unlocked
                                ? "bg-teal-700 text-white"
                                : "bg-slate-300 text-slate-700"
                            }`}
                          >
                            {!unlocked && <Lock className="h-3 w-3" />}
                            {level.levelId}
                          </span>
                          <h2 className="text-base sm:text-lg font-bold text-slate-900">
                            {levelTitle.value}
                          </h2>
                          {level.isOngoing && (
                            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 border border-indigo-200">
                              Always Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 max-w-3xl">
                          {pickText(level.summary, lang).value}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {level.stageScope.map((tag) => (
                            <span
                              key={tag}
                              className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                            >
                              {tag.replace("_", " ")}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-xs font-bold text-slate-700">
                            {passedInLevel}/{level.lessons.length} Passed
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Pass Gate: 70%+
                          </div>
                        </div>
                        <Link
                          href="/tests"
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold border ${
                            unlocked
                              ? "border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100"
                              : "border-slate-300 bg-slate-200 text-slate-500 pointer-events-none"
                          }`}
                        >
                          <Award className="h-3.5 w-3.5" />
                          Level Test
                        </Link>
                      </div>
                    </div>

                    {/* Lesson cards inside level */}
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {level.lessons.map((lesson) => {
                        const lesUnlocked = isLessonUnlocked(level, lesson.order, progress);
                        const passedInfo = progress.passedLessons[lesson.lessonId];
                        return (
                          <div
                            key={lesson.lessonId}
                            className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                              passedInfo
                                ? "border-emerald-300 bg-emerald-50/40"
                                : lesUnlocked
                                ? "border-slate-200 bg-slate-50/70 hover:border-teal-400"
                                : "border-slate-200 bg-slate-100 text-slate-500"
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                                <span className="text-slate-500">
                                  Lesson {lesson.order} · {lesson.estimatedMinutes} min
                                </span>
                                {passedInfo ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-700">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    {passedInfo.bestScorePercent}%
                                  </span>
                                ) : !lesUnlocked ? (
                                  <span className="inline-flex items-center gap-1 text-slate-500">
                                    <Lock className="h-3 w-3" />
                                    Locked
                                  </span>
                                ) : (
                                  <span className="text-teal-700">Ready</span>
                                )}
                              </div>
                              <div className="mt-1.5 text-sm font-semibold text-slate-900 leading-snug">
                                {pickText(lesson.title, lang).value}
                              </div>
                            </div>

                            <div className="mt-3 pt-2 border-t border-slate-200/70 flex items-center justify-between">
                              <span className="text-[11px] text-slate-500">
                                {lesson.unitRefs.slice(0, 2).join(", ")}
                              </span>
                              {lesUnlocked ? (
                                <Link
                                  href={`/lesson/${lesson.lessonId}`}
                                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700 transition"
                                >
                                  <PlayCircle className="h-3.5 w-3.5" />
                                  {passedInfo ? "Review" : "Start"}
                                </Link>
                              ) : (
                                <span className="text-[11px] font-medium text-slate-400">
                                  Pass prev ≥70%
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {checkpointAfter && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-950">
                        <Award className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>
                          Checkpoint Milestone ({checkpointAfter.mockId}):{" "}
                          {checkpointAfter.title.en}
                        </span>
                      </div>
                      <Link
                        href="/tests"
                        className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 hover:underline"
                      >
                        Launch Mock <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: OFFICIAL SYLLABUS EXPLORER */}
      {activeTab === "syllabus" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
            Source: <strong>{OFFICIAL_G1_SYLLABUS.verifiedAgainst.sourceDescription}</strong> · Prelims:{" "}
            {OFFICIAL_G1_SYLLABUS.scheme.prelimsMarks} marks · Qualifying English:{" "}
            {OFFICIAL_G1_SYLLABUS.scheme.qualifyingMarks} marks · Merit Mains:{" "}
            {OFFICIAL_G1_SYLLABUS.scheme.mainsMeritMarks} marks.
          </div>
          {OFFICIAL_G1_SYLLABUS.papers.map((paper) => (
            <details
              key={paper.paperId}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
              open={paper.paperId === "G1-PRELIMS" || paper.paperId === "G1-MAINS-P6"}
            >
              <summary className="cursor-pointer flex flex-wrap items-center justify-between gap-2 font-bold text-slate-900 text-sm sm:text-base">
                <span>{paper.name.en}</span>
                <span className="text-xs font-semibold rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                  {paper.durationHours} hrs · {paper.maxMarks} Marks ·{" "}
                  {paper.countsTowardMerit ? "Counts to Rank" : "Screening / Qualifying"}
                </span>
              </summary>

              <div className="mt-4 space-y-3 text-sm text-slate-700">
                {"items" in paper && paper.items && (
                  <ul className="list-disc pl-5 space-y-1">
                    {paper.items.map((item) => (
                      <li key={item.unitId}>
                        <span className="font-mono text-xs text-teal-700 mr-1.5">{item.unitId}</span>
                        {item.rawTopics[0]?.en}
                      </li>
                    ))}
                  </ul>
                )}
                {"sections" in paper && paper.sections && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {paper.sections.map((sec) => (
                      <div key={sec.sectionId} className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                        <div className="font-bold text-slate-900 mb-1">{sec.title.en}</div>
                        <ul className="list-disc pl-4 space-y-1 text-xs">
                          {sec.topics.map((t, i) => (
                            <li key={i}>{t.en}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
                {"parts" in paper && paper.parts && (
                  <div className="space-y-3">
                    {paper.parts.map((part) => (
                      <div key={part.partId} className="rounded-lg bg-slate-50 p-3.5 border border-slate-200">
                        <div className="font-bold text-slate-900 mb-2">
                          Part {part.partRoman}: {part.title.en}
                        </div>
                        <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm">
                          {part.units.map((u) => (
                            <li key={u.unitId}>
                              <span className="font-mono text-[11px] text-teal-700 mr-1.5">{u.unitId}</span>
                              {u.rawTopics[0]?.en}
                            </li>
                          ))}
                        </ol>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      )}

      {/* TAB 3: GROUP-I <-> GROUP-II CROSSWALK */}
      {activeTab === "crosswalk" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-teal-700" />
            <div>
              <h2 className="font-bold text-slate-900">Group-I ↔ Group-II Syllabus Overlap Matrix</h2>
              <p className="text-xs text-slate-600">{GROUP1_GROUP2_CROSSWALK.description}</p>
            </div>
          </div>
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="p-3 font-bold">Level</th>
                <th className="p-3 font-bold">Topic Cluster</th>
                <th className="p-3 font-bold">Group-I Mains & Prelims</th>
                <th className="p-3 font-bold">Group-II Objective Overlap</th>
                <th className="p-3 font-bold">Strength</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {GROUP1_GROUP2_CROSSWALK.mappings.map((m) => (
                <tr key={m.mappingId} className="hover:bg-slate-50/70">
                  <td className="p-3 font-bold text-teal-800">{m.curriculumLevelId}</td>
                  <td className="p-3 font-semibold text-slate-900">{m.topicCluster.en}</td>
                  <td className="p-3 text-slate-700">
                    <div>{m.group1MainsPaperId} ({m.group1MainsUnitIds.length} units)</div>
                    <div className="text-xs text-slate-500">
                      Prelims: {m.group1PrelimsUnitIds.length > 0 ? m.group1PrelimsUnitIds.join(", ") : "Qualifying"}
                    </div>
                  </td>
                  <td className="p-3 text-slate-700">
                    {m.group2Alignments.length === 0 ? (
                      <span className="text-slate-400">Mains-exclusive</span>
                    ) : (
                      m.group2Alignments.map((a) => (
                        <div key={a.paperId} className="mb-1">
                          <strong>{a.paperId}:</strong> {a.notes}
                        </div>
                      ))
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        m.overlapStrength === "near_identical"
                          ? "bg-emerald-100 text-emerald-800"
                          : m.overlapStrength === "high"
                          ? "bg-teal-100 text-teal-800"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {m.overlapStrength.replace("_", " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
