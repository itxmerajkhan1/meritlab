// Athens Academy ECAT Practice Paper 1 — 60 real MCQs, Maths + Physics only.
// Source: Athens Academy Islamabad, https://athensacademyisl.com/entry-tests/ecat/practice-paper/paper
// (paper) and .../key (answer key). Transcribed from the published paper;
// answers taken from the published key and cross-checked by re-solving
// (spot-check: Q1, Q3, Q5, Q7, Q10, Q14, Q17, Q21, Q22, Q25, Q27, Q28, Q31,
// Q33, Q35, Q37, Q38, Q39, Q40, Q41, Q42, Q46, Q48, Q50, Q51, Q52, Q56 —
// all match the key). 100-min paper, +4 per correct, no negative marking.
// HONEST LABELLING — this is Athens Academy's paper, NOT MeritLab material
// and NOT an official UET paper. Every test is labelled
// "ECAT Practice Paper (Athens Academy)".
// Figures: 4 questions need a figure (Q17 graph, Q28 ellipse, Q42 circuit,
// Q48 SHM graph). Each figure's data is described IN THE STEM TEXT so the
// question stays solvable as printed; no figure is invented. 0 skipped.
//
// Placement: one test per (source, chapter) — a NEW test number per chapter
// (Test 1 already holds the Marathon / Maths Book questions in most
// chapters), with the source label stored on the test doc so the Practice
// page shows what the material is. Attaching follows the
// attachEcatPastPapersQuestions() pattern: single-field queries, idempotent
// per labelled test, updates questionCount + minutes on the test doc.

import type { RealQuestion } from "./data";

export type AthensPaperGroup = {
  subject: "maths" | "physics";
  chapter: number;
  sourceLabel: string;
  questions: RealQuestion[];
};

const LABEL = "ECAT Practice Paper (Athens Academy)";

export const ATHENS_PAPER_GROUPS: AthensPaperGroup[] = [
  {
    subject: "maths", chapter: 1, sourceLabel: LABEL,
    questions: [
      { text: "The value of i²⁷ is", options: ["1", "-1", "i", "-i"], answer: 3 }, // Q1
      { text: "The modulus and the principal argument of z = -1 + √3 i are", options: ["2 and π/3", "2 and 2π/3", "4 and 2π/3", "2 and -π/3"], answer: 1 }, // Q2
    ],
  },
  {
    subject: "maths", chapter: 4, sourceLabel: LABEL,
    questions: [
      { text: "When p(x) = x³ - 2x² + 4x - 5 is divided by x - 2, the remainder is", options: ["-3", "3", "-29", "19"], answer: 1 }, // Q9
      { text: "The graph is an upward-opening parabola y = f(x) crossing the x-axis at -1 and 3 and the y-axis at -3. Then f(x) is", options: ["x² - 2x - 3", "x² + 2x - 3", "-x² + 2x + 3", "x² - 2x + 3"], answer: 0 }, // Q17 (figure data described in stem)
    ],
  },
  {
    subject: "maths", chapter: 5, sourceLabel: LABEL,
    questions: [
      { text: "If A is the matrix with rows (2, 0, 0), (3, -1, 0), (5, 4, 3), then |A| is", options: ["6", "0", "-6", "30"], answer: 2 }, // Q3
      { text: "For which value of k does the system x + 2y = 3, 2x + ky = 5 have no solution?", options: ["k = 2", "k = -4", "k = 6", "k = 4"], answer: 3 }, // Q4
    ],
  },
  {
    subject: "maths", chapter: 6, sourceLabel: LABEL,
    questions: [
      { text: "In how many ways can the letters of the word ENGINEER be arranged?", options: ["6720", "3360", "40320", "1680"], answer: 1 }, // Q10
    ],
  },
  {
    subject: "maths", chapter: 7, sourceLabel: LABEL,
    questions: [
      { text: "If ⁿC₈ = ⁿC₆, then ⁿC₂ is", options: ["91", "182", "1", "3003"], answer: 0 }, // Q11
    ],
  },
  {
    subject: "maths", chapter: 9, sourceLabel: LABEL,
    questions: [
      { text: "The term independent of x in the expansion of (x² - 2/x)⁶ is", options: ["240", "-240", "60", "-160"], answer: 0 }, // Q12
      { text: "To prove a statement P(n) for all natural numbers n by mathematical induction, you first show that P(1) is true. The next step is to", options: ["show that P(2) is true", "assume P(k) is true and prove that P(k+1) is true", "assume P(k+1) is true and prove that P(k) is true", "check P(n) for several values of n"], answer: 1 }, // Q13
    ],
  },
  {
    subject: "maths", chapter: 10, sourceLabel: LABEL,
    questions: [
      { text: "The value of cos 20° cos 40° cos 80° is", options: ["1/8", "1/4", "1/16", "√3/8"], answer: 0 }, // Q14
      { text: "2 sin 3x cos x is equal to", options: ["sin 4x - sin 2x", "cos 4x + cos 2x", "sin 4x + sin 2x", "sin 3x + sin x"], answer: 2 }, // Q15
      { text: "The maximum value of 3 - 2 sin θ is", options: ["1", "3", "5", "√13"], answer: 2 }, // Q16
      { text: "tan⁻¹(1/2) + tan⁻¹(1/3) is equal to", options: ["π/6", "π/4", "π/3", "π/2"], answer: 1 }, // Q29
      { text: "The number of solutions of 2 sin²θ - 3 sin θ + 1 = 0 in 0 ≤ θ < 2π is", options: ["1", "2", "4", "3"], answer: 3 }, // Q30
    ],
  },
  {
    subject: "maths", chapter: 11, sourceLabel: LABEL,
    questions: [
      { text: "The sum to infinity of the series 6 + 2 + 2/3 + ... is", options: ["12", "8", "18", "9"], answer: 3 }, // Q7
      { text: "The arithmetic mean of two positive numbers is 5 and their geometric mean is 4. Their harmonic mean is", options: ["16/5", "9/2", "5/4", "4/5"], answer: 0 }, // Q8
    ],
  },
  {
    subject: "maths", chapter: 13, sourceLabel: LABEL,
    questions: [
      { text: "The vectors a = 2i - j + 3k and b = i + λj - k are perpendicular. The value of λ is", options: ["1", "5", "-1", "-5"], answer: 2 }, // Q5
      { text: "The value of i · (k × j) is", options: ["1", "0", "-1", "i"], answer: 2 }, // Q6
    ],
  },
  {
    subject: "maths", chapter: 14, sourceLabel: LABEL,
    questions: [
      { text: "The area of the triangle with vertices (1, 2), (4, 6) and (-2, 5) is", options: ["21", "21/2", "5/2", "7"], answer: 1 }, // Q25
      { text: "The equation x² - 5xy + 6y² = 0 represents", options: ["the lines y = 2x and y = 3x", "the lines x = -2y and x = -3y", "a circle through the origin", "the lines x = 2y and x = 3y"], answer: 3 }, // Q26
    ],
  },
  {
    subject: "maths", chapter: 15, sourceLabel: LABEL,
    questions: [
      { text: "The centre and radius of the circle x² + y² - 4x + 6y - 12 = 0 are", options: ["(-2, 3) and 5", "(2, -3) and 1", "(2, -3) and 5", "(2, -3) and 25"], answer: 2 }, // Q27
      { text: "The figure shows an ellipse centred at the origin with foci F₁(-4, 0) and F₂(4, 0) on the x-axis. It passes through P(0, 3) on the y-axis. Its eccentricity is", options: ["4/5", "3/5", "4/3", "5/4"], answer: 0 }, // Q28 (figure data described in stem)
    ],
  },
  {
    subject: "maths", chapter: 16, sourceLabel: LABEL,
    questions: [
      { text: "∫ from 1 to e of (ln x)/x dx is equal to", options: ["1", "1/2", "e - 1", "2"], answer: 1 }, // Q21
      { text: "The area of the region bounded by y = x² and y = x is", options: ["1/2", "1/3", "5/6", "1/6"], answer: 3 }, // Q22
      { text: "The general solution of dy/dx = y/x is", options: ["y = cx", "xy = c", "y = x + c", "y = ceˣ"], answer: 0 }, // Q23
    ],
  },
  {
    subject: "maths", chapter: 17, sourceLabel: LABEL,
    questions: [
      { text: "The function f(x) = x³ - 3x has a local minimum value of", options: ["-2", "2", "1", "0"], answer: 0 }, // Q20
      { text: "A particle moves along a straight line with displacement s = t³ - 6t² + 9t metres at time t seconds. It is momentarily at rest at", options: ["t = 2 s only", "t = 0 and t = 3 s", "t = 1 s and t = 3 s", "t = 3 s only"], answer: 2 }, // Q24
    ],
  },
  {
    subject: "maths", chapter: 18, sourceLabel: LABEL,
    questions: [
      { text: "If log₂ x + log₂ (x - 2) = 3, then x is", options: ["-2", "4", "4 or -2", "2"], answer: 1 }, // Q18
      { text: "lim (x → 0) sin 3x / x is equal to", options: ["0", "1", "1/3", "3"], answer: 3 }, // Q19
    ],
  },
  {
    subject: "physics", chapter: 1, sourceLabel: LABEL,
    questions: [
      { text: "Which equation is dimensionally correct? (s = displacement, u and v = velocities, a = acceleration, t = time)", options: ["v = u + at²", "s = ut + (1/2)at²", "v² = u + 2as", "s = ut² + at"], answer: 1 }, // Q31
    ],
  },
  {
    subject: "physics", chapter: 2, sourceLabel: LABEL,
    questions: [
      { text: "For two vectors A and B, |A × B| = A · B. The angle between them is", options: ["0°", "90°", "60°", "45°"], answer: 3 }, // Q32
    ],
  },
  {
    subject: "physics", chapter: 3, sourceLabel: LABEL,
    questions: [
      { text: "A stone is thrown vertically upward with a speed of 20 m/s. Taking g = 10 m/s², the maximum height it reaches is", options: ["20 m", "40 m", "10 m", "2 m"], answer: 0 }, // Q33
    ],
  },
  {
    subject: "physics", chapter: 5, sourceLabel: LABEL,
    questions: [
      { text: "Which of these is a non-conservative force?", options: ["Friction", "Gravitational force", "Electrostatic force", "Elastic spring force"], answer: 0 }, // Q36
    ],
  },
  {
    subject: "physics", chapter: 6, sourceLabel: LABEL,
    questions: [
      { text: "A ball moving at 3 m/s makes a head-on elastic collision with an identical ball at rest. Just after the collision,", options: ["both balls move at 1.5 m/s", "the first ball rebounds at 3 m/s and the second stays at rest", "the first ball stops and the second moves at 3 m/s", "both balls move at 3 m/s"], answer: 2 }, // Q34
    ],
  },
  {
    subject: "physics", chapter: 7, sourceLabel: LABEL,
    questions: [
      { text: "A 0.5 kg stone is whirled in a horizontal circle of radius 2 m at a constant speed of 4 m/s. The centripetal force on it is", options: ["1 N", "2 N", "8 N", "4 N"], answer: 3 }, // Q35
    ],
  },
  {
    subject: "physics", chapter: 8, sourceLabel: LABEL,
    questions: [
      { text: "At a height above the Earth's surface equal to the Earth's radius R, the gravitational field strength is (g = its value at the surface)", options: ["g/2", "g/4", "g/8", "g/16"], answer: 1 }, // Q46
      { text: "Newton's cannonball thought experiment — a cannon on a very high mountain firing balls faster and faster — showed that", options: ["a fast enough ball falls around the Earth without landing: an orbit", "heavier cannonballs always fall faster than lighter ones", "there is no gravity at the top of a very high mountain", "air resistance eventually stops every projectile"], answer: 0 }, // Q60
    ],
  },
  {
    subject: "physics", chapter: 9, sourceLabel: LABEL,
    questions: [
      { text: "The graph shows how the displacement of a particle in simple harmonic motion varies with time. The graph is a sine curve between +5 cm and -5 cm, starting at 0, with one full cycle ending at 0.4 s. The maximum speed of the particle is", options: ["0.25π m/s", "0.125 m/s", "0.5π m/s", "25π m/s"], answer: 0 }, // Q48 (figure data described in stem)
    ],
  },
  {
    subject: "physics", chapter: 11, sourceLabel: LABEL,
    questions: [
      { text: "In ultrasound imaging, the transducer both produces and detects the ultrasound using the", options: ["photoelectric effect", "Doppler effect", "Compton effect", "piezoelectric effect"], answer: 3 }, // Q59
    ],
  },
  {
    subject: "physics", chapter: 12, sourceLabel: LABEL,
    questions: [
      { text: "Two point charges repel each other with a force F. If each charge is doubled and the distance between them is also doubled, the force becomes", options: ["F", "F/4", "4F", "F/2"], answer: 0 }, // Q41
      { text: "Three capacitors of 6 μF each are connected in series. Their combined capacitance is", options: ["18 μF", "2 μF", "6 μF", "1/2 μF"], answer: 1 }, // Q50
      { text: "A 4 μF capacitor is charged to a potential difference of 100 V. The energy stored in it is", options: ["0.04 J", "2 × 10⁻⁴ J", "0.02 J", "0.2 J"], answer: 2 }, // Q51
    ],
  },
  {
    subject: "physics", chapter: 13, sourceLabel: LABEL,
    questions: [
      { text: "In the circuit shown, a cell of e.m.f. 12 V and internal resistance 1 Ω is connected to a 5 Ω resistor. An ideal voltmeter is connected across the terminals of the cell. (Circuit: a cell of e.m.f. 12 V with internal resistance 1 Ω connected to an external 5 Ω resistor; a voltmeter is connected across the cell's terminals.) It reads", options: ["12 V", "10 V", "2 V", "8 V"], answer: 1 }, // Q42 (figure data described in stem)
    ],
  },
  {
    subject: "physics", chapter: 14, sourceLabel: LABEL,
    questions: [
      { text: "A charged particle enters a uniform magnetic field with its velocity perpendicular to the field. Its path inside the field is", options: ["a straight line", "a parabola", "a circle", "a helix"], answer: 2 }, // Q43
    ],
  },
  {
    subject: "physics", chapter: 16, sourceLabel: LABEL,
    questions: [
      { text: "An alternating voltage is given by V = 311 sin(100πt) volts. Its r.m.s. value and frequency are", options: ["311 V and 100 Hz", "220 V and 50 Hz", "220 V and 100 Hz", "156 V and 50 Hz"], answer: 1 }, // Q52
      { text: "The frequency of the a.c. supply to a capacitor is doubled. The reactance of the capacitor", options: ["doubles", "becomes four times as large", "does not change", "halves"], answer: 3 }, // Q53
    ],
  },
  {
    subject: "physics", chapter: 17, sourceLabel: LABEL,
    questions: [
      { text: "Unpolarised light of intensity I₀ passes through two polaroids whose transmission axes are at 60° to each other. The intensity of the light that emerges is", options: ["I₀/2", "I₀/4", "3I₀/8", "I₀/8"], answer: 3 }, // Q40
      { text: "In Young's double-slit experiment, the slit separation is halved and the distance to the screen is doubled. The fringe spacing becomes", options: ["unchanged", "2 times as large", "one quarter as large", "4 times as large"], answer: 3 }, // Q49
    ],
  },
  {
    subject: "physics", chapter: 18, sourceLabel: LABEL,
    questions: [
      { text: "According to special relativity, an observer sees a clock that is moving relative to them", options: ["run slow", "run fast", "stop completely", "keep exactly the same time"], answer: 0 }, // Q44
      { text: "Light with photon energy 5 eV falls on a metal surface of work function 2 eV. If the intensity of the light is then doubled, the maximum kinetic energy of the emitted photoelectrons is", options: ["3 eV", "6 eV", "7 eV", "1.5 eV"], answer: 0 }, // Q54
      { text: "An electron and a proton have the same kinetic energy. Which has the longer de Broglie wavelength?", options: ["the proton", "both have the same wavelength", "the electron", "it depends on the sign of their charges"], answer: 2 }, // Q55
      { text: "The radiation from star A peaks at a wavelength of 400 nm and from star B at 800 nm. The ratio of their surface temperatures, T_A : T_B, is", options: ["1 : 2", "2 : 1", "4 : 1", "16 : 1"], answer: 1 }, // Q57
    ],
  },
  {
    subject: "physics", chapter: 20, sourceLabel: LABEL,
    questions: [
      { text: "A proton is made of", options: ["two down quarks and one up quark (udd)", "three up quarks (uuu)", "one up quark and one anti-down quark", "two up quarks and one down quark (uud)"], answer: 3 }, // Q45
      { text: "The activity of a radioactive sample falls from 800 Bq to 50 Bq in 20 days. Its half-life is", options: ["4 days", "10 days", "2.5 days", "5 days"], answer: 3 }, // Q56
    ],
  },
  {
    subject: "physics", chapter: 23, sourceLabel: LABEL,
    questions: [
      { text: "A Carnot engine works between a hot reservoir at 527 °C and a cold reservoir at 127 °C. Its efficiency is", options: ["76%", "24%", "50%", "100%"], answer: 2 }, // Q39
      { text: "The absolute temperature of an ideal gas is made four times as large. The root-mean-square speed of its molecules becomes", options: ["4 times as large", "unchanged", "2 times as large", "16 times as large"], answer: 2 }, // Q47
      { text: "Greenhouse gases such as carbon dioxide warm the Earth mainly because they", options: ["absorb incoming ultraviolet radiation from the Sun", "reflect incoming sunlight back out into space", "trap infrared radiation given off by the Earth's surface", "release heat through chemical reactions in the air"], answer: 2 }, // Q58
    ],
  },
  {
    subject: "physics", chapter: 24, sourceLabel: LABEL,
    questions: [
      { text: "Water flows through a horizontal pipe that narrows from a cross-section of 20 cm² to 5 cm². If the speed in the wide part is 2 m/s, the speed in the narrow part is", options: ["0.5 m/s", "4 m/s", "8 m/s", "16 m/s"], answer: 2 }, // Q37
    ],
  },
  {
    subject: "physics", chapter: 25, sourceLabel: LABEL,
    questions: [
      { text: "A wire 2 m long with cross-sectional area 1 mm² stretches by 1 mm under a load of 100 N. The Young modulus of the wire is", options: ["2 × 10⁸ Pa", "2 × 10¹¹ Pa", "5 × 10¹⁰ Pa", "1 × 10¹¹ Pa"], answer: 1 }, // Q38
    ],
  },
];
