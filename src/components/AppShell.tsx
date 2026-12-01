"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Bot,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FilePenLine,
  Flame,
  Lock,
  Menu,
  Mic,
  Unlock,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import { useProgress } from "./ProgressContext";
import { SunnyDrawer } from "./SunnyDrawer";
import { exportProgressJson, importProgressJson, resetProgress } from "@/lib/storage";

const NAV_ITEMS = [
  { href: "/", label: "Level Map", icon: BookOpen },
  { href: "/tests", label: "Prelims & Mocks", icon: ClipboardCheck },
  { href: "/mains", label: "Mains & Essay", icon: FilePenLine },
  { href: "/interview", label: "Interview", icon: Mic },
  { href: "/revision", label: "Revision & Plan", icon: CalendarClock },
  { href: "/analytics", label: "Rank & Analytics", icon: BarChart3 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { progress, streak, dueFlashcardCount, updateProgress, updateSettings } = useProgress();
  const [sunnyOpen, setSunnyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeLessonId = useMemo(() => {
    const match = pathname?.match(/^\/lesson\/([^/]+)/);
    return match ? match[1] : undefined;
  }, [pathname]);

  const daysUntilExam = useMemo(() => {
    const target = new Date(`${progress.settings.targetExamDate}T00:00:00`);
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Number.isFinite(diff) ? diff : 0;
  }, [progress.settings.targetExamDate]);

  const handleExport = () => {
    const blob = new Blob([exportProgressJson(progress)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tgpsc-group1-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg("Backup JSON downloaded.");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = importProgressJson(text);
      updateProgress(() => restored);
      setBackupMsg("Progress restored from backup.");
    } catch {
      setBackupMsg("Invalid backup JSON file.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="no-print sticky top-0 z-30 border-b border-slate-800 bg-slate-950 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 font-black text-xs tracking-tight text-white shadow">
                TG-1
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">TGPSC Group-I Mastery</div>
                <div className="text-[11px] text-slate-400">
                  Prelims · Mains ({progress.settings.interviewStageEnabled ? "900+100" : "900"}) · Group-II Crosswalk
                </div>
              </div>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-medium text-amber-300 border border-slate-800">
              <Flame className="h-3.5 w-3.5" />
              {streak}d streak
            </span>

            <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-medium text-teal-300 border border-slate-800">
              {progress.settings.category} · {daysUntilExam >= 0 ? `${daysUntilExam}d left` : "Exam active"}
            </span>

            <button
              type="button"
              onClick={() =>
                updateSettings({
                  unlockMode: progress.settings.unlockMode === "strict" ? "free_preview" : "strict",
                })
              }
              title="Switch between strict 70% mastery gating and free exploration"
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition ${
                progress.settings.unlockMode === "strict"
                  ? "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
                  : "border-amber-500/60 bg-amber-500/15 text-amber-300"
              }`}
            >
              {progress.settings.unlockMode === "strict" ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-teal-400" />
                  <span className="hidden sm:inline">70% Gate</span>
                </>
              ) : (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Free Explore</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                updateSettings({
                  language: progress.settings.language === "en" ? "te" : "en",
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              {progress.settings.language === "en" ? "EN / తెలుగు" : "తెలుగు / EN"}
            </button>

            <button
              type="button"
              onClick={() => setSunnyOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-teal-500"
            >
              <Bot className="h-4 w-4" />
              <span>Sunny Doubt?</span>
            </button>
          </div>
        </div>

        <nav className={`${mobileMenuOpen ? "block" : "hidden"} lg:block border-t border-slate-800/80 bg-slate-900`}>
          <div className="mx-auto flex max-w-7xl flex-col lg:flex-row lg:items-center lg:justify-between px-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-1 py-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/" || pathname?.startsWith("/lesson")
                    : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-teal-700 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.href === "/revision" && dueFlashcardCount > 0 && (
                      <span className="rounded-full bg-amber-400 px-1.5 py-0.2 text-[10px] font-bold text-slate-950">
                        {dueFlashcardCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2 py-2 lg:py-0 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <WifiOff className="h-3 w-3" />
                Local-First PWA
              </span>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-slate-800 hover:text-white"
              >
                <Download className="h-3 w-3" />
                Backup
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-slate-800 hover:text-white"
              >
                <Upload className="h-3 w-3" />
                Restore
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleImport}
              />
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Reset all local study progress?")) {
                    updateProgress(() => resetProgress());
                    setBackupMsg("Progress reset.");
                  }
                }}
                className="rounded px-2 py-1 text-slate-500 hover:bg-slate-800 hover:text-rose-300"
              >
                Reset
              </button>
            </div>
          </div>
        </nav>
      </header>

      {backupMsg && (
        <div className="no-print bg-teal-50 border-b border-teal-200 px-4 py-2 text-center text-xs font-medium text-teal-900">
          <CheckCircle2 className="inline h-3.5 w-3.5 mr-1" />
          {backupMsg}
        </div>
      )}

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6">{children}</main>

      <footer className="no-print border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            TGPSC Group-I Prep Platform · Built strictly on uploaded official Group-I & Group-II syllabus PDFs.
          </span>
          <span>
            No selection guarantee — always verify latest notifications at{" "}
            <span className="font-semibold text-slate-700">tgpsc.gov.in</span>.
          </span>
        </div>
      </footer>

      <SunnyDrawer
        open={sunnyOpen}
        onClose={() => setSunnyOpen(false)}
        activeLessonId={activeLessonId}
      />
    </div>
  );
}
