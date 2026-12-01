export interface InterviewQuestionDef {
  id: string;
  category: "DAF & Background" | "Telangana Issues" | "Administrative Scenario" | "Constitution & Ethics";
  question: string;
  boardHint: string;
  keyChecklist: string[];
}

export const INTERVIEW_QUESTION_BANK: InterviewQuestionDef[] = [
  {
    id: "INT-1",
    category: "DAF & Background",
    question: "Tell the Board about your home district in Telangana—one major development strength and one structural challenge you would prioritize as a Group-I officer.",
    boardHint: "Balance pride in local heritage/economy with data-backed administrative diagnosis and practical solutions.",
    keyChecklist: [
      "Named specific geographic/economic strength of home district",
      "Identified 1 measurable challenge (irrigation, skilling, health, or urban services)",
      "Proposed realistic administrative intervention within rules",
    ],
  },
  {
    id: "INT-2",
    category: "DAF & Background",
    question: "How will your academic degree and prior experience help you perform better as a Deputy Collector or DSP?",
    boardHint: "Avoid generic praise; map 2 transferable skills (analytical rigor, team leadership, stakeholder empathy) directly to field governance.",
    keyChecklist: [
      "Connected academic/work background to field administration",
      "Showed awareness of Group-I officer responsibilities",
    ],
  },
  {
    id: "INT-3",
    category: "Telangana Issues",
    question: "Hyderabad drives a massive share of Telangana's GSDP, yet regional disparities persist in rural districts. How can Telangana foster Tier-2 growth centres?",
    boardHint: "Reference ITIR/MSME hubs, Warangal/Karimnagar/Nizamabad connectivity, agro-processing, and skilling.",
    keyChecklist: [
      "Acknowledged Hyderabad primacy factually",
      "Suggested Tier-2 industrial/IT/agro clusters and infrastructure",
      "Linked to inclusive employment & balanced regional growth",
    ],
  },
  {
    id: "INT-4",
    category: "Telangana Issues",
    question: "What lessons does the long history of Telangana water & employment movements offer to an administrator implementing welfare and recruitment policies today?",
    boardHint: "Emphasize transparency, rule-bound implementation, local stakeholder trust, and grievance redressal.",
    keyChecklist: [
      "Maintained neutral, constitutional tone",
      "Highlighted transparent implementation & local equity",
    ],
  },
  {
    id: "INT-5",
    category: "Administrative Scenario",
    question: "As Municipal Commissioner, an unauthorized commercial building belongs to an influential local leader, and demolition affects 40 small shopkeepers' livelihoods. How do you proceed?",
    boardHint: "Follow statutory due process (notice, hearing, safety audit), uphold rule of law without bias, and explore lawful rehabilitation for small vendors.",
    keyChecklist: [
      "Upheld statutory due process & rule of law",
      "Resisted political pressure calmly",
      "Showed compassion via lawful vendor relocation/notice window",
    ],
  },
  {
    id: "INT-6",
    category: "Constitution & Ethics",
    question: "Civil service neutrality vs. responsiveness to an elected government—where do you draw the line when an oral instruction conflicts with written financial rules?",
    boardHint: "Cite Civil Service Conduct Rules: politely advise on legal/audit implications in writing, request written orders if needed, and never violate statute.",
    keyChecklist: [
      "Distinguished lawful policy direction from illegal/irregular orders",
      "Emphasized written record, audit accountability & constitutional oath",
    ],
  },
];
