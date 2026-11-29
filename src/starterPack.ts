// Starter Pack 1 — 36 real exam-style MCQs (12 Maths, 12 Physics,
// 12 English), transcribed 28 Nov 2026 from MegaLecture's free NUST NET
// quiz (quiz.megalecture.com) with its published answers + explanations.
// These are MegaLecture's OWN exam-style questions — NOT official NUST /
// GIKI / FAST past papers (NUST and FAST publish none; GIKI publishes one
// sample paper only — see past-papers-research.md). No answer invented.
//
// Placement: one mixed test per subject, in the subject's revision /
// general chapter, so all three become playable at once. CORRECTED scope:
// only these three targets exist — Maths Hashim has 17 chapters (no
// ch19) and Physics Rashid (24 ch) / Ronald (25 ch) have no Revision
// chapter, so the pack attaches to Aftab ch19, Bilal ch26 and English
// ch1 only. Attaching follows the attachCh1Questions() pattern exactly:
// single-field queries, idempotent, skips a test that already has
// questions, updates questionCount + minutes on the test doc.

import type { RealQuestion } from "./data";

export type StarterPackTarget = {
  chapterId: string;
  label: string;
  subject: string;
  questions: RealQuestion[];
};

export const STARTER_PACK_TARGETS: StarterPackTarget[] = [
  {
    chapterId: "maths-aftab-ch19",
    label: "Maths (Aftab) Ch.19 Revision",
    subject: "Mathematics",
    questions: [
      { text: "f(x) = 2 + sqrt(x - 1) for x >= 1. The domain of f inverse is", options: ["x >= 2", "x >= 1", "x >= 0", "all real x"], answer: 0 }, // Functions and Limits
      { text: "The value of the determinant with rows [a b c], [a + 2x, b + 2y, c + 2z] and [x y z] is", options: ["2", "abcxyz", "0", "2(ax + by + cz)"], answer: 2 }, // Matrices and Determinants
      { text: "Alpha and beta are the roots of 2x^2 + 5x - 3 = 0. The equation whose roots are 1/alpha and 1/beta is", options: ["3x^2 + 5x - 2 = 0", "3x^2 - 5x - 2 = 0", "2x^2 - 5x + 3 = 0", "3x^2 - 5x + 2 = 0"], answer: 1 }, // Quadratic Equations
      { text: "The sum of the coefficients in the expansion of (3x - 2)^5 is", options: ["-1", "243", "3125", "1"], answer: 3 }, // Binomial Theorem
      { text: "Machine X makes 60% of the bolts in a factory and 5% of its bolts are faulty. Machine Y makes the other 40% and 10% of its bolts are faulty. A bolt picked at random is faulty. The probability that it came from machine Y is", options: ["3/7", "2/3", "4/7", "2/5"], answer: 2 }, // Probability
      { text: "The angles of a triangle are in the ratio 1 : 2 : 3. Its sides, from shortest to longest, are in the ratio", options: ["1 : sqrt(2) : sqrt(3)", "1 : 2 : 3", "1 : sqrt(3) : 3", "1 : sqrt(3) : 2"], answer: 3 }, // Trigonometry
      { text: "lim (x->0) (tan 3x)/(sin 2x) equals", options: ["2/3", "1", "3/2", "6"], answer: 2 }, // Functions and Limits
      { text: "If y = x^x (x > 0), then dy/dx equals", options: ["x * x^(x-1)", "x^x ln x", "x^x (1 + ln x)", "x^x (1 - ln x)"], answer: 2 }, // Differentiation
      { text: "Integral of dx/(2x + 1) equals", options: ["(1/2) ln|2x + 1| + c", "ln|2x + 1| + c", "2 ln|2x + 1| + c", "-2/(2x + 1)^2 + c"], answer: 0 }, // Integration
      { text: "The distance between the points (-1, 2) and (5, -6) is", options: ["10", "14", "4 sqrt(2)", "100"], answer: 0 }, // Analytical Geometry
      { text: "The triangle with vertices A(1, 2, 3), B(3, 1, 5) and C(2, 6, 4) is", options: ["right-angled at B", "right-angled at C", "right-angled at A", "not right-angled"], answer: 2 }, // Vectors
      { text: "A set A has 128 subsets. The number of elements in A is", options: ["64", "7", "8", "6"], answer: 1 }, // Set Theory
    ],
  },
  {
    chapterId: "physics-bilal-ch26",
    label: "Physics (Bilal) Ch.26 Revision",
    subject: "Physics",
    questions: [
      { text: "The mass and speed of a body are measured with uncertainties of 2% and 3%. The percentage uncertainty in its kinetic energy (1/2)mv^2 is", options: ["5%", "6%", "8%", "11%"], answer: 2 }, // Measurements
      { text: "A body moving with uniform acceleration has a velocity of 10 m/s at t = 0 and 30 m/s at t = 4.0 s. The distance it covers in these 4.0 s is", options: ["40 m", "80 m", "120 m", "160 m"], answer: 1 }, // Kinematics
      { text: "The fact that light can be polarised shows that light", options: ["travels in straight lines", "is a longitudinal wave", "is made up of particles", "is a transverse wave"], answer: 3 }, // Optics
      { text: "An ideal gas occupies 2.0 L at 27 C. It is heated at constant pressure to 177 C. Its volume becomes", options: ["1.3 L", "3.0 L", "2.0 L", "13 L"], answer: 1 }, // Heat and Thermodynamics
      { text: "Three identical cells, each of EMF 2.0 V and internal resistance 0.50 ohm, are connected in series to a 4.5 ohm resistor. The current in the resistor is", options: ["1.3 A", "1.0 A", "0.33 A", "1.2 A"], answer: 1 }, // Current Electricity
      { text: "A charged particle moves parallel to a uniform magnetic field. The magnetic force on it is", options: ["qvB, at right angles to the field", "qvB, along the field", "zero", "qvB/2"], answer: 2 }, // Electromagnetism
      { text: "In a p-type semiconductor, the majority charge carriers and the overall charge of the material are", options: ["holes; positively charged", "holes; electrically neutral", "electrons; electrically neutral", "electrons; negatively charged"], answer: 1 }, // Electronics
      { text: "Energy is released both when a heavy nucleus splits (fission) and when light nuclei join (fusion), because in each case", options: ["the total number of nucleons decreases", "the products have a greater binding energy per nucleon", "the products have a smaller binding energy per nucleon", "neutrons are turned completely into energy"], answer: 1 }, // Modern / Nuclear Physics
      { text: "A force F = (i + 3j) N acts at the point r = (2i + j) m. The torque (r x F) about the origin is", options: ["5k N m", "7k N m", "-5k N m", "6k N m"], answer: 0 }, // Dynamics
      { text: "A 2.0 kg mass is raised through a height of 3.0 m. Its gain in gravitational potential energy is", options: ["6.0 J", "29.4 J", "58.8 J", "5.88 J"], answer: 2 }, // Work, Power, Energy
      { text: "Light of wavelength 500 nm falls normally on a diffraction grating. For a first-order maximum to be formed at all, the number of lines per centimetre must be less than", options: ["2.0 x 10^6", "2.0 x 10^4", "1.0 x 10^4", "5.0 x 10^-5"], answer: 1 }, // Optics
      { text: "A diatomic ideal gas (Cv = 5R/2) is heated at constant pressure. What fraction of the heat supplied goes into raising its internal energy?", options: ["2/7", "2/5", "1", "5/7"], answer: 3 }, // Heat and Thermodynamics
    ],
  },
  {
    chapterId: "english-ehtisham-ch1",
    label: "English Ch.1 Grammar Fundamentals",
    subject: "English",
    questions: [
      { text: "Choose the word most nearly opposite in meaning to CONCEAL.", options: ["reveal", "hide", "cancel", "contain"], answer: 0 }, // Vocabulary
      { text: "Choose the word that best completes the sentence. A single ______ remark from the coach undid weeks of effort to build the young player's confidence.", options: ["encouraging", "disparaging", "technical", "flattering"], answer: 1 }, // Sentence Completion
      { text: "Choose the best version of this sentence: The villagers could not hardly hear the announcement over the noise of the generator.", options: ["The villagers could not hardly hear the announcement over the noise of the generator.", "The villagers hardly could not hear the announcement over the noise of the generator.", "The villagers could not hardly hear nothing of the announcement over the noise of the generator.", "The villagers could hardly hear the announcement over the noise of the generator."], answer: 3 }, // Grammar and Usage
      { text: "The report qualifies its praise of the scheme by noting that costs were double the estimate. As used in the text, 'qualifies' most nearly means", options: ["limits", "strengthens", "makes eligible", "certifies"], answer: 0 }, // Vocabulary
      { text: "Choose the word that best completes the sentence. The scientist's tone was ______: she presented her findings as likely but stressed that further trials were needed before any firm conclusion could be drawn.", options: ["circumspect", "triumphant", "dismissive", "apologetic"], answer: 0 }, // Sentence Completion
      { text: "Which underlined part of the sentence contains an error? The new metro line will not only reduce traffic on the main roads but also improving air quality in the city.", options: ["will", "reduce", "also", "improving"], answer: 3 }, // Grammar and Usage
      { text: "Without regular repairs, the old school building will deteriorate quickly. Which word is most nearly opposite in meaning to 'deteriorate'?", options: ["worsen", "crumble", "determine", "improve"], answer: 3 }, // Vocabulary
      { text: "Choose the word that best completes the sentence. The suspect's claim that he had been at home all evening was ______ by camera footage showing him at the railway station at nine o'clock.", options: ["contradicted", "supported", "inspired", "repeated"], answer: 0 }, // Sentence Completion
      { text: "Which underlined part of the sentence contains an error? Sadly, the news about the floods in the northern districts were worse than anyone had expected.", options: ["Sadly", "were", "had", "expected"], answer: 1 }, // Grammar and Usage
      { text: "Choose the word most nearly opposite in meaning to ACQUIT.", options: ["release", "convict", "acquire", "quit"], answer: 1 }, // Vocabulary
      { text: "Choose the word that best completes the sentence. The engineer was known for her ______: she checked every weld twice and recorded each measurement to the nearest tenth of a millimetre.", options: ["haste", "modesty", "inventiveness", "meticulousness"], answer: 3 }, // Sentence Completion
      { text: "Which underlined part of the sentence contains an error? If the builders had tested the steel properly, the roof would not collapse during the storm last winter.", options: ["had tested", "would not collapse", "during", "last"], answer: 1 }, // Grammar and Usage
    ],
  },
];
