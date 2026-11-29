// Derivatives Practice Sheets 01, 03, 04, 05, 06 (MathsFlix) — 121 real MCQs, Maths only.
// Source: Hashim Zia's MathsFlix practice sheets, supplied by the user via
// CrackUni storage links. Footer on every sheet: "MATHSFLIX BY HASHIM ZIA" —
// same teacher as the Maths Book and Sheet 07, so it fits the existing Maths material.
// Sheet 03 was supplied twice (two near-identical files, 906235 vs 906233 bytes,
// identical extracted text) — wired ONCE as Sheet 03.
// Per-sheet tallies (wired / skipped / duplicates excluded / key answers corrected):
//   Sheet 01: 36 wired, 2 skipped, 12 duplicates, 1 key corrections.
//   Sheet 03: 14 wired, 0 skipped, 1 duplicates, 10 key corrections.
//   Sheet 04: 33 wired, 4 skipped, 13 duplicates, 0 key corrections.
//   Sheet 05: 12 wired, 1 skipped, 17 duplicates, 0 key corrections.
//   Sheet 06: 26 wired, 1 skipped, 13 duplicates, 0 key corrections.
//   Skipped: S01 Q32, Q36 (correct value matches no option); S04 Q7, Q26, Q28
//   (correct value matches no option), Q50 (only 2 options printed — cannot invent
//   C/D); S05 Q12 (correct answer is the 5th option E); S06 Q2 (stem omits the
//   cylinder radius, unsolvable as printed).
//   Central dedupe pass (after extraction) caught 6 exact duplicates the sheet
//   workers' scripts missed: S04 Q1, Q9, Q11, Q12 (= Maths Book Ch.17 questions,
//   same stem + options) and S05 Q13, Q14 (= Sheet 07 questions, same stem +
//   options + answer). S01 Q22 vs Sheet 07 Q53 is a near-miss kept deliberately
//   (asks f'''(x) where Q53 asks f''(x)); S04 Q4 kept deliberately (same stem as
//   a book question but different option set incl. 'Both B & C').
//   KEY CORRECTIONS (11): Sheet 01 Q28 (1); Sheet 03 Q1, Q2, Q4, Q5, Q6, Q7, Q9,
//   Q10, Q12, Q15 (10 — the Sheet 03 key was wrong on 10 of 15; every answer was
//   re-solved by hand and corrected to the mathematically correct option; each
//   correction is documented on its question line below). Sheets 04/05/06 keys
//   verified fully correct (all questions re-solved). Nothing was guessed: where
//   the correct value matched no printed option, the question was skipped.
//   Sheet 06 prints 5 options (A–E); questions are wired with 4 options only —
//   the 5th option was dropped where the correct answer is among A–D, and any
//   question whose correct answer is E was skipped (S06 Q1/Q3 are E-correct and
//   were already duplicates).
// HONEST LABELLING — MathsFlix academy material, labelled per test in the app
// with the sheet label below. NOT MeritLab content and NOT an official paper.
// Placement: one labelled test per sheet — all 121 Q into Maths Ch.17 Derivatives,
// both classes (Aftab + Hashim). Attaching follows the attachDerivativesSheetQuestions()
// pattern: single-field queries, idempotent per labelled test, updates
// questionCount + minutes on the test doc.

import type { DerivativesSheetGroup } from "./derivativesSheet";

export const DERIVATIVES_SHEETS2_GROUPS: DerivativesSheetGroup[] = [
  {
    subject: "maths", chapter: 17, sourceLabel: "Derivatives Practice Sheet 01 — Higher Order Derivatives (MathsFlix)",
    questions: [
      { text: "d²/dx² e^{e^x} = ?", options: ["e^{2x}(1 + e^x)", "e^x e^{e^x}(1 + e^x)", "e^{e^x}(1 + e^x)", "(1/e^x)(1 + e^x)"], answer: 1 }, // Q2
      { text: "Second order derivative of ln e^{x³} w.r.t x is", options: ["6x", "3e^{x²}", "1/(3e^x)", "1/e^x"], answer: 0 }, // Q3 — Printed 'w.r.t is' (missing x); read as 'w.r.t x is'.
      { text: "d²/dx² (lnx) = ?", options: ["1/x", "−1/x²", "1/(x ln x)", "1/ln x"], answer: 1 }, // Q4
      { text: "If y = sin√x then d²y/dx² =", options: ["sin√x/√x", "sin2√x/√x", "sin2√x/(2√x)", "None of these"], answer: 3 }, // Q5
      { text: "If y = e^{3x} then (d²y/dx²) =", options: ["1", "e^{−3x}", "9e^{3x}", "−3e^{−3x}"], answer: 2 }, // Q10
      { text: "d²/dx² 7^{4x−3} = ?", options: ["(4x−3)/ln 7", "4x ln 7", "(4x−3) ln 7", "16·7^{4x−3}(ln 7)(ln 7)"], answer: 3 }, // Q11
      { text: "d²/dx² sec2x = ?", options: ["2·sec2x·tan2x", "4sec2x(sec²2x + tan²2x)", "2·secx(sec²2x + tan²2x)", "Sec2x·tan2x"], answer: 1 }, // Q12
      { text: "d²/dx² ln(x^x) = ?", options: ["lnx + 1", "(lnx)^x", "x^x·lnx", "x^{−1}"], answer: 3 }, // Q15 — Printed option block is misprinted/duplicated (a second c/d/e column plus a stray 'b) S'); the four distinct options are as listed.
      { text: "d²/dx² x^x", options: ["x²(1 + ln x) + x^{x−1}", "x(1 + ln x) + x^{x−1}", "(1/x^x)(1 + ln x) + x^{x−1}", "x^x(1 + ln x)² + x^{x−1}"], answer: 3 }, // Q16
      { text: "d²/dx² coshx = ?", options: ["sinhx", "−sinhx", "coshx", "None of these"], answer: 2 }, // Q17
      { text: "If y = √(sinx + √(sinx + √(sinx + ... + ∞))) then (d²y/dx²)(2y − 1) = ?", options: ["sinx", "cosx", "secx", "None of these"], answer: 3 }, // Q20
      { text: "d²/dx² (e^{5−2x}) = ?", options: ["4e^{5−2x}", "−e^{5−2x}/2", "−2e^{5−2x}", "−e^{5−2x}"], answer: 0 }, // Q21
      { text: "If f(x) = 5x⁴ + 2x³ + 16x, then f'''(x) = ?", options: ["60x² + 12x", "120x + 12", "120", "20x³ + 6x² + 16"], answer: 1 }, // Q22 — Printed 'f'''(x)+?' — '+' is a typo for '='. NOT a duplicate of Sheet 07 Q53, which asks f''(x) for the same function (answer 60x²+12x); this asks f'''(x) = 120x+12.
      { text: "If y = 1/x, then y'''(1) = ____________", options: ["6", "-6", "2", "None of these"], answer: 1 }, // Q25
      { text: "What will be the nth derivative of 2e^x", options: ["2ne^x", "2e^{nx}", "2e^x", "e^x/2"], answer: 2 }, // Q26
      { text: "If xy = k², then y'' = ____________", options: ["2k²/x", "−2k²/x³", "3k²/x³", "2k²/x³"], answer: 3 }, // Q27
      { text: "3rd order derivative of 2^x is ____________", options: ["(ln3)² e^{xln2}", "(ln2)³ e^{xln3}", "(ln2)³ e^{xln2}", "None of these"], answer: 2 }, // Q28 — KEY CORRECTION: published key says D; re-solved, correct is C (KEY CORRECTION: published key says D ('None of these'); re-solved: d³/dx³(2^x) = (ln2)³·2^x = (ln2)³e^{xln2} (C).)
      { text: "2nd order derivative of f(x) = A sin x + B cos x is ____________", options: ["f(x)", "−f(x)", "±f(x)", "None of these"], answer: 1 }, // Q29
      { text: "If f(x) = x⁴, then (f)''(x) =", options: ["12x²", "8x", "4x³", "6x²"], answer: 0 }, // Q30
      { text: "If y = sinx, then d²y/dx² =", options: ["sinx", "cosx", "−sinx", "−cosx"], answer: 2 }, // Q31
      { text: "If y = cosx, then d²y/dx² =", options: ["sinx", "cosx", "−sinx", "−cosx"], answer: 3 }, // Q33
      { text: "d²/dx² (e^x) =", options: ["e^x", "2e^x", "0", "xe^x"], answer: 0 }, // Q34
      { text: "If f(x) = lnx, then (f)''(x) =", options: ["1/x²", "−1/x²", "lnx", "xlnx"], answer: 1 }, // Q35
      { text: "If y = tanx, then d²y/dx² =", options: ["tanx", "secxtanx", "2sec²xtanx", "sec²x"], answer: 2 }, // Q37
      { text: "If f(x) = √x, then f''(x) =", options: ["−1/(4x^{3/2})", "1/(4x^{3/2})", "1/(2√x)", "1/x²"], answer: 0 }, // Q38
      { text: "If y = secx, then d²y/dx² =", options: ["secx tan²x + sec³x", "secx − tanx", "2sec²x − tanx", "sec²x"], answer: 0 }, // Q39
      { text: "If y = x² + 3x + 5, then d²y/dx² =", options: ["3", "2", "0", "x"], answer: 1 }, // Q40
      { text: "If f(x) = a, and a is constant then f''(x) =", options: ["a", "1", "0", "x"], answer: 2 }, // Q41
      { text: "If y = 2x³, then d²y/dx² =", options: ["6x", "3x²", "12x", "x³"], answer: 2 }, // Q42
      { text: "If y = xe^x, then d²y/dx² =", options: ["3e^x(x+2)", "2e^x(x+1)", "e^x(x+1)", "e^x(x+2)"], answer: 3 }, // Q43
      { text: "If y = sinx, then d³y/dx³ =", options: ["-cosx", "-sinx", "cosx", "sinx"], answer: 0 }, // Q44
      { text: "If y = x²e^x, then d²y/dx² =", options: ["e^x(x² + 4x + 2)", "e^x(x² + 2x)", "2xe^x", "e^x(x + 1)²"], answer: 0 }, // Q45
      { text: "If y = cosx, then d⁴y/dx⁴ =", options: ["cosx", "-cosx", "sinx", "-sinx"], answer: 0 }, // Q47
      { text: "If y = e^x cosx, then d²y/dx² =", options: ["2e^x sinx", "-2e^x cosx", "2e^x cosx", "-2e^x sinx"], answer: 3 }, // Q48
      { text: "If y = x⁴, then d³y/dx³ =", options: ["24x", "12x²", "8x³", "6x²"], answer: 0 }, // Q49
      { text: "If y = ln x, then d³y/dx³ =", options: ["-2/x³", "2/x³", "3/x³", "-3/x³"], answer: 1 }, // Q50
    ],
  },
  {
    subject: "maths", chapter: 17, sourceLabel: "Derivatives Practice Sheet 03 — Maclaurin's & Taylor's Expansion (MathsFlix)",
    questions: [
      { text: "If y = x − x³/3! + x⁵/5! − ... , x ∈ R, then y is the Maclaurin series of", options: ["sin x", "cos x", "e^x", "None of these"], answer: 0 }, // Q2 — KEY CORRECTION: published key says D; re-solved, correct is A (KEY CORRECTION: printed key says D ('None of these'); re-solved: x − x³/3! + x⁵/5! − ... is the Maclaurin series of sin x (A).)
      { text: "The Maclaurin series is a special case of the Taylor series when the center of the expansion, a, is equal to:", options: ["1", "∞", "0", "e"], answer: 2 }, // Q3
      { text: "What is the coefficient of the (x−1)² term in the Taylor series expansion of f(x) = lnx about x=1?", options: ["1", "1/2", "-1/2", "-1"], answer: 2 }, // Q4 — KEY CORRECTION: published key says D; re-solved, correct is C (KEY CORRECTION: printed key says D (-1); re-solved: coefficient = f''(1)/2! = (−1/1²)/2 = −1/2 (C).)
      { text: "The Maclaurin series for f(x) = sin(x) only contains terms with which powers of x?", options: ["Even powers", "Odd powers", "All integer powers", "Powers of"], answer: 1 }, // Q5 — KEY CORRECTION: published key says A; re-solved, correct is B (KEY CORRECTION: printed key says A (Even powers); re-solved: sin(x) = x − x³/3! + x⁵/5! − ... contains only odd powers (B). Option D is printed truncated as 'Powers of'.)
      { text: "The first three non-zero terms of the Maclaurin series for f(x) = cos(x) are:", options: ["x − x³/3! + x⁵/5!", "1 − x²/2! + x⁴/4!", "1 + x + x²/2!", "1 − x + x²/2!"], answer: 1 }, // Q6 — KEY CORRECTION: published key says D; re-solved, correct is B (KEY CORRECTION: printed key says D; re-solved: cos(x) = 1 − x²/2! + x⁴/4! − ... so the first three non-zero terms are 1 − x²/2! + x⁴/4! (B).)
      { text: "Which Maclaurin series, when integrated term-by-term, gives the Maclaurin series for arctan(x)?", options: ["1/(1−x)", "1/(1+x)", "1/(1+x²)", "cos(x)"], answer: 2 }, // Q7 — KEY CORRECTION: published key says B; re-solved, correct is C (KEY CORRECTION: printed key says B (1/(1+x)); re-solved: d/dx arctan(x) = 1/(1+x²), so integrating the Maclaurin series of 1/(1+x²) term-by-term gives the arctan(x) series (C).)
      { text: "The interval of convergence for the Maclaurin series of f(x) = 1/(1−x) is:", options: ["(−∞, ∞)", "(-1, 1]", "[-1, 1)", "(-1, 1)"], answer: 3 }, // Q8
      { text: "A Taylor polynomial of degree n is used to approximate a function f(x) near x=a. Which term is used to estimate the maximum error in this approximation (Taylor's Remainder Theorem)?", options: ["The (n−1)ᵗʰ term", "The nᵗʰ term", "The (n+1)ᵗʰ term", "The constant term f(a)"], answer: 2 }, // Q9 — KEY CORRECTION: published key says B; re-solved, correct is C (KEY CORRECTION: printed key says B (The nᵗʰ term); re-solved: Taylor's Remainder Theorem estimates the error with the (n+1)ᵗʰ term (C).)
      { text: "The Maclaurin series for f(x) = x·e^{x²}, what is the coefficient of the x⁵ term in this series?", options: ["1/6", "1/3!", "1/4", "1/2!"], answer: 3 }, // Q10 — KEY CORRECTION: published key says A; re-solved, correct is D (KEY CORRECTION: printed key says A (1/6); re-solved: x·e^{x²} = x + x³ + x⁵/2! + ..., so the coefficient of x⁵ is 1/2! (D).)
      { text: "The necessary condition for the Maclaurin expansion to be true for function f(x) is ______________", options: ["f(x) should be continuous", "f(x) should be differentiable", "f(x) should exists at every point", "f(x) should be continuous & differentiable"], answer: 1 }, // Q11 — Key B kept, not marked wrong: differentiability is a genuine necessary condition for a Maclaurin expansion. Note the question is ambiguous — option D ('continuous & differentiable') is logically equivalent to B since differentiable implies continuous — but B is defensible.
      { text: "The Maclaurin series expansion of e^{sinx} is", options: ["1 + x + x²/2 + x⁴/8 − ...", "1 + x + x²/2 − x⁴/8 − ...", "1 + x − x²/2! + x⁴/8 + ...", "None of these"], answer: 1 }, // Q12 — KEY CORRECTION: published key says A; re-solved, correct is B (KEY CORRECTION: printed key says A (+x⁴/8); re-solved: e^{sin x} = 1 + x + x²/2 − x⁴/8 − ... (x³ term cancels; x⁴ coefficient = −1/6 + 1/24 = −1/8), so B is correct.)
      { text: "Expansion of y = sin⁻¹ x is?", options: ["x + x³/6 + 3x⁵/40 + 5x⁷/112 − ...", "x − x³/6 + 3x⁵/40 − 5x⁷/112 − ...", "x + x²/6 + 3x²/40 + 5x²/112 − ...", "None of these"], answer: 0 }, // Q13 — Trailing '− ...' in option A is a print typo (the next term is +35x⁹/1152); A is still unambiguously the correct option.
      { text: "Expansion of y = ln(1 + e^x) is?", options: ["ln2 + x/2 + x²/8 − x⁴/192 − ...", "ln2 + x/2 + x²/8 + x⁴/192 ...", "ln2 + x/2 + x²/8 − x⁵/192 ...", "None of these"], answer: 0 }, // Q14
      { text: "Taylor series expansion of the function coshx centered at x = 0", options: ["1 − x²/2! + x⁴/4! + ... ∞", "x + x³/3! + x⁵/5! + ... ∞", "1 + x²/2! + x⁴/4! + ... ∞", "None of these"], answer: 2 }, // Q15 — KEY CORRECTION: published key says B; re-solved, correct is C (KEY CORRECTION: printed key says B (the sinh x series); re-solved: cosh x = 1 + x²/2! + x⁴/4! + ... (C).)
    ],
  },
  {
    subject: "maths", chapter: 17, sourceLabel: "Derivatives Practice Sheet 04 — Tangent & Normal, Angle Between Curves (MathsFlix)",
    questions: [
      { text: "The angle of the tangent (w. r. t x-axis) drawn to the origin to the curve y(x² + 1) = x is", options: ["90°", "60°", "30°", "45°"], answer: 3 }, // Q2
      { text: "Slope of the tangent at y = 0 on x² + y² = 2.", options: ["0", "-5", "5", "undefined"], answer: 3 }, // Q3
      { text: "If y = (x−2)/(1−x) find the point at which the tangent is parallel to the line y = 5 − x.", options: ["(1, 3)", "(2, 0)", "(0, -2)", "Both B & C"], answer: 3 }, // Q4 — Line printed as '= 5 − x' (y omitted). Same stem also in Maths Book Ch.17 but with a different option set (no 'Both B & C'), so kept.
      { text: "The tangent to the curve y = ax² + 2 + b at point A(1, 2) passes through another point B(2, 8) find the values of unknown constants a & b", options: ["1, 1", "2, 2", "-1, 2", "3, -3"], answer: 3 }, // Q5
      { text: "The tangent to the curve y = 2x² + 2x − 2 at point (1, 2) cuts another line at an angle of 45° on (1, 2). Find equation of this line.", options: ["7x + 5y = 17", "5x - 7y = -9", "Both A & B", "7x + 5y = -9"], answer: 2 }, // Q6
      { text: "The normal to a given curve y = f(x) is parallel to x-axis if", options: ["dy/dx = 0", "dy/dx = 1", "dx/dy = 0", "dx/dy = 1"], answer: 2 }, // Q8
      { text: "The line which is parallel to x-axis and crosses the curve y = √x at an angle of 45° is", options: ["x = 1/4", "y = 1", "y = 1/2", "y = 1/4"], answer: 2 }, // Q10
      { text: "Find the angle at which the curves y² = 10x intersect the X-axis.", options: ["π/2", "π/8", "π/4", "π/6"], answer: 0 }, // Q14
      { text: "Given that the curve y = ax² + b/x gradient of 4 at the point (1, 5). Find the value of (a & b)", options: ["2, 3", "3, 2", "1, 4", "4, 1"], answer: 1 }, // Q15
      { text: "The equation of a curve is y = x² − 4x + 1, the tangent to the curve at point 'p' is perpendicular to the line 2y + x = 4, find the equation of this tangent.", options: ["y = x", "y = 2x - 8", "y - 2x + 8", "y = 2x"], answer: 1 }, // Q16 — Option C printed as 'y - 2x + 8' (no '= 0').
      { text: "The values of x at which gradient of the curve y = (x²+1)/x is zero", options: ["0", "±1", "±2", "±3"], answer: 1 }, // Q17
      { text: "Find slope of the tangent to a circle with radius 10 units having its center at (0, 0) at the point (0, 10)", options: ["0", "±1", "±2", "±3"], answer: 0 }, // Q18
      { text: "Find the coordinates of the point on the curve y = 2x² − x − 1 at which the gradient is 7.", options: ["a = 2, b = 5", "a = -2, b = 5", "a = 5, b = 2", "a = 2, b = -5"], answer: 0 }, // Q24 — Options print the point's coordinates as a, b.
      { text: "Find the gradient of the normal at the point (-2, -2) to the curve y = 2 + 8/x", options: ["2", "-2", "1/2", "-1/2"], answer: 2 }, // Q25
      { text: "Find the gradient of the curve y = (x−4)/x at the point where the curve crosses the x-axis", options: ["2/3", "3/2", "1/4", "4/1"], answer: 2 }, // Q27
      { text: "Find the equation of the tangent to the curve y = 3x² − x + 8/x at the point where x = 2.", options: ["y = -9x - 4", "y = 9x + 4", "y = 9x - 4", "y = -9x + 4"], answer: 2 }, // Q29
      { text: "Find the slope of the tangent to y = x² + 3x + 1 at x = 2.", options: ["7", "5", "9", "4"], answer: 0 }, // Q30
      { text: "The slope of the normal to y = 2x² − 5x + 4 at x = 1 is:", options: ["-1/3", "1/3", "1", "-3"], answer: 2 }, // Q31
      { text: "Equation of tangent to y = 3x² + 2x − 1 at x = 1 is:", options: ["y = 8x - 6", "y = 6x - 8", "y = 8x - 4", "y = -8x + 6"], answer: 2 }, // Q32
      { text: "Equation of normal to y = x³ − 3x + 2 at x = 1 is:", options: ["y = -2x + 4", "y = -1/2x + 2 1/2", "y = -1/2x + 2", "None of these"], answer: 3 }, // Q33
      { text: "Find gradient of tangent to y = 1/x at x = 2.", options: ["1/4", "-1/2", "1/2", "-1/4"], answer: 3 }, // Q34
      { text: "The tangent to y = 2x² − 3x + 1 at x = 2 passes through:", options: ["(2, 5)", "(2, 3)", "(3, 5)", "(3, 7)"], answer: 1 }, // Q35
      { text: "Slope of tangent to y = x³ + 3x² + 3x + 1 at x = -1:", options: ["0", "1", "-1", "2"], answer: 0 }, // Q36
      { text: "The normal to y = x² − 2x + 3 at x = 1 cuts x-axis at:", options: ["(2, 0)", "(3, 0)", "(0, 2)", "(1, 0)"], answer: 3 }, // Q37
      { text: "Slope of tangent to y = x³ at x = 2 is:", options: ["8", "12", "6", "3"], answer: 1 }, // Q38
      { text: "Equation of tangent to y = 4x − x² at x = 2:", options: ["y = 4x - 4", "y = 4", "y = 4x + 4", "y = -4"], answer: 1 }, // Q39
      { text: "The gradient of normal to y = 5x² + 1/x at x = 1 is:", options: ["-1/9", "-9", "9", "1/9"], answer: 0 }, // Q40
      { text: "Equation of normal to y = 3x² + 2x − 1 at x = 1 is:", options: ["8x + y - 4 = 0", "x + 8y - 4 = 0", "8x + y - 33 = 0", "x + 8y - 33 = 0"], answer: 3 }, // Q43
      { text: "The equation of the tangent to the curve y = x³ − 3x² + 2 at x = 2 is:", options: ["y = -2", "y = -4", "y = +1", "y = +4"], answer: 0 }, // Q45
      { text: "If the normal to the curve y = √x at x = 4 meets the x-axis at P, then the coordinates of P are:", options: ["(-4.5, 0)", "(-4.5, -2)", "(4.5, 2)", "(4.5, 0)"], answer: 3 }, // Q46
      { text: "The slope of the tangent to the curve y = e^x sinx at x = π/4 is:", options: ["e^{π/4}(sin π/4 + cos π/4)", "e^{π/4}(sin π/4 − cos π/4)", "e^{π/4}(cos π/4 − sin π/4)", "e^{π/4}(1 + sin π/4)"], answer: 0 }, // Q47
      { text: "The equation of normal to y = ln(x) at x = 1 is:", options: ["x + y = 1", "y = -x + 1", "x - y = 1", "y = x - 1"], answer: 1 }, // Q48
      { text: "The point of tangency on the curve y = x² + 4x + 1 whose tangent is parallel to the line 2x − y + 3 = 0 is:", options: ["(-3, -2)", "(-2, -3)", "(-1, -3)", "(-1, -2)"], answer: 3 }, // Q49
    ],
  },
  {
    subject: "maths", chapter: 17, sourceLabel: "Derivatives Practice Sheet 05 — Increasing & Decreasing, Stationary Points (MathsFlix)",
    questions: [
      { text: "At what point y = (ln x)/x gives the maximum value of y", options: ["e", "1/e", "1", "None"], answer: 0 }, // Q1
      { text: "Given that the curve y = x³ − 3x² − 9x + 11 Calculate the coordinates stationary points", options: ["(-1, 16), (3, -16)", "(16, 1), (3, -16)", "(1, 16), (3, -16)", "(-1, 16), (-3, -16)"], answer: 0 }, // Q3
      { text: "If f(x) = x³ − 9x² + 15x + 3, the relative maxima is", options: ["5", "1", "10", "-22"], answer: 1 }, // Q5 — Relative maxima at x = 1 (max value f(1) = 10); printed 5th option E) 0 omitted to fit the 4-option format.
      { text: "The maximum value of the function f(x) = 2x² + 4x + 5, on the interval [-2, 1] is:", options: ["7", "3", "5", "11"], answer: 3 }, // Q6
      { text: "The interval where f(x) = x² + 3x is decreasing is:", options: ["(-(3/2), -∞)", "(0, ∞)", "(-∞, -(3/2))", "(-∞, 0)"], answer: 2 }, // Q11
      { text: "The function y = cos x for the interval (0, π/2) is:", options: ["Increasing", "Decreasing", "Constant", "None of these"], answer: 1 }, // Q21
      { text: "A function f(x) is said to be a decreasing function when x₁ < x₂ and", options: ["f(x₁) < f(x₂)", "f(x₁) > f(x₂)", "f(x₁) ≤ f(x₂)", "f(x₁) ≥ f(x₂)"], answer: 1 }, // Q25
      { text: "If a function f(x) is such that f'(c) = 0 then the point (c, f(c)) is called", options: ["Maximum point", "Minimum point", "Stationary point", "Critical point"], answer: 2 }, // Q26
      { text: "The maximum area of a rectangle whose perimeter is 20 units is:", options: ["25 sq. Units", "10 sq. Units", "50 sq. Units", "100 sq. Units"], answer: 0 }, // Q27
      { text: "The smallest perimeter of a rectangle with area 16 cm² is:", options: ["8 cm", "16 cm", "20 cm", "32 cm"], answer: 1 }, // Q28
      { text: "If f(x) = sin(2x), the stationary points in the interval (0, π) are at x =:", options: ["π/4, (3π)/4", "π/2", "π/4", "(0, π)"], answer: 0 }, // Q29
      { text: "The function f(x) = x⁴ − 2x² + 1 has local minima at x =:", options: ["±1", "0", "±2", "1, 0"], answer: 0 }, // Q30
    ],
  },
  {
    subject: "maths", chapter: 17, sourceLabel: "Derivatives Practice Sheet 06 — Increasing & Decreasing, Rate of Change (MathsFlix)",
    questions: [
      { text: "If s = t^t, where 's' being the distance covered by a body after any instant 't'. Find its velocity after 2 second.", options: ["4(ln2 + 1)", "4(ln2 + 4)", "4(ln2 + 2)", "B & C both"], answer: 0 }, // Q7 — 5th option dropped: E) 4(ln2 + 10).
      { text: "A particle is moving along the curve y = x lnx. Find all values of x at which the rate of change of y with respect to time 't' is 2 times that of x.", options: ["e", "1/e²", "e² − 1", "e²"], answer: 0 }, // Q9
      { text: "The distance covered by a body after instant 't' is given s = √(12t² − 1). Its velocity after 4 s will be", options: ["48/√191 m/s", "48√191/191 m/s", "Both A & B", "Only A"], answer: 2 }, // Q10
      { text: "If s = t³, where 's' being the distance covered by a body after any instant 't'. Find its speed after 2 seconds.", options: ["12 units/s", "24 units/s", "48 units/s", "96 units/s"], answer: 0 }, // Q11
      { text: "If y = 2x − 3, Δx = 0.2 then Δy =", options: ["0.3", "0", "0.4", "0.6"], answer: 2 }, // Q12
      { text: "Find the difference in the accelerations of the given bodies whose velocities are v1 = 3t² + 4t and v2 = 2t + 5 after 3 seconds.", options: ["10 m/s²", "20 m/s²", "15 m/s²", "5 m/s²"], answer: 1 }, // Q14
      { text: "Given that y = x, find the approximate change in x if y decreases from 27 to 26.73.", options: ["-0.17", "0.17", "0.27", "-0.27"], answer: 3 }, // Q15 — As printed y = x (the book's companion question uses y = x³ with different options); answer −0.27 follows from the printed stem.
      { text: "The amount of milk in a tank after it has started to drain is given by M(t) = 500e^{−0.1t} litres. The milk is running out after 5 min at a rate of", options: ["20 litres/min", "15 litres/min", "25 litres/min", "30 litres/min"], answer: 3 }, // Q17 — Exact rate is 50e^{−0.5} ≈ 30.33 litres/min; 30 is the intended (nearest) option.
      { text: "If S is the distance covered by a car, then d²S/dt² will be its ____________", options: ["Velocity", "Deceleration", "Acceleration", "Average velocity"], answer: 2 }, // Q23
      { text: "The two positive numbers whose sum is 10 such that the product of the square of one and the other is a maximum are:", options: ["20/3 and 10/3", "5 and 5", "6 and 4", "7 and 3"], answer: 0 }, // Q24
      { text: "The side of a square is increasing at a rate of 5 m/min. When the area of the square is 100 m², the rate of increase of its area is:", options: ["50 m²/min", "100 m²/min", "150 m²/min", "200 m²/min"], answer: 1 }, // Q25
      { text: "The distances covered by two objects are s1(t) = t³ + t² + 1 and s2(t) = 2t³ − t. The difference in their velocities after 2 s will be:", options: ["5 m/s", "6 m/s", "7 m/s", "8 m/s"], answer: 2 }, // Q26
      { text: "The rate of change of y = 1/(x+1) with respect to x at x = 1 is:", options: ["-0.5", "0.25", "0.5", "-0.25"], answer: 3 }, // Q27
      { text: "The point on the curve y = x² that is closest to the point (0, 1) is:", options: ["(±1/√2, 1/2)", "(0, 0)", "(1, 1)", "(2, 4)"], answer: 0 }, // Q28
      { text: "The area of a circle is increasing at a constant rate of 6π cm²/s. When the area is 9π cm², the rate of increase of the radius is:", options: ["0.5 cm/s", "1 cm/s", "2 cm/s", "3 cm/s"], answer: 1 }, // Q29
      { text: "The velocities of two particles are v1(t) = 3t² + 5t and v2(t) = t³ − 4t. The difference in their accelerations after 1 s will be:", options: ["10 m/s²", "8 m/s²", "12 m/s²", "6 m/s²"], answer: 2 }, // Q30
      { text: "The slope of the tangent to the curve y = tan⁻¹x at x = 1 is:", options: ["1", "π/4", "0.25", "0.5"], answer: 3 }, // Q31
      { text: "A particle is moving along the curve y = 3x². Find the value of x at which the rate of change of y with respect to time is 12 times that of x.", options: ["2", "1", "4", "0.5"], answer: 0 }, // Q32
      { text: "Using differentials, the approximate increase in y for y = ∛x when x increases from 27 to 27.03 is:", options: ["1/90", "1/900", "1/9", "1/300"], answer: 1 }, // Q33
      { text: "The minimum distance of the origin (0, 0) from the line x + y = 4 is:", options: ["4", "2", "2√2", "4√2"], answer: 2 }, // Q34
      { text: "If the velocity of a particle is given by v(t) = 3t³ − 5t² + 4t + 1, its initial acceleration will be:", options: ["1 units/s²", "2 units/s²", "3 units/s²", "4 units/s²"], answer: 3 }, // Q35
      { text: "The volume of a liquid in a tank is given by V = 1000(5 − t)³ liters. The rate at which the liquid is running out after 3 min is:", options: ["12000 liters/min", "6000 liters/min", "3000 liters/min", "15000 liters/min"], answer: 0 }, // Q36
      { text: "The rate of change of y = x/(x+1) with respect to x at x = 2 is:", options: ["0.5", "0.25", "0.111", "0.75"], answer: 2 }, // Q37
      { text: "A particle is moving along the curve y = 4√x. Find the value of x at which the rate of change of y with respect to time is 2 times that of x.", options: ["4", "2", "1", "0.5"], answer: 2 }, // Q38
      { text: "Using differentials, the approximate change in y = 1/√x when x decreases from 1 to 0.98 is:", options: ["-0.01", "0.02", "-0.02", "0.01"], answer: 3 }, // Q39
      { text: "The absolute maximum value of the function f(x) = x³ − 3x on the interval [−2, 2] is:", options: ["2", "-2", "0", "4"], answer: 0 }, // Q40
    ],
  },
];
