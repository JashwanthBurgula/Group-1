import type { Language, LessonDocument, LocalizedText } from "./types";

export function pickText(text: LocalizedText | undefined | null, lang: Language): {
  value: string;
  pendingTelugu: boolean;
} {
  if (!text) return { value: "", pendingTelugu: false };
  if (lang === "te") {
    if (text.te && text.te.trim().length > 0) {
      return { value: text.te, pendingTelugu: false };
    }
    return { value: text.en, pendingTelugu: true };
  }
  return { value: text.en, pendingTelugu: false };
}

export interface GroundedAnswer {
  answer: string;
  citations: { chunkId: string; lessonId: string; sourceCitation: string }[];
  grounded: boolean;
}

const STOPWORDS = new Set([
  "what", "when", "where", "which", "who", "whom", "whose", "why", "how",
  "is", "are", "was", "were", "the", "a", "an", "in", "on", "of", "for",
  "to", "and", "or", "with", "about", "explain", "tell", "me", "please",
  "did", "do", "does", "can", "you", "this", "that", "it",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0c00-\u0c7f\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

export function answerDoubtGrounded(
  query: string,
  lessons: LessonDocument[],
  preferredLessonId: string | undefined,
  lang: Language
): GroundedAnswer {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) {
    return {
      answer:
        "Please ask a specific question about the TGPSC syllabus, dates, committees, articles, or concepts in the vetted notes.",
      citations: [],
      grounded: false,
    };
  }

  interface CandidateChunk {
    score: number;
    chunkId: string;
    lessonId: string;
    text: string;
    sourceCitation: string;
  }

  const candidates: CandidateChunk[] = [];

  for (const lesson of lessons) {
    const srcMap = new Map(lesson.sources.map((s) => [s.id, s.citation]));
    const boost = lesson.lessonId === preferredLessonId ? 1.35 : 1.0;

    for (const chunk of lesson.sunnyAssist.ragChunks) {
      const enText = chunk.content.en;
      const teText = chunk.content.te ?? "";
      const corpus = `${enText} ${teText} ${chunk.keywords.join(" ")} ${lesson.title.en}`.toLowerCase();

      let hits = 0;
      for (const tok of qTokens) {
        if (chunk.keywords.some((k) => k.toLowerCase().includes(tok))) {
          hits += 2.2;
        } else if (corpus.includes(tok)) {
          hits += 1.0;
        }
      }
      if (hits > 0) {
        const display = pickText(chunk.content, lang).value;
        candidates.push({
          score: hits * boost,
          chunkId: chunk.chunkId,
          lessonId: lesson.lessonId,
          text: display,
          sourceCitation: srcMap.get(chunk.sourceRefId) ?? chunk.sourceRefId,
        });
      }
    }

    for (const seg of lesson.steps.sunnyScript) {
      const corpus = `${seg.heading.en} ${seg.spokenText.en}`.toLowerCase();
      let hits = 0;
      for (const tok of qTokens) {
        if (corpus.includes(tok)) hits += 0.85;
      }
      if (hits >= 1.5) {
        candidates.push({
          score: hits * boost,
          chunkId: seg.segmentId,
          lessonId: lesson.lessonId,
          text: pickText(seg.spokenText, lang).value,
          sourceCitation: srcMap.get(seg.sourceRefId) ?? seg.sourceRefId,
        });
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const top = candidates.slice(0, 2).filter((c) => c.score >= 1.5);

  if (top.length === 0) {
    return {
      answer:
        "Not found in the vetted lesson corpus yet. Sunny refuses to guess outside verified sources—please verify this point in NCERT, Telugu Akademi, or an official TGPSC/Govt document.",
      citations: [],
      grounded: false,
    };
  }

  const combined = top.map((c) => `[${c.lessonId} · ${c.chunkId}] ${c.text}`).join("\n\n");
  return {
    answer: combined,
    citations: top.map((c) => ({
      chunkId: c.chunkId,
      lessonId: c.lessonId,
      sourceCitation: c.sourceCitation,
    })),
    grounded: true,
  };
}

export function speakSunnyText(
  text: string,
  lang: Language,
  rate = 1.0,
  onEnd?: () => void
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const targetPrefix = lang === "te" ? "te" : "en-IN";
  const matchedVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix.toLowerCase())) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang === "te" ? "te" : "en"));
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }
  utterance.lang = lang === "te" ? "te-IN" : "en-IN";
  utterance.rate = rate;
  if (onEnd) utterance.onend = onEnd;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSunnySpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
