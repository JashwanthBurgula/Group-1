import type {
  FlashcardProgress,
  InterviewSession,
  MainsSubmission,
  MistakeEntry,
  MistakeReason,
  ProgressState,
  TestAttempt,
  UserSettings,
} from "./types";

const STORAGE_KEY = "tgpsc_group1_platform_v1";

export const DEFAULT_SETTINGS: UserSettings = {
  language: "en",
  unlockMode: "strict",
  category: "BC-D",
  horizontalWomen: false,
  horizontalPwd: false,
  localZone: "Multi-Zone I",
  targetExamDate: "2027-06-15",
  interviewStageEnabled: false,
  dailyTargetHours: 6,
  voiceRate: 1.0,
};

export const DEFAULT_PROGRESS: ProgressState = {
  settings: DEFAULT_SETTINGS,
  passedLessons: {},
  passedLevelTests: {},
  flashcards: {},
  mistakes: [],
  testAttempts: [],
  mainsSubmissions: [],
  interviewSessions: [],
  studyDays: [],
  dailyChecklist: {},
};

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysIso(baseDate: string, days: number): string {
  const d = new Date(`${baseDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
      passedLessons: parsed.passedLessons ?? {},
      passedLevelTests: parsed.passedLevelTests ?? {},
      flashcards: parsed.flashcards ?? {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      testAttempts: Array.isArray(parsed.testAttempts) ? parsed.testAttempts : [],
      mainsSubmissions: Array.isArray(parsed.mainsSubmissions) ? parsed.mainsSubmissions : [],
      interviewSessions: Array.isArray(parsed.interviewSessions) ? parsed.interviewSessions : [],
      studyDays: Array.isArray(parsed.studyDays) ? parsed.studyDays : [],
      dailyChecklist: parsed.dailyChecklist ?? {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: ProgressState): ProgressState {
  const today = todayIso();
  const studyDays = state.studyDays.includes(today)
    ? state.studyDays
    : [...state.studyDays, today];
  const next = { ...state, studyDays };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors cleanly
    }
  }
  return next;
}

export function computeStreak(studyDays: string[]): number {
  if (studyDays.length === 0) return 0;
  const set = new Set(studyDays);
  const today = todayIso();
  const yesterday = addDaysIso(today, -1);
  let cursor = set.has(today) ? today : set.has(yesterday) ? yesterday : null;
  if (!cursor) return 0;
  let streak = 0;
  while (cursor && set.has(cursor)) {
    streak += 1;
    cursor = addDaysIso(cursor, -1);
  }
  return streak;
}

export function scheduleSm2Card(
  existing: FlashcardProgress | undefined,
  cardId: string,
  lessonId: string,
  levelId: string,
  quality: 1 | 3 | 4 | 5
): FlashcardProgress {
  const today = todayIso();
  if (!existing) {
    const initialDays = quality === 1 ? 1 : quality === 3 ? 1 : quality === 4 ? 7 : 14;
    return {
      cardId,
      lessonId,
      levelId,
      easeFactor: 2.5,
      intervalDays: initialDays,
      repetitions: quality === 1 ? 0 : 1,
      nextDueDate: addDaysIso(today, initialDays),
      lastReviewedAt: new Date().toISOString(),
    };
  }

  let { easeFactor, intervalDays, repetitions } = existing;
  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 7;
    else if (repetitions === 2) intervalDays = 30;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }
  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));

  return {
    cardId,
    lessonId,
    levelId,
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    repetitions,
    nextDueDate: addDaysIso(today, intervalDays),
    lastReviewedAt: new Date().toISOString(),
  };
}

export function enqueueLessonFlashcards(
  state: ProgressState,
  lessonId: string,
  levelId: string,
  cardIds: string[]
): ProgressState {
  const today = todayIso();
  const nextCards = { ...state.flashcards };
  for (const cardId of cardIds) {
    if (!nextCards[cardId]) {
      nextCards[cardId] = {
        cardId,
        lessonId,
        levelId,
        easeFactor: 2.5,
        intervalDays: 1,
        repetitions: 0,
        nextDueDate: today,
        lastReviewedAt: new Date().toISOString(),
      };
    }
  }
  return saveProgress({ ...state, flashcards: nextCards });
}

export function appendMistakes(
  state: ProgressState,
  entries: Omit<MistakeEntry, "id" | "createdAt" | "resolved">[]
): ProgressState {
  const existingKeys = new Set(
    state.mistakes.filter((m) => !m.resolved).map((m) => `${m.questionId}:${m.lessonOrTestId}`)
  );
  const additions: MistakeEntry[] = [];
  for (const e of entries) {
    const key = `${e.questionId}:${e.lessonOrTestId}`;
    if (!existingKeys.has(key)) {
      additions.push({
        ...e,
        id: `MSK-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        resolved: false,
      });
    }
  }
  if (additions.length === 0) return state;
  return saveProgress({
    ...state,
    mistakes: [...additions, ...state.mistakes].slice(0, 300),
  });
}

export function updateMistakeReason(
  state: ProgressState,
  id: string,
  reason: MistakeReason
): ProgressState {
  return saveProgress({
    ...state,
    mistakes: state.mistakes.map((m) => (m.id === id ? { ...m, reason } : m)),
  });
}

export function toggleMistakeResolved(state: ProgressState, id: string): ProgressState {
  return saveProgress({
    ...state,
    mistakes: state.mistakes.map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m)),
  });
}

export function recordTestAttempt(state: ProgressState, attempt: TestAttempt): ProgressState {
  return saveProgress({
    ...state,
    testAttempts: [attempt, ...state.testAttempts].slice(0, 100),
  });
}

export function recordMainsSubmission(state: ProgressState, sub: MainsSubmission): ProgressState {
  return saveProgress({
    ...state,
    mainsSubmissions: [sub, ...state.mainsSubmissions].slice(0, 100),
  });
}

export function recordInterviewSession(state: ProgressState, session: InterviewSession): ProgressState {
  return saveProgress({
    ...state,
    interviewSessions: [session, ...state.interviewSessions].slice(0, 50),
  });
}

export function exportProgressJson(state: ProgressState): string {
  return JSON.stringify(state, null, 2);
}

export function importProgressJson(jsonText: string): ProgressState {
  const parsed = JSON.parse(jsonText) as Partial<ProgressState>;
  const merged: ProgressState = {
    ...DEFAULT_PROGRESS,
    ...parsed,
    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
  };
  return saveProgress(merged);
}

export function resetProgress(): ProgressState {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return DEFAULT_PROGRESS;
}
