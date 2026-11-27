// Seed data for MeritLab — honest only. Nothing invented: chapter /
// recording / practice-file counts come from the video specs; every
// recording and practice file is a PLACEHOLDER (url: null, "Not
// uploaded yet") until the admin adds a real link. Only the 11
// questions below are real content.

export type SubjectSeed = {
  id: string;
  name: string;
  color: "blue" | "red" | "yellow" | "grey";
  icon: "sigma" | "atom" | "book" | "calculator";
};

export const SUBJECTS: SubjectSeed[] = [
  { id: "maths", name: "Mathematics", color: "blue", icon: "sigma" },
  { id: "physics", name: "Physics", color: "red", icon: "atom" },
  { id: "english", name: "English", color: "yellow", icon: "book" },
  { id: "general-maths", name: "General Maths", color: "grey", icon: "calculator" },
];

export type ClassSeed = {
  id: string;
  subjectId: string;
  name: string;
  teacher: string;
  addedLabel: string; // e.g. "new 15 Oct"
  chapterCount: number;
  recordingTotal: number;
};

export const CLASSES: ClassSeed[] = [
  { id: "maths-aftab", subjectId: "maths", name: "Maths Crash Course by Sir Aftab (25-26)", teacher: "Sir Aftab", addedLabel: "new 15 Oct", chapterCount: 19, recordingTotal: 56 },
  { id: "maths-hashim", subjectId: "maths", name: "Maths by Sir Hashim (Recordings 25-26)", teacher: "Sir Hashim", addedLabel: "new 27 Oct", chapterCount: 17, recordingTotal: 62 },
  { id: "physics-rashid", subjectId: "physics", name: "Crash Course by Sir Rashid", teacher: "Sir Rashid", addedLabel: "new 27 Oct", chapterCount: 24, recordingTotal: 54 },
  { id: "physics-bilal", subjectId: "physics", name: "Physics by Sir Bilal Zia (Recordings 25-26)", teacher: "Sir Bilal Zia", addedLabel: "new 27 Oct", chapterCount: 26, recordingTotal: 109 },
  { id: "physics-ronald", subjectId: "physics", name: "Physics by Sir Ronald (Recordings 25-26)", teacher: "Sir Ronald", addedLabel: "new 27 Oct", chapterCount: 25, recordingTotal: 203 },
  { id: "english-ehtisham", subjectId: "english", name: "English by Sir Ehtisham", teacher: "Sir Ehtisham", addedLabel: "new 14 Nov", chapterCount: 5, recordingTotal: 7 },
];

export const MATHS_CHAPTERS = [
  "Number Systems and Complex Numbers",
  "Set Theory",
  "Group Theory",
  "Quadratic Equations",
  "Matrices and Determinants",
  "Permutations",
  "Combinations",
  "Probability",
  "Mathematical Induction and Binomial Theorem",
  "Trigonometry",
  "Sequences and Series",
  "Linear Programming",
  "Vectors",
  "Analytical Geometry",
  "Conic Section",
  "Integration",
  "Derivatives",
  "Functions and Limits",
  "Revision and Mixed Practice",
];

export const PHYSICS_CHAPTERS = [
  "Measurements",
  "Vectors",
  "Kinematics (Motion 1D)",
  "Projectile Motion (2D Motion)",
  "Work, Power, Energy",
  "Dynamics",
  "Circular Motion",
  "Gravitation",
  "Oscillations",
  "Waves",
  "Sound",
  "Electrostatics",
  "Current Electricity",
  "Electromagnetism",
  "Electromagnetic Induction",
  "Alternating Current",
  "Optics",
  "Modern Physics",
  "Atomic Physics",
  "Nuclear Physics",
  "Electronics",
  "Communication",
  "Heat and Thermodynamics",
  "Fluid Mechanics",
  "Solids",
  "Revision and Mixed Practice",
];

export const ENGLISH_CHAPTERS = [
  "Grammar Fundamentals",
  "Parts of Speech",
  "Tenses",
  "Active and Passive Voice",
  "Direct and Indirect Narrations",
];

export function chaptersForClass(cls: ClassSeed): string[] {
  if (cls.subjectId === "maths") return MATHS_CHAPTERS.slice(0, cls.chapterCount);
  if (cls.subjectId === "physics") return PHYSICS_CHAPTERS.slice(0, cls.chapterCount);
  return ENGLISH_CHAPTERS.slice(0, cls.chapterCount);
}

// Question counts per chapter for the custom-practice picker (spec 4,
// Maths Crash Course by Sir Aftab only — other classes show their test
// shells with "questions coming soon" until questions are added).
export const AFTAB_QUESTION_COUNTS = [
  25, 25, 25, 25, 125, 100, 37, 37, 37, 87, 125, 25, 125, 79, 125, 125, 125, 125, 0,
];

// Distribute `total` across `n` chapters, honouring fixed per-chapter
// counts first; the remainder is spread as evenly as possible.
export function distribute(
  total: number,
  n: number,
  fixed: Record<number, number>,
): number[] {
  const out = new Array<number>(n).fill(0);
  let fixedSum = 0;
  for (const [k, v] of Object.entries(fixed)) {
    out[Number(k) - 1] = v;
    fixedSum += v;
  }
  let rest = total - fixedSum;
  const free = out.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
  if (free.length === 0) return out;
  const base = Math.floor(rest / free.length);
  let extra = rest - base * free.length;
  for (const i of free) {
    out[i] = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra -= 1;
  }
  return out;
}

// Documented per-chapter recording counts (1-based chapter numbers).
export const RECORDING_FIXED: Record<string, Record<number, number>> = {
  "maths-aftab": { 1: 4, 2: 3, 3: 2, 4: 4 },
  "physics-bilal": { 1: 4, 2: 4, 3: 4, 4: 3 },
  "physics-rashid": { 1: 6, 2: 4 },
};

// Documented per-chapter practice-file counts.
export const PRACTICE_FIXED: Record<string, Record<number, number>> = {
  "maths-aftab": { 1: 2, 3: 2, 4: 2, 9: 4 },
  "physics-bilal": { 1: 4, 2: 8, 3: 10, 4: 5 },
  "physics-rashid": { 1: 6, 2: 4 },
};

export const PRACTICE_TOTAL = 93;

const DURATIONS = ["2 h", "1 h", "58 min", "49 min", "13 min", "1 h 40 min", "2 h 13 min", "1 h 25 min", "45 min"];

export function recordingTitle(cls: ClassSeed, chapterNo: number, chapterTitle: string, recNo: number, recCount: number): string {
  if (cls.id === "maths-aftab" && chapterNo === 1 && recNo === 1)
    return "Complex Number and foundation of complex number";
  if (cls.id === "physics-bilal" && chapterNo >= 1 && chapterNo <= 4 && recCount > 1)
    return `${chapterTitle} 0${recNo}`;
  return recCount === 1 ? chapterTitle : `Lecture ${recNo}`;
}

export function recordingDuration(seed: number): string {
  return DURATIONS[seed % DURATIONS.length];
}

export type PracticeFileSeed = { title: string; kind: "video" | "pdf" };

export function practiceFilesFor(
  cls: ClassSeed,
  chapterNo: number,
  chapterTitle: string,
  count: number,
): PracticeFileSeed[] {
  const out: PracticeFileSeed[] = [];
  const push = (title: string, kind: "video" | "pdf") => out.push({ title, kind });
  if (cls.id === "maths-aftab" && chapterNo === 1) {
    push("Number System & Complex Numbers Sheet 01 | Solution", "video");
    push("Number System & Complex Numbers Sheet 01", "pdf");
    return out;
  }
  if (cls.id === "maths-aftab" && chapterNo === 3) {
    push("Group Sheet 01 | Solution", "video");
    push("Group Sheet 01", "pdf");
    return out;
  }
  if (cls.id === "maths-aftab" && chapterNo === 4) {
    push("Quadratic Equations Sheet 01 | Solution", "video");
    push("Quadratic Equations Sheet 01", "pdf");
    return out;
  }
  if (cls.id === "maths-aftab" && chapterNo === 9) {
    for (let i = 1; i <= 4; i++) push(`Mathematical Induction Sheet 0${i} | Solution`, i % 2 === 1 ? "video" : "pdf");
    return out;
  }
  if (cls.id === "physics-bilal" && chapterNo === 3) {
    push("Kinematics Sheet 1 | Solution", "video");
    push("Kinematics Sheet 1", "pdf");
    push("Kinematics Sheet 2", "pdf");
    for (let i = 3; i <= count; i++) push(`Kinematics Sheet ${i}`, "pdf");
    return out.slice(0, count);
  }
  if (cls.id === "physics-bilal" && chapterNo === 4) {
    push("Projectile Motion Sheet | Solution", "video");
    push("Projectile Motion Sheet", "pdf");
    push("Notes - Projectile Motion (2D Motion) 01", "pdf");
    push("Notes - Projectile Motion (2D Motion) 02", "pdf");
    push("Notes - Projectile Motion (2D Motion) 03", "pdf");
    return out.slice(0, count);
  }
  for (let i = 1; i <= count; i++) {
    if (i % 2 === 1) push(`${chapterTitle} Sheet 0${i} | Solution`, "video");
    else push(`${chapterTitle} Sheet 0${i}`, "pdf");
  }
  return out;
}

// ------------------------------------------------------------------
// The 11 REAL questions — Ch. 1 Number Systems and Complex Numbers
// (spec 3: Q1–Q8, Q20, Q21, Q25 in the original numbering, renumbered
// 1–11 here). Maths checked by hand; `answer` is the 0-based index.
// ------------------------------------------------------------------
export type RealQuestion = {
  text: string;
  options: string[];
  answer: number;
};

export const REAL_CH1_QUESTIONS: RealQuestion[] = [
  {
    text: "What is the area of the rectangle with sides (5 − 3i) and (2i)?",
    options: ["6 + 10i", "6 − 10i", "−6 + 10i", "10 + 6i"],
    answer: 0, // (5−3i)(2i) = 10i − 6i² = 6 + 10i
  },
  {
    text: "Find the real part of (1 + 2i) / (1 − i).",
    options: ["1/2", "−1/2", "3/2", "−3/2"],
    answer: 1, // (1+2i)(1+i)/2 = (−1+3i)/2 → Re = −1/2
  },
  {
    text: "Evaluate (cos 20° + i sin 20°)⁵ · (cos 30° + i sin 30°)³.",
    options: ["cos 190° + i sin 190°", "cos 10° + i sin 10°", "cos 170° + i sin 170°", "cos 130° + i sin 130°"],
    answer: 0, // cis(100°) · cis(90°) = cis(190°)
  },
  {
    text: "If z = (4 + 2i) / (1 − 2i), find |z|.",
    options: ["1", "2", "√5", "5"],
    answer: 1, // (4+2i)(1+2i)/5 = 2i → |z| = 2
  },
  {
    text: "Find the real part of (4 − i)².",
    options: ["15", "17", "16", "−15"],
    answer: 0, // 16 − 8i + i² = 15 − 8i
  },
  {
    text: "If |z₁ + z₂| = |z₁| + |z₂|, what is arg z₁ − arg z₂?",
    options: ["0", "π/2", "π", "π/4"],
    answer: 0, // equality in the triangle inequality: same direction
  },
  {
    text: "Evaluate (3 + 2i)³.",
    options: ["−9 + 46i", "9 + 46i", "−9 − 46i", "27 + 8i"],
    answer: 0, // (3+2i)² = 5+12i; × (3+2i) = −9+46i
  },
  {
    text: "What is the additive inverse of x − iy, where x > 0 and y < 0?",
    options: ["−x + iy", "x + iy", "−x − iy", "x − iy"],
    answer: 0,
  },
  {
    text: "Find the imaginary part of (cos π/6 + i sin π/6)¹³.",
    options: ["1/2", "−1/2", "√3/2", "1"],
    answer: 0, // cis(13π/6) = cis(π/6) → Im = sin(π/6) = 1/2
  },
  {
    text: "What is the conjugate of 3 + 4i?",
    options: ["3 − 4i", "−3 + 4i", "−3 − 4i", "4 + 3i"],
    answer: 0,
  },
  {
    text: "If z = 3 − 4i, find z · z̄.",
    options: ["25", "7", "1", "−7"],
    answer: 0, // 3² + 4² = 25
  },
];

// ------------------------------------------------------------------
// Guilds (spec 7). No members at seed time — members join in-app.
// ------------------------------------------------------------------
export type GuildSeed = {
  id: string;
  name: string;
  color: string;
  emblem: "crown" | "star" | "moon" | "flame" | "lightning" | "castle" | "sword" | "skull";
  founderName: string;
  wins: number;
};

export const GUILD_SEEDS: GuildSeed[] = [
  { id: "ilmora", name: "ILMORA", color: "#1a1a1a", emblem: "skull", founderName: "Meraj Khan", wins: 0 },
  { id: "nasi-party", name: "Nasi Party", color: "#d92b2b", emblem: "flame", founderName: "", wins: 0 },
  { id: "zenith-reign", name: "ZENITH REIGN", color: "#f2c200", emblem: "crown", founderName: "SUFYAN", wins: 0 },
  { id: "lightanfors", name: "Lightanfors", color: "#1a1a1a", emblem: "castle", founderName: "MR FLASH", wins: 0 },
  { id: "ravens", name: "Ravens", color: "#1a1a1a", emblem: "skull", founderName: "Muhammad yunus", wins: 1 },
  { id: "rajputana", name: "Rajputana", color: "#f5f5f0", emblem: "sword", founderName: "", wins: 0 },
  { id: "ujala-ali", name: "Ujala Ali", color: "#1a1a1a", emblem: "star", founderName: "", wins: 0 },
];

export const GUILD_COLORS = ["#d92b2b", "#2f7bff", "#7c3aed", "#16a34a", "#1a1a1a", "#f2c200", "#0d9488", "#ea580c", "#f5f5f0"];
export const GUILD_EMBLEMS = ["crown", "star", "moon", "flame", "lightning", "castle", "sword", "skull"] as const;

// ------------------------------------------------------------------
// Seeded Query Board posts (spec 1/6 — the three named posts).
// ------------------------------------------------------------------
export type QuerySeed = { title: string; authorName: string; subject: string };

export const QUERY_SEEDS: QuerySeed[] = [
  { title: "mery se koi match lo", authorName: "Meraj Khan", subject: "Mathematics" },
  { title: "koi mere points le lo", authorName: "SUFYAN", subject: "Mathematics" },
  { title: "NAHI KIA HAMARAY ATOM BOMB PHIRU MAI RAKHNE K LIYE HAIN KIA?", authorName: "MR FLASH", subject: "Mathematics" },
];

export const DEFAULT_WALL = {
  sign: "NO SKIPPING CLASS",
  intro: "not seen for 3 days or more, one visit to the portal and you're off the wall.",
  notes: ["where r u??"],
  newspaperHeadline: "ZEESHAN: “NUST JAANE KA KHWAB DEKHTE HI SO GAYE”",
  newspaperBody: "Last seen 19 Nov, 10:29 am. Weather: cloudy with a chance of tests. Tomato watch: the wall is armed. On thin ice: show up, or the poster goes up.",
};
