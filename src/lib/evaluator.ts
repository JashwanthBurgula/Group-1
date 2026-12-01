import type { MainsSubmission, ReservationCategory } from "./types";

export interface MainsPromptDef {
  promptId: string;
  paperId: string;
  paperLabel: string;
  unitRef: string;
  title: string;
  directive: string;
  targetWords: number;
  expectedKeywords: string[];
  telanganaMarkers: string[];
  modelOutline: {
    introduction: string;
    bodyPoints: string[];
    wayForward: string;
  };
}

export function evaluateMainsAnswerLocal(
  prompt: MainsPromptDef,
  answerText: string
): Omit<MainsSubmission, "id" | "createdAt"> {
  const cleaned = answerText.trim();
  const words = cleaned ? cleaned.split(/\s+/).length : 0;
  const lower = cleaned.toLowerCase();

  // 1. Directive & structure check (/20 each)
  const paragraphs = cleaned.split(/\n+/).filter((p) => p.trim().length > 20);
  const hasIntro = words >= 30 && paragraphs.length >= 1;
  const hasBody = paragraphs.length >= 2 || /1\.|2\.|- |\u2022/.test(cleaned);
  const hasConclusion =
    /way forward|conclu|therefore|thus|overall|recommendations|summary/i.test(lower) ||
    paragraphs.length >= 3;

  const structureClarity = Math.min(
    20,
    (hasIntro ? 7 : 2) + (hasBody ? 7 : 2) + (hasConclusion ? 6 : 1)
  );

  // Directive adherence (/20)
  const directiveAdherence =
    words >= prompt.targetWords * 0.6 && paragraphs.length >= 2
      ? 16
      : words >= 50
      ? 12
      : 6;

  // 2. Keyword / factual & article depth (/25)
  const matchedKeywords = prompt.expectedKeywords.filter((kw) =>
    lower.includes(kw.toLowerCase())
  );
  const kwRatio =
    prompt.expectedKeywords.length > 0
      ? matchedKeywords.length / prompt.expectedKeywords.length
      : 0.5;
  const factualAndArticleDepth = Math.round(6 + kwRatio * 19);

  // 3. Telangana context (/20)
  const matchedTg = prompt.telanganaMarkers.filter((m) =>
    lower.includes(m.toLowerCase())
  );
  const tgRatio =
    prompt.telanganaMarkers.length > 0
      ? matchedTg.length / prompt.telanganaMarkers.length
      : 0.5;
  const telanganaContext = Math.round(4 + tgRatio * 16);

  // 4. Word limit discipline (/15)
  const ratio = prompt.targetWords > 0 ? words / prompt.targetWords : 1;
  let wordLimitDiscipline = 5;
  if (ratio >= 0.85 && ratio <= 1.15) wordLimitDiscipline = 15;
  else if (ratio >= 0.65 && ratio <= 1.3) wordLimitDiscipline = 11;
  else if (ratio >= 0.4) wordLimitDiscipline = 8;

  const totalScore =
    directiveAdherence +
    structureClarity +
    factualAndArticleDepth +
    telanganaContext +
    wordLimitDiscipline;

  const feedback: string[] = [];
  if (!hasConclusion) {
    feedback.push("Add an explicit Conclusion / Way Forward paragraph for administrative balance.");
  }
  const missingKw = prompt.expectedKeywords
    .filter((kw) => !lower.includes(kw.toLowerCase()))
    .slice(0, 4);
  if (missingKw.length > 0) {
    feedback.push(`Missing high-value core concepts/terms: ${missingKw.join(", ")}.`);
  }
  const missingTg = prompt.telanganaMarkers
    .filter((m) => !lower.includes(m.toLowerCase()))
    .slice(0, 3);
  if (missingTg.length > 0) {
    feedback.push(`Strengthen Telangana specificity (e.g., ${missingTg.join(", ")}).`);
  }
  if (ratio < 0.75) {
    feedback.push(`Answer is under-length (${words}/${prompt.targetWords} words). Expand analytical points.`);
  } else if (ratio > 1.2) {
    feedback.push(`Answer exceeds word budget (${words}/${prompt.targetWords} words). Tighten phrasing.`);
  }
  if (feedback.length === 0) {
    feedback.push("Strong exam-ready structure, factual density, and word discipline.");
  }

  return {
    paperId: prompt.paperId,
    promptId: prompt.promptId,
    promptTitle: prompt.title,
    answerText: cleaned,
    wordCount: words,
    targetWords: prompt.targetWords,
    rubricScores: {
      directiveAdherence,
      structureClarity,
      factualAndArticleDepth,
      telanganaContext,
      wordLimitDiscipline,
    },
    totalScore,
    feedback,
  };
}

export interface RankEstimateResult {
  scoreNormalized900: number;
  totalScale: 900 | 1000;
  prelimsSafeZoneEstimate: string;
  estimatedOverallRankBand: string;
  estimatedCategoryRankBand: string;
  postTierLabel: string;
  likelyPosts: string[];
  disclaimer: string;
}

const CATEGORY_OFFSET_BONUS: Record<ReservationCategory, number> = {
  OC: 0,
  EWS: 12,
  "BC-A": 28,
  "BC-B": 18,
  "BC-C": 32,
  "BC-D": 16,
  "BC-E": 26,
  SC: 42,
  ST: 46,
};

export function estimateRankAndPosts(params: {
  mainsProjected900: number;
  interviewScore100: number;
  interviewEnabled: boolean;
  prelimsMockPercent: number;
  category: ReservationCategory;
  horizontalWomen: boolean;
}): RankEstimateResult {
  const totalScale: 900 | 1000 = params.interviewEnabled ? 1000 : 900;
  const rawScore = params.interviewEnabled
    ? params.mainsProjected900 + params.interviewScore100
    : params.mainsProjected900;

  const pct = (rawScore / totalScale) * 100;
  const catBoostPct =
    (CATEGORY_OFFSET_BONUS[params.category] / 900) * 100 +
    (params.horizontalWomen ? 1.5 : 0);
  const effectivePct = pct + catBoostPct;

  let estimatedOverallRankBand = "Outside Top 1,200 (Needs Improvement)";
  let estimatedCategoryRankBand = "Below Selection Band";
  let postTierLabel = "Foundation Building Needed";
  let likelyPosts = ["Focus on clearing Prelims cutoff & lifting Mains score above 52%"];

  if (effectivePct >= 62) {
    estimatedOverallRankBand = "Top 1 – 60 (Illustrative Band)";
    estimatedCategoryRankBand = `${params.category} Top 1 – 15`;
    postTierLabel = "Top Administrative & Police Cadre";
    likelyPosts = ["Deputy Collector", "DSP (Civil)"];
  } else if (effectivePct >= 56) {
    estimatedOverallRankBand = "Rank 61 – 180 (Illustrative Band)";
    estimatedCategoryRankBand = `${params.category} Rank 16 – 45`;
    postTierLabel = "Upper-Middle Executive Cadre";
    likelyPosts = ["Commercial Tax Officer (CTO)", "Regional Transport Officer (RTO)", "District Registrar"];
  } else if (effectivePct >= 50) {
    estimatedOverallRankBand = "Rank 181 – 380 (Illustrative Band)";
    estimatedCategoryRankBand = `${params.category} Rank 46 – 110`;
    postTierLabel = "Middle Gazetted Cadre";
    likelyPosts = [
      "Municipal Commissioner Gr-II",
      "District Panchayat Officer",
      "Asst. Treasury Officer",
      "Deputy Superintendent (Jails)",
    ];
  } else if (effectivePct >= 44) {
    estimatedOverallRankBand = "Rank 381 – 650 (Illustrative Band)";
    estimatedCategoryRankBand = `${params.category} Rank 111 – 200`;
    postTierLabel = "Welfare & Allied Gazetted Cadre";
    likelyPosts = [
      "Welfare Officer (BC / Tribal / Social Welfare)",
      "District Employment Officer",
      "District Fire Officer",
      "Assistant Audit Officer",
    ];
  }

  const prelimsSafeZoneEstimate =
    params.prelimsMockPercent >= 68
      ? "Strong Prelims Buffer (68%+)"
      : params.prelimsMockPercent >= 55
      ? "Borderline Prelims Zone (55–67%)"
      : "High Prelims Risk (<55%)";

  return {
    scoreNormalized900: rawScore,
    totalScale,
    prelimsSafeZoneEstimate,
    estimatedOverallRankBand,
    estimatedCategoryRankBand,
    postTierLabel,
    likelyPosts,
    disclaimer:
      "ESTIMATE ONLY — Not an official TGPSC cutoff. Actual ranks and post allotments depend on cycle vacancies, paper difficulty, normalization, local Multi-Zone rules, horizontal reservations, and post preferences.",
  };
}
