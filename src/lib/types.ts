export type Language = "en" | "te";

export interface LocalizedText {
  en: string;
  te?: string | null;
  ur?: string | null;
  translationStatus?: "verified" | "draft" | "pending";
}

export interface SourceRef {
  id: string;
  sourceType: string;
  citation: string;
  url?: string;
  reviewStatus: "human_verified" | "draft";
}

export type QuestionFormat =
  | "single_choice"
  | "statement_analysis"
  | "match_following"
  | "assertion_reason"
  | "chronology";

export interface QuestionOption {
  id: "A" | "B" | "C" | "D";
  text: LocalizedText;
}

export interface Question {
  questionId: string;
  format: QuestionFormat;
  difficulty: "foundation" | "tgpsc_standard" | "hard";
  stem: LocalizedText;
  statements?: LocalizedText[];
  matchPairs?: {
    left: LocalizedText[];
    right: LocalizedText[];
  };
  options: QuestionOption[];
  correctOptionId: "A" | "B" | "C" | "D";
  explanation: LocalizedText;
  topicTag: string;
  sourceRefId: string;
  pyqTag?: string | null;
}

export interface FlashcardDef {
  cardId: string;
  front: LocalizedText;
  back: LocalizedText;
  intervalPlanDays: number[];
  sourceRefId: string;
}

export interface LessonDocument {
  documentType: "sunny_lesson";
  schemaVersion: string;
  lessonId: string;
  levelId: string;
  title: LocalizedText;
  officialUnitRefs: string[];
  sources: SourceRef[];
  reviewStatus: "human_verified" | "draft";
  sunnyAssist: {
    plainSummary: LocalizedText;
    ragChunks: {
      chunkId: string;
      keywords: string[];
      content: LocalizedText;
      sourceRefId: string;
    }[];
  };
  steps: {
    sunnyScript: {
      segmentId: string;
      heading: LocalizedText;
      spokenText: LocalizedText;
      sourceRefId: string;
    }[];
    notesAndMnemonic: {
      onePageNotes: {
        heading: LocalizedText;
        bullets: LocalizedText[];
        sourceRefId: string;
      }[];
      mnemonic: {
        hookTitle: LocalizedText;
        formula: LocalizedText;
        breakdown: LocalizedText[];
      };
    };
    examplesAndTimeline: {
      visualType: "timeline" | "flowchart" | "comparison_table";
      items: {
        label: string;
        title: LocalizedText;
        detail: LocalizedText;
        sourceRefId: string;
      }[];
    };
    quickCheck: {
      isGated: false;
      questions: Question[];
    };
    lessonQuiz: {
      isGated: true;
      passingScorePercent: 70;
      questions: Question[];
    };
    flashcards: FlashcardDef[];
  };
}

export interface LevelLessonRef {
  lessonId: string;
  order: number;
  title: LocalizedText;
  unitRefs: string[];
  estimatedMinutes: number;
  masteryPassPercent: number;
  sampleFile: string | null;
}

export interface LevelDefinition {
  levelId: string;
  order: number;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  stageScope: string[];
  isOngoing: boolean;
  mvpPriority: string;
  unlockRule: {
    type: string;
    requiredLevelId: string | null;
    passingScorePercent: number;
  };
  officialUnitRefs: string[];
  lessons: LevelLessonRef[];
  levelTest: {
    testId: string;
    format: string;
    questionCount: number;
    currentLevelWeightPercent: number;
    priorUnlockedWeightPercent: number;
    passingScorePercent: number;
  };
}

export interface CheckpointMock {
  mockId: string;
  unlockAfterLevelId: string;
  title: LocalizedText;
  questionCount: number;
  durationMinutes: number;
  coveredLevelIds: string[];
}

export interface LevelMapDocument {
  documentType: "curriculum_level_map";
  schemaVersion: string;
  orderingRationale: string;
  levels: LevelDefinition[];
  checkpointMocks: CheckpointMock[];
}

export type ReservationCategory =
  | "OC"
  | "EWS"
  | "BC-A"
  | "BC-B"
  | "BC-C"
  | "BC-D"
  | "BC-E"
  | "SC"
  | "ST";

export interface UserSettings {
  language: Language;
  unlockMode: "strict" | "free_preview";
  category: ReservationCategory;
  horizontalWomen: boolean;
  horizontalPwd: boolean;
  localZone: "Multi-Zone I" | "Multi-Zone II";
  targetExamDate: string; // YYYY-MM-DD
  interviewStageEnabled: boolean; // false = 900 marks (PDF default); true = 1000 marks (with 100 interview)
  dailyTargetHours: number;
  voiceRate: number;
}

export interface FlashcardProgress {
  cardId: string;
  lessonId: string;
  levelId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextDueDate: string; // ISO date YYYY-MM-DD
  lastReviewedAt: string;
}

export type MistakeReason =
  | "Conceptual Gap"
  | "Fact / Date Slip"
  | "Reading / Statement Trap"
  | "Time Pressure";

export interface MistakeEntry {
  id: string;
  questionId: string;
  lessonOrTestId: string;
  levelId: string;
  topicTag: string;
  stem: string;
  chosenOptionId: string;
  correctOptionId: string;
  explanation: string;
  reason: MistakeReason;
  createdAt: string;
  resolved: boolean;
}

export interface TestAttempt {
  attemptId: string;
  title: string;
  mode: "level_test" | "checkpoint_mock" | "group2_drill" | "pyq_drill" | "lesson_quiz";
  levelId: string;
  score: number;
  maxScore: number;
  percent: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  durationSeconds: number;
  topicBreakdown: Record<string, { correct: number; total: number }>;
  createdAt: string;
}

export interface MainsSubmission {
  id: string;
  paperId: string;
  promptId: string;
  promptTitle: string;
  answerText: string;
  wordCount: number;
  targetWords: number;
  rubricScores: {
    directiveAdherence: number; // /20
    structureClarity: number; // /20
    factualAndArticleDepth: number; // /25
    telanganaContext: number; // /20
    wordLimitDiscipline: number; // /15
  };
  totalScore: number; // /100
  feedback: string[];
  createdAt: string;
}

export interface InterviewSession {
  id: string;
  dafProfile: {
    homeDistrict: string;
    degree: string;
    workExperience: string;
    hobbies: string;
    firstPreference: string;
  };
  responses: {
    questionId: string;
    category: string;
    question: string;
    userAnswer: string;
    selfScore: number; // 1-10
  }[];
  averageScore100: number;
  createdAt: string;
}

export interface ProgressState {
  settings: UserSettings;
  passedLessons: Record<string, { bestScorePercent: number; passedAt: string }>;
  passedLevelTests: Record<string, { bestScorePercent: number; passedAt: string }>;
  flashcards: Record<string, FlashcardProgress>;
  mistakes: MistakeEntry[];
  testAttempts: TestAttempt[];
  mainsSubmissions: MainsSubmission[];
  interviewSessions: InterviewSession[];
  studyDays: string[]; // YYYY-MM-DD
  dailyChecklist: Record<string, string[]>; // YYYY-MM-DD -> completed block IDs
}
