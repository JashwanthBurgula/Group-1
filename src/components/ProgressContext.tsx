"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEFAULT_PROGRESS,
  computeStreak,
  loadProgress,
  saveProgress,
  todayIso,
} from "@/lib/storage";
import type { ProgressState, UserSettings } from "@/lib/types";

interface ProgressContextValue {
  progress: ProgressState;
  hydrated: boolean;
  streak: number;
  dueFlashcardCount: number;
  updateProgress: (updater: (prev: ProgressState) => ProgressState) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const loaded = loadProgress();
    setProgress(loaded);
    setHydrated(true);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  const updateProgress = (updater: (prev: ProgressState) => ProgressState) => {
    setProgress((prev) => {
      const next = saveProgress(updater(prev));
      return next;
    });
  };

  const updateSettings = (patch: Partial<UserSettings>) => {
    updateProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const today = todayIso();
  const dueFlashcardCount = Object.values(progress.flashcards).filter(
    (c) => c.nextDueDate <= today
  ).length;
  const streak = computeStreak(progress.studyDays);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        hydrated,
        streak,
        dueFlashcardCount,
        updateProgress,
        updateSettings,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}
