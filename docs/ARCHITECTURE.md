# TGPSC Group-I Prep Platform — Master Architecture & Design Specification

> **Verification & Guarantee Policy**
> - **No selection guarantee**: Group-I is a rank-based competitive examination whose cut-offs, vacancies, and difficulty vary by cycle. The platform guarantees **100% syllabus coverage**, a **70% mastery gate on every lesson**, **exam-standard practice**, and **transparent analytics**.
> - **Notification verification**: All exam schemes and syllabi in `data/syllabus/` are derived directly from the two uploaded official TGPSC Group-I and Group-II scheme/syllabus PDFs. Always re-verify marks, negative marking, qualifying thresholds, and interview status against the latest official notification on `tgpsc.gov.in` before locking live content.

---

## 1. Reconciled Exam Structure (Verified Against Official PDFs)

### 1.1 TGPSC Group-I Services (Hons. Degree Standard)

| Stage | Paper / Component | Duration | Max Marks | Notes (from uploaded official PDF) |
| :--- | :--- | :---: | :---: | :--- |
| **Preliminary Test** | General Studies & Mental Ability (Objective Type, 150 Questions) | 2½ hrs | 150 | Screening test for shortlisting candidates to Mains (13 syllabus topics). |
| **Written Exam (Main)** | General English (**Qualifying Test**, X Class Standard) | 3 hrs | 150 | Qualifying only; marks are **not** counted in the 900-mark merit total. |
| **Main — Paper I** | General Essay | 3 hrs | 150 | 3 Sections (3 questions each); candidate writes 3 essays (1 per section × 50 marks). |
| **Main — Paper II** | History, Culture and Geography | 3 hrs | 150 | I. India (special ref. 1757–1947), II. Telangana, III. Geography of India & Telangana. |
| **Main — Paper III** | Indian Society, Constitution and Governance | 3 hrs | 150 | I. Indian Society/Movements, II. Constitution of India, III. Governance. |
| **Main — Paper IV** | Economy and Development | 3 hrs | 150 | I. Indian Economy, II. Telangana Economy, III. Development & Environmental Problems. |
| **Main — Paper V** | Science & Technology and Data Interpretation | 3 hrs | 150 | I. Role/Impact of S&T, II. Modern Trends in Science, III. Data Interpretation & Problem Solving. |
| **Main — Paper VI** | Telangana Movement and State Formation | 3 hrs | 150 | I. Idea of Telangana (1948–1970), II. Mobilisational Phase (1971–1990), III. Towards Statehood (1991–2014). |
| **Mains Merit Total** | **Papers I–VI** | — | **900** | **No Interview stage is listed in the uploaded official Group-I PDF.** |

> **Reconciliation Note vs. Earlier Draft**: Earlier notes assumed a 100-mark Interview (total 1,000). Because the uploaded Group-I PDF lists only Prelims (150) + Qualifying English (150) + Mains Papers I–VI (900), the platform defaults to `interviewStageEnabled: false` (`totalMeritMarks: 900`) and treats the Interview / Mock Panel module as an optional late-stage toggle (`1000`-mark mode) if a future TGPSC notification reintroduces it.

### 1.2 TGPSC Group-II Services (Objective Practice Engine)

| Paper | Subject | Questions | Duration | Max Marks | Group-I Overlap |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Paper-I** | General Studies and General Abilities (11 items incl. Basic English 10th Class Std) | 150 | 2½ hrs | 150 | Group-I Prelims (13 items) + General English qualifying basics |
| **Paper-II** | History, Polity and Society (`3 × 50`) | 150 | 2½ hrs | 150 | Group-I Mains Paper-II (History/Culture) & Paper-III (Polity/Society) |
| **Paper-III** | Economy and Development (`3 × 50`) | 150 | 2½ hrs | 150 | Group-I Mains Paper-IV (Indian Economy, Telangana Economy, Environment) |
| **Paper-IV** | Telangana Movement and State Formation (`3 × 50`) | 150 | 2½ hrs | 150 | Near 1:1 unit match with **Group-I Mains Paper-VI** |
| **Total** | Written Exam (English, Telugu, and Urdu) | **600** | — | **600** | High-yield objective question bank source for Group-I Prelims & concept drills |

---

## 2. Curriculum Architecture: Official-Syllabus-First Level Map

Rather than splitting Prelims and Mains into silos, the curriculum teaches **one integrated depth layer** mapped directly to the official Group-I syllabus and ordered for maximum score leverage (starting with Telangana Movement, Paper VI):

1. **Level 0 — Orientation, Exam Anatomy & Diagnostic Test**: Exam pattern, Prelims-to-Mains overlap matrix, study-layer method (Base → 1-page Notes → Spaced Revision → Testing), memory hooks, and a 30-question diagnostic baseline.
2. **Level 1 — Telangana Movement & State Formation (Paper VI)** *(Phase 1 MVP Starter)*:
   - Era 1: The Idea of Telangana (1948–1970) — 5 units
   - Era 2: Mobilisational Phase (1971–1990) — 5 units
   - Era 3: Towards Formation of Telangana State (1991–2014) — 5 units
3. **Level 2 — Indian Society, Constitution, Polity & Governance (Paper III + Prelims 8, 9, 12)**: 15 official units across Society/Social Exclusion, Constitution, and Governance.
4. **Level 3 — Economy & Development: India and Telangana (Paper IV Parts I–II + Prelims 5, 10)**: 10 official units covering National Income, Banking, Public Finance, Telangana GSDP, Land Reforms, Agriculture, Industry/IT. *(Checkpoint Mock #1 after Level 3).*
5. **Level 4 — History, Culture & Heritage: India and Telangana (Paper II Parts I–II + Prelims 7, 11)**: 10 official units (Ancient/Medieval/Modern India 1757–1947 + Satavahanas to Asaf Jahis, socio-cultural awakening, Peoples Movement).
6. **Level 5 — Geography: World, India & Telangana (Paper II Part III + Prelims 6)**: 5+ official units covering Physiography, Monsoon, Irrigation/Mission Kakatiya, Minerals, Tribal areas, Hyderabad urban evolution.
7. **Level 6 — Environment, Science & Technology (Paper IV Part III + Paper V Parts I–II + Prelims 3, 4)**: 15 official units covering Ecology, Climate/Disaster Management, Space/Energy/ICT, Biotech, Health/Vaccines. *(Checkpoint Mock #2 after Level 6).*
8. **Level 7 — Logical Reasoning, Analytical Ability & Data Interpretation (Paper V Part III + Prelims 13)**: 5 official units (Graphs/Charts, Probability/Tabular, Quantitative Aptitude, Time/Speed, Structured Decision Making).
9. **Level 8 — General English Qualifying Prep (X Class Standard)**: 8 official units (Spotting Errors, Fill in the Blanks, Re-writing/Voice/Speech, Jumbled Sentences, Comprehension, Précis, Expansion, Letter Writing).
10. **Level 9 — General Essay & Mains Answer Writing Lab (Paper I + Papers II–VI)**: 6 official Essay themes across 3 sections + structured answer-writing drills (Intro → Body → Telangana Data/Case → Way Forward). *(Checkpoint Mock #3 + Final Series after Level 9).*
11. **Ongoing Stream — Current Affairs & International Relations (Prelims 1, 2 + Cross-Paper Mains Integration)**: Daily/monthly digests tagged to Levels 1–7, with monthly 50-question compilation quizzes.

---

## 3. Core Product & Pedagogical Features

### 3.1 Strict 6-Step Lesson Template
Every lesson in `data/curriculum/` follows an enforced state machine in this exact order:
1. **Sunny's Spoken Explanation**: Synchronized script segments (`sunnyScript`) rendered with on-screen highlights and browser **Web Speech API** (`speechSynthesis`, supporting English `en-IN` and Telugu `te-IN` voices where available, with playback speed `0.85x / 1.0x / 1.25x`).
2. **Structured Notes + Memory Hook**: Concise "one-page-per-syllabus-line" notes paired with a mnemonic, acronym, or comparison table (`notesAndMnemonic`).
3. **Examples & Visual Timeline / Flowchart**: Chronological timeline nodes or process flowchart steps (`examplesAndTimeline`) grounded in official sources.
4. **Quick Check (3–5 Questions)**: Ungated low-stakes recall items with immediate step-by-step explanations (`quickCheck`).
5. **Mastery Gate Lesson Quiz (`>= 70%`)**: Exam-standard MCQs (statement-based, match-the-following, assertion-reason, chronology). Scoring **70% or higher** unlocks the next lesson; failing triggers targeted weak-subtopic review (`lessonQuiz`).
6. **Spaced-Repetition Flashcard Deck**: Upon completion, lesson flashcards (`flashcards`) are automatically enqueued into the user's **SM-2 / Day-1, Day-7, Day-30, Day-90** revision queue.

### 3.2 Sunny, the Grounded AI Teacher (Zero-Config Local-First Mode)
- **Voice**: Web Speech API (`window.speechSynthesis`) for the MVP with graceful fallback to text-only captions if TTS voices are unavailable in a browser; abstract `TtsProvider` interface allows swapping in Google Cloud TTS or ElevenLabs in Phase 3+.
- **"Doubt?" Grounded Q&A**: In zero-config local-first mode, Sunny never hallucinates from open weights. A local **BM25 / TF-IDF + keyword chunk retriever** indexes all vetted `sunnyScript`, `notesAndMnemonic`, `examplesAndTimeline`, and `sourceRef` chunks. Every answer cites the exact lesson/source chunk ID (`[L1-U1-C2]`) and refuses out-of-corpus claims with *"Not in verified syllabus notes yet—check official source."*
- **Action Chips**:
  - `Explain simpler` → switches to `plainSummary` / `eli15` pre-authored breakdown.
  - `Give a mnemonic` → surfaces the lesson's memory hook + comparison table.
  - `Quiz me on this` → draws 3 targeted questions from the current topic's bank.

### 3.3 Bilingual Toggle (`EN` / `TE`)
- Every user-facing syllabus title, lesson script, note, question stem, and option supports `{ en: string, te: string }` via `LocalizedText`.
- If a Telugu translation is pending in draft content (`te: null` or `translationStatus: "pending"`), the UI gracefully displays the English text with a `"Telugu translation pending review"` badge—never machine-translated unverified legal/constitutional terminology.

### 3.4 Testing & Gating Design
- **Question Formats**:
  1. `single_choice` (direct conceptual)
  2. `statement_analysis` ("Consider statements 1, 2, 3 — how many/which are correct?")
  3. `match_following` (List-I / List-II pairs: Committees, Years, Personalities, Articles)
  4. `assertion_reason` (Assertion A & Reason R)
  5. `chronology` (Arrange events/G.O.s in ascending chronological order)
- **Mock Cadence**:
  - *End-of-Level Test*: Level-weighted test (60% current level + 40% previously unlocked levels) in TGPSC Prelims format so learners are never tested on locked future levels.
  - *Checkpoint Full-Length Mocks (150 Qs / 150 mins)*: Unlocked after **Level 3**, **Level 6**, and **Level 9**, plus Previous Year Question (PYQ) papers (Group-I Prelims + Group-II Papers I–IV).
- **Mains Answer Writing Lab (Phase 3)**: Typed or uploaded answer sheets evaluated against a fixed 5-criterion rubric (Directive Adherence, Structural Clarity [Intro–Body–Way Forward], Telangana Context & Data/Articles, Analytical Depth, Word Limit).

### 3.5 Analytics, Mistake Notebook & BC-D Rank Estimator
- **Analytics**: Subject-wise accuracy, average seconds per question, streak tracker, and automatic **Mistake Notebook** categorizing errors (`Conceptual Gap`, `Fact/Date Slip`, `Silly/Reading Error`, `Time Pressure`).
- **Rank & Post Band Estimator** *(Clearly Labeled Estimate)*:
  - Displays projected Prelims qualification buffer and Mains 900-mark percentile band against historical user-configurable cutoff baselines.
  - Supports **General + BC-A to BC-E (incl. BC-D)**, SC, ST, EWS, and horizontal filters (Women, PwD, Local Zone), noting that final allotment depends on vacancy matrix, preferences, and official TGPSC rules.
  - Indicative post tiers:
    - *Top Tier*: Deputy Collector, DSP (Civil)
    - *Upper-Middle Tier*: Commercial Tax Officer, Regional Transport Officer, District Registrar
    - *Middle Tier*: Municipal Commissioner Gr-II, District Panchayat Officer, Asst. Treasury Officer, Deputy Superintendent (Jails)
    - *Lower Tier*: Welfare Officers (BC/Tribal/Social Welfare), District Employment Officer, Fire Officer, Assistant Audit Officer

---

## 4. Technical Stack (Zero-Config Local-First PWA → Cloud Scale)

### 4.1 Phase 1–2 Local-First Architecture
- **Frontend**: Next.js (App Router) + React + TypeScript + Tailwind CSS.
- **PWA / Offline**: Service Worker (`next-pwa` or Serwist) caching static app shell, syllabus JSON, and lesson assets for offline study.
- **Persistence Layer**: Abstract `StorageRepository` interface backed by:
  - `localStorage` for lightweight user settings (language `en`/`te`, active category `BC-D`, daily target, streak metadata).
  - `IndexedDB` (via `idb`) for quiz attempts, SM-2 flashcard schedules, mistake logs, and study planner events—supporting **JSON Export / Import backup** so learners never lose progress.
- **Content Pipeline**: Structured static JSON files under `data/` validated at build/CI time against `data/schema/syllabus.schema.json`.

### 4.2 Phase 3–5 Cloud Upgrade Path (Drop-In Adapters)
- **Auth & DB**: Swap `IndexedDBRepository` for `SupabaseRepository` (PostgreSQL + RLS + Supabase Auth).
- **Sunny RAG & Voice**: Optional Next.js `/api/sunny/doubt` and `/api/mains/evaluate` routes reading `.env` keys (`GEMINI_API_KEY` / `OPENAI_API_KEY` + pgvector over vetted chunks) and optional TTS API.

---

## 5. Source Discipline & Human Review Workflow

1. **Canonical Sources Only**: Every fact, date, article, and committee detail in `data/curriculum/` must include a `sourceRef` pointing to:
   - Official TGPSC Group-I / Group-II Syllabus & Notifications (`tgpsc.gov.in`)
   - NCERT Textbooks / Tamil Nadu or Telangana SCERT & Telugu Akademi publications
   - Official Government Orders (G.O.s), Acts (AP Reorganisation Act 2014), Committee Reports (SRC, Srikrishna, Girglani), and Telangana Socio-Economic Outlook
2. **Review Gate**: Content schema enforces `reviewStatus: "draft" | "human_verified"`. Only `"human_verified"` items appear in production builds (a preview flag allows viewing `"draft"` items during authoring).
3. **Copyright Safety**: Use official TGPSC past question papers (public exam material) for PYQs; author 100% original explanations, mnemonics, timelines, and practice MCQs.

---

## 6. Phased Build Roadmap

| Phase | Scope | Exit Criteria |
| :---: | :--- | :--- |
| **Phase 1 (MVP)** | Next.js PWA shell, Level Map (Levels 0–9), Level 0 Diagnostic, Level 1 (Telangana Movement Era 1–3) lessons with Sunny Web Speech voice + grounded "Doubt?", 70% quiz gating, SM-2 flashcards, EN/TE toggle, Score Dashboard | User can complete Level 0 diagnostic, finish Level 1 lessons, unlock via `>=70%` quiz, review flashcards offline, and export progress JSON |
| **Phase 2** | Full Prelims & Group-II crosswalk levels (Levels 2–7), Level-weighted tests, Checkpoint full mocks (L3/L6/L9), PYQ exam simulator, Mistake Notebook | All objective syllabus units covered with TGPSC-format questions |
| **Phase 3** | Level 8 (General English), Level 9 (Essay & Mains Answer Writing Lab with fixed rubric), complete Telugu translations | Full 900-mark Mains preparation workflow live |
| **Phase 4** | Adaptive Study Planner (exam-date countdown), BC-D / Category Rank & Post Band Estimator, weak-topic heatmap, optional Interview module flag | Personalized daily schedule & rank estimation dashboard |
| **Phase 5** | Ongoing Current Affairs & IR stream, monthly compilation quizzes, optional Supabase cloud sync & beta cohort feedback | End-to-end daily study companion |

---

## 7. Repository Directory Blueprint (`d:\Govt`)

```text
d:\Govt\
├── docs\
│   └── ARCHITECTURE.md                 # This master specification
├── data\
│   ├── schema\
│   │   └── syllabus.schema.json        # JSON Schema (2020-12) for syllabus, crosswalk & lessons
│   ├── syllabus\
│   │   ├── official-group1-syllabus.json
│   │   ├── official-group2-syllabus.json
│   │   └── group1-group2-crosswalk.json
│   └── curriculum\
│       ├── level-map.json              # Levels 0–9 + Ongoing CA + Mock checkpoints
│       └── samples\
│           ├── level-0-diagnostic.json
│           └── level-1-lesson-1.json
└── scripts\
    └── validate_syllabus.py            # Integrity, crosswalk, and schema validator
```
