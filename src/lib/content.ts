import levelMapRaw from "@data/curriculum/level-map.json";
import group1SyllabusRaw from "@data/syllabus/official-group1-syllabus.json";
import group2SyllabusRaw from "@data/syllabus/official-group2-syllabus.json";
import crosswalkRaw from "@data/syllabus/group1-group2-crosswalk.json";
import sampleL0Raw from "@data/curriculum/samples/level-0-diagnostic.json";
import sampleL1L1Raw from "@data/curriculum/samples/level-1-lesson-1.json";

import { TELANGANA_MOVEMENT_LESSONS } from "./lessonsPartA";
import { CORE_GS_LESSONS } from "./lessonsPartB";
import type {
  FlashcardDef,
  LessonDocument,
  LevelDefinition,
  LevelMapDocument,
  ProgressState,
  Question,
} from "./types";

export const OFFICIAL_G1_SYLLABUS = group1SyllabusRaw;
export const OFFICIAL_G2_SYLLABUS = group2SyllabusRaw;
export const GROUP1_GROUP2_CROSSWALK = crosswalkRaw;
export const RAW_LEVEL_MAP = levelMapRaw as LevelMapDocument;

const ALL_LESSONS_LIST: LessonDocument[] = [
  sampleL0Raw as unknown as LessonDocument,
  sampleL1L1Raw as unknown as LessonDocument,
  ...TELANGANA_MOVEMENT_LESSONS,
  ...CORE_GS_LESSONS,
];

const LESSON_MAP = new Map<string, LessonDocument>(
  ALL_LESSONS_LIST.map((l) => [l.lessonId, l])
);

// Build normalized active Level Map where every listed lesson resolves to a real 6-step LessonDocument
export const LEVEL_MAP: LevelMapDocument = {
  ...RAW_LEVEL_MAP,
  levels: RAW_LEVEL_MAP.levels.map((lvl) => {
    const builtForLevel = ALL_LESSONS_LIST.filter((l) => l.levelId === lvl.levelId);
    if (builtForLevel.length === 0) return lvl;
    return {
      ...lvl,
      lessons: builtForLevel.map((doc, idx) => {
        const orig = lvl.lessons.find((x) => x.lessonId === doc.lessonId);
        return {
          lessonId: doc.lessonId,
          order: idx + 1,
          title: doc.title,
          unitRefs: doc.officialUnitRefs,
          estimatedMinutes: orig?.estimatedMinutes ?? 25,
          masteryPassPercent: 70,
          sampleFile: orig?.sampleFile ?? null,
        };
      }),
    };
  }),
};

export function getAllLessons(): LessonDocument[] {
  return ALL_LESSONS_LIST;
}

export function getLessonById(lessonId: string): LessonDocument | undefined {
  return LESSON_MAP.get(lessonId);
}

export function getLevelById(levelId: string): LevelDefinition | undefined {
  return LEVEL_MAP.levels.find((l) => l.levelId === levelId);
}

export function getNextLessonId(currentLessonId: string): string | null {
  const orderedIds: string[] = [];
  for (const lvl of LEVEL_MAP.levels) {
    for (const les of lvl.lessons) {
      orderedIds.push(les.lessonId);
    }
  }
  const idx = orderedIds.indexOf(currentLessonId);
  if (idx >= 0 && idx + 1 < orderedIds.length) {
    return orderedIds[idx + 1];
  }
  return null;
}

export function isLevelUnlocked(level: LevelDefinition, progress: ProgressState): boolean {
  if (progress.settings.unlockMode === "free_preview") return true;
  if (level.unlockRule.type === "always_unlocked") return true;
  const reqId = level.unlockRule.requiredLevelId;
  if (!reqId) return true;
  if (level.unlockRule.type === "diagnostic_completed") {
    const diagLevel = getLevelById(reqId);
    if (!diagLevel) return true;
    const passedDiagLesson = diagLevel.lessons.every((l) => progress.passedLessons[l.lessonId]);
    return Boolean(progress.passedLevelTests[reqId] || passedDiagLesson);
  }
  // Previous level unlocked if its level test passed OR all its active lessons passed
  const prevLevel = getLevelById(reqId);
  if (!prevLevel) return true;
  const allPrevLessonsPassed = prevLevel.lessons.every((l) => Boolean(progress.passedLessons[l.lessonId]));
  return Boolean(progress.passedLevelTests[reqId] || allPrevLessonsPassed);
}

export function isLessonUnlocked(
  level: LevelDefinition,
  lessonOrder: number,
  progress: ProgressState
): boolean {
  if (progress.settings.unlockMode === "free_preview") return true;
  if (!isLevelUnlocked(level, progress)) return false;
  if (lessonOrder <= 1) return true;
  const prevLesson = level.lessons.find((l) => l.order === lessonOrder - 1);
  if (!prevLesson) return true;
  return Boolean(progress.passedLessons[prevLesson.lessonId]);
}

export interface FlashcardWithContext extends FlashcardDef {
  lessonId: string;
  levelId: string;
  lessonTitle: string;
}

export function getAllFlashcards(): FlashcardWithContext[] {
  const cards: FlashcardWithContext[] = [];
  for (const lesson of ALL_LESSONS_LIST) {
    for (const card of lesson.steps.flashcards) {
      cards.push({
        ...card,
        lessonId: lesson.lessonId,
        levelId: lesson.levelId,
        lessonTitle: lesson.title.en,
      });
    }
  }
  return cards;
}

export interface GeneratedTestPack {
  id: string;
  title: string;
  mode: "level_test" | "checkpoint_mock" | "group2_drill" | "pyq_drill";
  levelId: string;
  durationMinutes: number;
  questions: (Question & { sourceLevelId: string })[];
}

export function buildTestPacks(): GeneratedTestPack[] {
  const levelQuestionBank = new Map<string, (Question & { sourceLevelId: string })[]>();
  for (const lesson of ALL_LESSONS_LIST) {
    const list = levelQuestionBank.get(lesson.levelId) ?? [];
    for (const q of [...lesson.steps.quickCheck.questions, ...lesson.steps.lessonQuiz.questions]) {
      list.push({ ...q, sourceLevelId: lesson.levelId });
    }
    levelQuestionBank.set(lesson.levelId, list);
  }

  const allQuestions = Array.from(levelQuestionBank.values()).flat();
  const packs: GeneratedTestPack[] = [];

  // Level-weighted tests
  for (const lvl of LEVEL_MAP.levels) {
    if (lvl.levelId === "L0") continue;
    const currentQs = levelQuestionBank.get(lvl.levelId) ?? [];
    const priorQs = allQuestions.filter((q) => {
      const qLvl = getLevelById(q.sourceLevelId);
      return qLvl && qLvl.order > 0 && qLvl.order < lvl.order;
    });

    const combined =
      lvl.levelId === "L1" || priorQs.length === 0
        ? currentQs
        : [
            ...currentQs,
            ...priorQs.slice(0, Math.max(4, Math.round(currentQs.length * 0.65))),
          ];

    if (combined.length > 0) {
      packs.push({
        id: lvl.levelTest.testId,
        title: `${lvl.title.en} — Level-Weighted Test`,
        mode: "level_test",
        levelId: lvl.levelId,
        durationMinutes: Math.max(15, combined.length),
        questions: combined,
      });
    }
  }

  // Checkpoint Cumulative Mocks
  for (const ckpt of LEVEL_MAP.checkpointMocks) {
    const qs = allQuestions.filter((q) => ckpt.coveredLevelIds.includes(q.sourceLevelId));
    packs.push({
      id: ckpt.mockId,
      title: ckpt.title.en,
      mode: "checkpoint_mock",
      levelId: ckpt.unlockAfterLevelId,
      durationMinutes: Math.max(25, qs.length),
      questions: qs,
    });
  }

  // Group-II Crosswalk Objective Drills
  const g2p4Qs = levelQuestionBank.get("L1") ?? [];
  packs.push({
    id: "G2-CROSSWALK-P4",
    title: "Group-II Paper-IV Crosswalk Drill: Telangana Movement Objective Pack",
    mode: "group2_drill",
    levelId: "L1",
    durationMinutes: Math.max(20, g2p4Qs.length),
    questions: g2p4Qs,
  });

  const g2p2Qs = [
    ...(levelQuestionBank.get("L2") ?? []),
    ...(levelQuestionBank.get("L4") ?? []),
  ];
  packs.push({
    id: "G2-CROSSWALK-P2",
    title: "Group-II Paper-II Crosswalk Drill: History, Polity & Society",
    mode: "group2_drill",
    levelId: "L2",
    durationMinutes: Math.max(20, g2p2Qs.length),
    questions: g2p2Qs,
  });

  return packs;
}
