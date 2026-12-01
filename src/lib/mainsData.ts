import type { MainsPromptDef } from "./evaluator";

export interface EssaySectionDef {
  sectionId: string;
  sectionTitle: string;
  officialThemes: string[];
  prompts: {
    id: string;
    title: string;
    dataPoints: string[];
    keyAngles: string[];
  }[];
}

export interface EnglishDrillItem {
  id: string;
  category: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const ESSAY_SECTIONS: EssaySectionDef[] = [
  {
    sectionId: "G1-P1-S1",
    sectionTitle: "Section-I: Contemporary Social Issues & Economic Growth/Justice",
    officialThemes: [
      "Contemporary Social Issues and Social Problems",
      "Issues of Economic Growth and Justice",
    ],
    prompts: [
      {
        id: "ESS-S1-1",
        title: "Inclusive Growth vs. Regional & Social Disparities in Developing Economies",
        dataPoints: [
          "Art. 38 & 39 (DPSP: Distributive Justice)",
          "Telangana GSDP services-led growth vs rural/dryland resilience",
          "Amartya Sen's Capability Approach (Human Development)",
        ],
        keyAngles: [
          "Why GDP growth alone fails without health, education, and employment equity",
          "Role of targeted welfare, SHGs, and MSMEs in bridging rural-urban gaps",
          "Constitutional mandate of social & economic justice",
        ],
      },
      {
        id: "ESS-S1-2",
        title: "Empowering Women and Marginalized Communities for India's Demographic Dividend",
        dataPoints: [
          "73rd/74th Constitutional Amendments (33%+ local body reservation)",
          "Telangana SHG movement & Women's Safety initiatives",
          "Female Labour Force Participation & skill training",
        ],
        keyAngles: [
          "Addressing social exclusion (gender, caste, tribe, disability)",
          "Nutrition, literacy, and safe mobility as economic multipliers",
        ],
      },
      {
        id: "ESS-S1-3",
        title: "Agrarian Distress, Climate Variability, and Sustainable Rural Livelihoods",
        dataPoints: [
          "Rainfed agriculture challenges in Deccan / Telangana",
          "Tank restoration (Mission Kakatiya) & micro-irrigation",
          "Crop diversification, FPOs, and non-farm rural jobs",
        ],
        keyAngles: [
          "Soil/water conservation, credit access, and market reforms",
          "Balancing food security with farmer income stability",
        ],
      },
    ],
  },
  {
    sectionId: "G1-P1-S2",
    sectionTitle: "Section-II: Dynamics of Indian Politics & Cultural Heritage",
    officialThemes: [
      "Dynamics of Indian Politics",
      "Historical and Cultural Heritage of India",
    ],
    prompts: [
      {
        id: "ESS-S2-1",
        title: "Cooperative and Competitive Federalism in India: Strengths and Friction Points",
        dataPoints: [
          "7th Schedule, GST Council, Finance Commission (Art. 280)",
          "Inter-State Water Disputes (Art. 262) & AP Reorganisation Act 2014",
          "Sarkaria & Punchhi Commission recommendations",
        ],
        keyAngles: [
          "Fiscal autonomy of states vs national coordination",
          "Role of Governor, Panchayati Raj (3-tier federalism), and judicial review",
        ],
      },
      {
        id: "ESS-S2-2",
        title: "Composite Culture and Syncretic Traditions: Lessons from Deccan and Telangana Heritage",
        dataPoints: [
          "Bhakti & Sufi movements; Kakatiya & Qutub Shahi architecture",
          "UNESCO Ramappa Temple, Medaram Sammakka-Sarakka Jatara",
          "Article 51A(f) duty to value composite cultural heritage",
        ],
        keyAngles: [
          "How folk arts, festivals, and pluralism strengthen national integration",
          "Heritage conservation and cultural tourism for local livelihoods",
        ],
      },
      {
        id: "ESS-S2-3",
        title: "Electoral Reforms, Institutional Integrity, and Deepening Indian Democracy",
        dataPoints: [
          "Article 324 (Election Commission), Anti-Defection Law (10th Schedule)",
          "Citizen Charters, RTI Act 2005, and social audits",
        ],
        keyAngles: [
          "Curbing money/muscle power and strengthening inner-party democracy",
          "Administrative neutrality and ethical governance",
        ],
      },
    ],
  },
  {
    sectionId: "G1-P1-S3",
    sectionTitle: "Section-III: Science & Technology and Education/HRD",
    officialThemes: [
      "Developments in Science and Technology",
      "Education and Human Resource Development",
    ],
    prompts: [
      {
        id: "ESS-S3-1",
        title: "Space, Biotechnology, and Digital Public Infrastructure as Engines of Equitable Development",
        dataPoints: [
          "INSAT, IRS, EDUSAT, Chandrayaan missions",
          "Hyderabad Pharma/Genome Valley & T-Hub innovation ecosystem",
          "Digital divide vs e-Governance service delivery",
        ],
        keyAngles: [
          "Translating frontier S&T into agriculture, healthcare, and disaster warning",
          "Ethical regulation of AI, genetic engineering, and data privacy",
        ],
      },
      {
        id: "ESS-S3-2",
        title: "Reimagining Education and Skill Development for the Knowledge Economy",
        dataPoints: [
          "Article 21A (Right to Education), NEP 2020 multidisciplinary focus",
          "Foundational literacy, vocational/AI upskilling, and rural-urban parity",
        ],
        keyAngles: [
          "Moving from rote degrees to problem-solving, research, and employability",
          "Public investment in schools, health, and nutrition as HRD pillars",
        ],
      },
      {
        id: "ESS-S3-3",
        title: "Energy Transition, Climate Resilience, and Green Urbanization",
        dataPoints: [
          "Solar/wind renewables, bio-fuels, EVs vs thermal transition",
          "Urban heat islands, solid waste management, and Hyderabad Metro/HMDA 2031",
        ],
        keyAngles: [
          "Environment vs Development balance using Sustainable Development Goals",
          "Disaster mitigation and resilient civic infrastructure",
        ],
      },
    ],
  },
];

export const MAINS_ANSWER_PROMPTS: MainsPromptDef[] = [
  {
    promptId: "M-P6-1",
    paperId: "G1-MAINS-P6",
    paperLabel: "Paper-VI: Telangana Movement",
    unitRef: "G1-P6-I-3 / II-1",
    title: "Trace the evolution of employment safeguards in Telangana from the 1919 Mulki Farman through the 1956 Gentlemen's Agreement to Article 371-D and G.O. 610 (1985).",
    directive: "Trace & Critically Analyze",
    targetWords: 200,
    expectedKeywords: [
      "1919",
      "15 years",
      "Gentlemen's Agreement",
      "Telangana Regional Committee",
      "Six-Point Formula",
      "371-D",
      "Presidential Order",
      "G.O. 610",
    ],
    telanganaMarkers: ["Mulki", "Zone V", "Zone VI", "Jayabharat Reddy", "Hyderabad"],
    modelOutline: {
      introduction:
        "Employment equity formed the continuous institutional core of the Telangana question, evolving from princely domicile rules under the Asaf Jahis to constitutionalized zonal protections under Article 371-D.",
      bodyPoints: [
        "Pre-1956 Origins: Salar Jung reforms triggered Mulki–Non-Mulki competition; VII Nizam's 1919 Farman defined Mulki via birth or 15 years' permanent residence; 1935 Mulki League & 1952 City College agitation highlighted local grievances.",
        "1956 Safeguards & Erosion: Gentlemen's Agreement (20 Feb 1956) assured Mulki rules, Telangana revenue surpluses, and the Telangana Regional Committee (TRC), but weak enforcement led to the 1969 Jai Telangana agitation.",
        "Constitutional Framework: Six-Point Formula (1973) replaced Mulki rules & TRC with the 32nd Amendment (Art. 371-D) and 1975 Presidential Order creating Zones V & VI for Telangana.",
        "G.O. 610 (1985): Following Jayabharat Reddy Committee findings on non-local postings, G.O. 610 ordered repatriation—yet poor implementation persisted until the Girglani Commission (2001) and statehood movement.",
      ],
      wayForward:
        "The historical failure of administrative safeguards demonstrated why political empowerment through separate Telangana statehood (2 June 2014) became the decisive consensus.",
    },
  },
  {
    promptId: "M-P3-1",
    paperId: "G1-MAINS-P3",
    paperLabel: "Paper-III: Polity & Governance",
    unitRef: "G1-P3-II-5 / III-2",
    title: "Examine the challenges in fiscal and functional devolution to Panchayati Raj and Urban Local Bodies after the 73rd and 74th Constitutional Amendments, with reference to Telangana.",
    directive: "Examine",
    targetWords: 200,
    expectedKeywords: [
      "73rd",
      "74th",
      "11th Schedule",
      "12th Schedule",
      "243",
      "State Finance Commission",
      "3Fs",
      "devolution",
    ],
    telanganaMarkers: ["Telangana", "Panchayat", "GHMC", "HMDA", "Collector"],
    modelOutline: {
      introduction:
        "The 73rd and 74th Constitutional Amendments (1992) accorded constitutional status to rural and urban local bodies under Parts IX and IXA to deepen participatory democracy.",
      bodyPoints: [
        "Gap in the 3Fs (Funds, Functions, Functionaries): While 29 subjects (11th Schedule) and 18 subjects (12th Schedule) are listed, effective administrative and tax autonomy remains constrained.",
        "Financial Dependence: Delays in State Finance Commission recommendations and heavy reliance on tied Union/State grants limit local flexibility.",
        "Telangana Context: Rapid urbanization around Hyderabad (GHMC/HMDA) vs rural Gram Panchayats requires balanced district planning and capacity building.",
      ],
      wayForward:
        "Timely State Finance Commission transfers, activity mapping of the 3Fs, and social audits are essential for genuine local self-governance.",
    },
  },
  {
    promptId: "M-P4-1",
    paperId: "G1-MAINS-P4",
    paperLabel: "Paper-IV: Economy & Environment",
    unitRef: "G1-P4-II-4",
    title: "Analyze the structural challenges of dryland agriculture in Telangana and assess the role of tank restoration, irrigation, and producer collectives in building farm resilience.",
    directive: "Analyze & Assess",
    targetWords: 200,
    expectedKeywords: [
      "dryland",
      "groundwater",
      "irrigation",
      "cropping pattern",
      "credit",
      "cooperative",
      "GSDP",
    ],
    telanganaMarkers: ["Mission Kakatiya", "Telangana", "Godavari", "Krishna", "tanks"],
    modelOutline: {
      introduction:
        "Agriculture in Telangana employs a large workforce despite its smaller share in GSDP relative to services, with a significant proportion dependent on monsoon-fed dryland cultivation.",
      bodyPoints: [
        "Structural Constraints: Erratic rainfall, groundwater over-extraction, fragmented small/marginal holdings, and price volatility.",
        "Tank & Surface Irrigation Revival: Desilting minor chain tanks (Mission Kakatiya) alongside major Godavari/Krishna projects improves soil moisture and water tables.",
        "Institutional Support: Timely institutional credit, Farmer Producer Organizations (FPOs), crop diversification, and cold-chain marketing.",
      ],
      wayForward:
        "Integrating micro-irrigation, climate-resilient seeds, and value-added agro-processing can raise farm incomes sustainably.",
    },
  },
  {
    promptId: "M-P2-1",
    paperId: "G1-MAINS-P2",
    paperLabel: "Paper-II: History, Culture & Geography",
    unitRef: "G1-P2-II-2 / II-4",
    title: "Discuss the contribution of the Kakatiya dynasty and Qutub Shahis to Telangana's architecture, irrigation, literature, and composite culture.",
    directive: "Discuss",
    targetWords: 200,
    expectedKeywords: [
      "Kakatiya",
      "Ramappa",
      "Thousand Pillar",
      "tanks",
      "Qutub Shahi",
      "Golconda",
      "Charminar",
      "composite culture",
    ],
    telanganaMarkers: ["Telangana", "Warangal", "Hyderabad", "Telugu", "Perini"],
    modelOutline: {
      introduction:
        "Medieval Telangana witnessed foundational cultural and infrastructural syntheses under the Kakatiyas of Warangal and the Qutub Shahis of Golconda.",
      bodyPoints: [
        "Kakatiya Era: Chain-tank irrigation systems, sandbox foundations & floating bricks at Ramappa Temple (UNESCO), Thousand Pillar Temple, Warangal Fort gateways, and Perini Sivatandavam.",
        "Qutub Shahi Era: Golconda Fort, Charminar, Makkah Masjid, patronage of Telugu poets under Ibrahim Quli Qutb Shah ('Malkibharama'), and synthesis of Persian, Dakhni, and Telugu traditions.",
      ],
      wayForward:
        "Conserving heritage circuits across Warangal and Hyderabad preserves Telangana's plural identity while boosting cultural tourism.",
    },
  },
  {
    promptId: "M-P5-1",
    paperId: "G1-MAINS-P5",
    paperLabel: "Paper-V: Science & Technology",
    unitRef: "G1-P5-I-3 / II-3",
    title: "Evaluate how Indian space applications (INSAT/IRS) and safe drinking water technologies (including defluoridation) address rural development and public health challenges.",
    directive: "Evaluate",
    targetWords: 200,
    expectedKeywords: [
      "INSAT",
      "IRS",
      "disaster",
      "agriculture",
      "defluoridation",
      "fluorosis",
      "remote sensing",
    ],
    telanganaMarkers: ["Nalgonda", "Telangana", "Mission Bhagiratha", "groundwater"],
    modelOutline: {
      introduction:
        "India's space programme and public-health engineering demonstrate how applied science directly solves grassroots agrarian, disaster, and drinking-water challenges.",
      bodyPoints: [
        "Space Applications: IRS remote sensing aids crop acreage estimation, groundwater prospecting, and watershed mapping; INSAT supports tele-education (EDUSAT) and cyclone/flood early warnings.",
        "Safe Drinking Water & Fluorosis Mitigation: Excess fluoride in groundwater historically caused dental/skeletal fluorosis in districts like Nalgonda; Nalgonda defluoridation technique and piped surface water grids curb exposure.",
      ],
      wayForward:
        "Combining GIS water-quality monitoring with community water governance ensures long-term health security.",
    },
  },
];

export const GENERAL_ENGLISH_DRILLS: EnglishDrillItem[] = [
  {
    id: "ENG-D1",
    category: "Spotting Errors",
    prompt: "Find the grammatically correct sentence:",
    options: [
      "Each of the candidates have submitted their application.",
      "Each of the candidates has submitted his or her application.",
      "Each of the candidate have submitted their application.",
      "Each of the candidates are submitting their application.",
    ],
    correctIndex: 1,
    explanation: "'Each' is singular and takes a singular verb ('has') and singular pronoun.",
  },
  {
    id: "ENG-D2",
    category: "Prepositions & Tenses",
    prompt: "Complete the sentence: 'The Commissioner congratulated the team ___ their timely flood rescue.'",
    options: ["for", "on", "with", "at"],
    correctIndex: 1,
    explanation: "'Congratulate' takes the preposition 'on' before the achievement.",
  },
  {
    id: "ENG-D3",
    category: "Active & Passive Voice",
    prompt: "Convert to Passive Voice: 'Who drafted the resolution?'",
    options: [
      "By whom was the resolution drafted?",
      "Who was drafted the resolution?",
      "By who is the resolution drafted?",
      "The resolution was drafted by who?",
    ],
    correctIndex: 0,
    explanation: "Interrogative 'Who' in simple past becomes 'By whom was ... drafted?'",
  },
  {
    id: "ENG-D4",
    category: "Direct & Reported Speech",
    prompt: "Convert to Indirect Speech: The Chairperson said, 'Honesty is the best policy.'",
    options: [
      "The Chairperson said that honesty was the best policy.",
      "The Chairperson said that honesty is the best policy.",
      "The Chairperson told that honesty is the best policy.",
      "The Chairperson asked if honesty is the best policy.",
    ],
    correctIndex: 1,
    explanation: "Universal truths retain simple present tense ('is') in reported speech.",
  },
  {
    id: "ENG-D5",
    category: "Vocabulary & Usage",
    prompt: "Choose the closest synonym for 'PRUDENT' in an administrative context:",
    options: ["Reckless", "Wise and cautious", "Corrupt", "Delayed"],
    correctIndex: 1,
    explanation: "'Prudent' means acting with care, foresight, and sound judgment.",
  },
];
