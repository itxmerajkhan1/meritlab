// Derivatives Practice Sheet 07 (MathsFlix) — 139 real MCQs, Maths only.
// Source: Hashim Zia's MathsFlix "Practice Sheet 07" (Derivatives, 25 pp),
// supplied by the user. Footer: "MATHSFLIX BY HASHIM ZIA" — same teacher
// as the Maths Book, so it fits the existing Maths material.
// The sheet has 146 numbered slots; Q94 does not exist (numbering jumps
// 93 -> 95), so 145 real questions. 139 wired here:
//   - SKIPPED (4): Q60 (correct value -(y/x)^(1/4) is not among the
//     options; the keyed C is its reciprocal), Q94 (does not exist),
//     Q116 (correct value matches only the omitted 5th option e) None),
//     Q120 (stem incomplete as printed — no question clause).
//   - DUPLICATES (3): Q38 (d/dx coshx) is the same question as the Maths
//     Book's d/dx (cosh x); Q129 and Q142 repeat questions inside this
//     sheet (Q129 = Q143's stem with misprinted options — Q143 kept;
//     Q142 = Q92's stem with the same answer — Q92 kept). Every other
//     sheet question was compared against the 131 existing Ch.17
//     questions (book 106 + ECAT 23 + Athens 2) and the 309 existing
//     Ch.15 questions: no other duplicates (stem + option-set comparison).
//   - KEY CORRECTIONS (40): the published answer key is WRONG in
//     stretches (fine up to ~Q95, then badly wrong — 28 of the 36 in
//     Q111-146). Every flagged answer was re-solved by hand and corrected
//     to the mathematically correct option; each correction is documented
//     on its question line below. Nothing was guessed: where the correct
//     value matched no printed option, the question was skipped (Q60,
//     Q116). Spot-checks verified independently: Q5, Q53, Q60, Q96, Q97,
//     Q98, Q99, Q100, Q101, Q103, Q105, Q107, Q108, Q110, Q111, Q112,
//     Q113, Q114, Q117, Q118, Q121, Q122, Q123, Q125, Q126, Q127, Q128,
//     Q129, Q130, Q132, Q133, Q134, Q135, Q136, Q137, Q138, Q139, Q140,
//     Q141, Q142, Q144 (41 answers).
//   - Q115 was re-added with the SOLVED answer (key says E, but the sheet
//     has only 4 options; dA/dt = 36pi, option D).
// HONEST LABELLING — MathsFlix academy material, labelled per test in
// the app: "Derivatives Practice Sheet 07 (MathsFlix)". NOT MeritLab
// content and NOT an official paper.
// Placement: one labelled test per chapter — 138 Q into Maths Ch.17
// Derivatives, 1 Q (Q144, parametric equation of a circle) into Maths
// Ch.15 Conic Section. Attaching follows the attachAthensPaperQuestions()
// pattern: single-field queries, idempotent per labelled test, updates
// questionCount + minutes on the test doc.

import type { RealQuestion } from "./data";

export type DerivativesSheetGroup = {
  subject: "maths" | "physics";
  chapter: number;
  sourceLabel: string;
  questions: RealQuestion[];
};

const LABEL = "Derivatives Practice Sheet 07 (MathsFlix)";

export const DERIVATIVES_SHEET_GROUPS: DerivativesSheetGroup[] = [
  {
    subject: "maths", chapter: 17, sourceLabel: LABEL,
    questions: [

      { text: "The deceleration of a point, when it is momentarily at rest, which is moving along straight line with a velocity 16 − t² is ____________", options: ["4m/sec²", "6m/sec²", "2m/sec²", "8m/sec²"], answer: 3 }, // Q1
      { text: "Differentiating x⁹ w.r.t x², we get", options: ["5x⁹", "(5/2)x⁶", "(9/2)x⁷", "3x⁶"], answer: 2 }, // Q2
      { text: "Derivative of ln e^{x³} w.r.t x is", options: ["3x²", "3e^{x²}", "1/(3e^x)", "1/e^x"], answer: 0 }, // Q3
      { text: "dy/dx = ? if x = b(1−t²)/(1+t²), y = 2at/(1+t²)", options: ["a(t²−1)/(2bt)", "b(1−t²)/(2at)", "2at/(t²(t−1))", "None of these"], answer: 0 }, // Q4
      { text: "If x = a cos⁴θ, y = b sin⁴θ then", options: ["a dy/dx = −b tan²θ", "a dy/dx − b tan²θ = 0", "dy/dx = a/(b tan²θ)", "None of these"], answer: 0 }, // Q5 — KEY CORRECTION: published key says D ('None of these'); re-solved: a.dy/dx = -b tan^2(th) (A).
      { text: "If √y = sin√x then dy/dx =", options: ["sin√x/√x", "sin2√x/√x", "sin2√x/(2√x)", "2sin√x/√x"], answer: 2 }, // Q6
      { text: "If y = e^{20x} then y₄ = ?", options: ["16000 e^{20x}", "160000e^{20x}", "1600000e^{20x}", "16000000 e^{20x}"], answer: 1 }, // Q7
      { text: "d/dx 7^{4x−3} = ?", options: ["(4x−3)/ln 7", "4x ln 7", "(4x−3) ln 7", "4·7^{4x−3} ln 7"], answer: 3 }, // Q8
      { text: "d/dx cos(cos(cos(x))) = ?", options: ["−sin[cos(cosx)]·sin(cosx)", "−cos[sin(sinx)]·sin(sinx)", "−sin[cos(cosx)]·sin(cosx)·sinx", "sin[cos(cosx)]·cos(cosx)"], answer: 2 }, // Q9
      { text: "d/dx 1/(cos⁻¹x) = ?", options: ["−1/(cos⁻¹x)²", "1/(cos⁻¹x)²", "1/((cos⁻¹x)²√(1−x²))", "−1/((cos⁻¹x)²√(1−x²))"], answer: 2 }, // Q10
      { text: "If y = ln|x + √(1 + x²)| then d²y/dx² at x = 0 is", options: ["0", "1", "-1", "None of these"], answer: 0 }, // Q11
      { text: "d²y/dx² for x² + y² = a² is", options: ["−a²/y", "−a²/y³", "a²/y²", "y³/a²"], answer: 1 }, // Q12
      { text: "d/dx x^x = ?", options: ["x²(1 + ln x)", "x(1 + ln x)", "(1/x^x)(1 + ln x)", "x^x(1 + ln x)"], answer: 3 }, // Q13
      { text: "If y = e^x sinx, then d²y/dx² = ?", options: ["2e^x sinx", "e^x cosx", "e^x sinx", "2e^x cosx"], answer: 3 }, // Q14
      { text: "The maximum value of function f(x) = sinx cosx is", options: ["1", "2", "1/2", "0"], answer: 2 }, // Q15
      { text: "Equation of normal to the curve y = sinx at (π, 0) is:", options: ["x + y + π = 0", "x + y − π = 0", "x − y = π", "x − y + π = 0"], answer: 2 }, // Q16
      { text: "d⁷⁷⁷y/dx⁷⁷⁷ (cosx) = ?", options: ["cosx", "sinx", "−sinx", "−cosx"], answer: 2 }, // Q17
      { text: "The nᵗʰ derivative of e^{bx} is:", options: ["e^{bx}", "be^{bx}", "bⁿe^{bx}", "e^{bx}/b"], answer: 2 }, // Q18
      { text: "f(x) = x³ − 27x + 5 is increasing when", options: ["x < −3", "|x| > 3", "|x| < 3", "x ≥ 3"], answer: 1 }, // Q19
      { text: "If U is a variable V is a constant then d/du (U^V) = ?", options: ["U·V^{U−1}", "V·U^{V−1}", "U^{V−1}", "V·U^V"], answer: 1 }, // Q20
      { text: "If y = e^{ln sin x²} then dy/dx = ?", options: ["cos x²", "x² cos x²", "2x cos x²", "sin x²"], answer: 2 }, // Q21
      { text: "If f(x) = (x+2)/3 then d/dx f⁻¹(x) = ?", options: ["1", "2", "3", "4"], answer: 2 }, // Q22
      { text: "If y = e^{sinx cosx} then y₁ = ?", options: ["e^{sinx cosx} cos2x", "e^{sinx cosx}", "e^{sinx cosx} sin2x", "e^{sinx cosx} tan2x"], answer: 0 }, // Q23
      { text: "y = x·2^x then dy/dx = ?", options: ["2^x[ln(e·2^x)]", "2[ln(e·2^x)]", "2^x[ln(2^x)]", "None of these"], answer: 0 }, // Q24
      { text: "At x = 0, the function f(x) = 7 − 5x³ has:", options: ["Point of inflexion", "Increasing function", "Decreasing function", "Neither increasing nor decreasing"], answer: 0 }, // Q25
      { text: "Which of the following is Maclaurin Series expansion of e^x?", options: ["1 − x²/2! + x⁴/4! + …", "1 + 2x + 3x²/4! + …", "1 + x + x²/2! + …", "1 + 2x + x⁵/5! + …"], answer: 2 }, // Q26
      { text: "If f(x) = 3x + 2, then f′(x) at x = 0 is:", options: ["0", "2", "3", "None of these"], answer: 2 }, // Q27
      { text: "If y = log_a (1/x²) then dy/dx = ?", options: ["2/(x ln a)", "−2/(x ln a)", "1/(x ln a)", "1/(x² ln a)"], answer: 1 }, // Q28
      { text: "Which of the following is critical value of y = √3x² − 2√3x + √99?", options: ["√3", "2√3", "√99", "None"], answer: 3 }, // Q29
      { text: "What is the value of y₂ if x = t² and y = t³?", options: ["4/(3√x)", "3√x/4", "−3/(4√x)", "3/(4√x)"], answer: 3 }, // Q30
      { text: "If y = cos ax then y₈ = ?", options: ["a⁸ cos(ax + π/2)", "a⁸ cos(ax + 2π)", "a⁸ cos(ax + 5π)", "a⁸ cos(ax + 3π)"], answer: 1 }, // Q31
      { text: "If y = 7x⁶ + 3x⁴ − 5x³ + 2, then which one is true", options: ["Y₅ = 0", "Y₆ = 0", "Y₇ = 0", "Y₄ = 0"], answer: 2 }, // Q32
      { text: "If y = vw then which is false", options: ["y₁ = vw₁ + v₁w", "y₂ = vw₂ + 2w₁v₁ + v₂w", "y₃ = vw₃ + 3v₂w₁ + v₃w", "y₄ = vw₄ + 4v₁w₃ + 6v₂w₂ + 4v₃w₁ + v₄w"], answer: 2 }, // Q33
      { text: "If y = e^{3x} then (d²y/dx²)(d²x/dy²) =", options: ["1", "e^{−3x}", "3e^{−3x}", "−3e^{−3x}"], answer: 3 }, // Q34
      { text: "If y/x = tan⁻¹(x/y), then dy/dx = ?", options: ["x/y", "y/x", "xy", "1/(xy)"], answer: 1 }, // Q35
      { text: "If y = sin⁻¹x + sin⁻¹√(1 − x²) then dy/dx =", options: ["2/√(1−x²)", "π/2", "0", "None of these"], answer: 2 }, // Q36
      { text: "d/dx ln x^x = ?", options: ["ln x + 1", "(ln x)^x", "x^x · ln x", "x^x ln(ex)"], answer: 0 }, // Q37
      { text: "The Maclaurin series expansion of e^x is", options: ["1 + x − x²/2 + x³/3 − ...", "1 − x − x²/2 − x³/3 − ...", "1 + x + x²/2! + x³/3! + ...", "None of these"], answer: 2 }, // Q39
      { text: "d/dx ln(lnx) = ?", options: ["1/x", "1/(x ln a)", "1/(x ln x)", "1/ln x"], answer: 2 }, // Q40
      { text: "The minimum value of the function y = x³ − 3x² is", options: ["y(1) = −13", "y(2) = −4", "y(2) = 4", "y(3) = 0"], answer: 1 }, // Q41
      { text: "d/dx cos⁻¹3x = ?", options: ["−1/√(1−9x²)", "1/√(1−9x²)", "3/√(1−9x²)", "−3/√(1−9x²)"], answer: 3 }, // Q42
      { text: "d/dx cosech⁻¹x = ?", options: ["1/(x√(1+x²))", "1/(1−x²)", "−1/√(1+x²)", "−1/(x√(1+x²))"], answer: 3 }, // Q43
      { text: "A rectangle is of perimeter 176m. What will be its maximum area?", options: ["1936m²", "1854m²", "2110m²", "1836m²"], answer: 0 }, // Q44
      { text: "If y = sec⁻¹((x+1)/(x−1)) + sin⁻¹((x−1)/(x+1)) then dy/dx = ?", options: ["1", "0", "(x+1)/(x−1)", "(x−1)/(x+1)"], answer: 1 }, // Q45
      { text: "The point on the curve y² = x, the tangent at which makes an angle of π/4 with x − axis is ______", options: ["(1/2, 1/4)", "(1/2, 1/2)", "(2, 4)", "(1/4, 1/2)"], answer: 3 }, // Q46
      { text: "y = |cosx| is not differentiable for all x ______", options: ["x = nπ/2", "x = (2n + 1)π/2", "x = nπ", "None of these"], answer: 1 }, // Q47
      { text: "If y = √(sinx + √(sinx + √(sinx + ... + ∞))) then dy/dx (2y − 1) = ?", options: ["sinx", "cosx", "secx", "cosecx"], answer: 1 }, // Q48
      { text: "The point of inflexion on the curve a²y = (x − b)³ is ______", options: ["(a, 0)", "(b, 0)", "(a, b)", "(1, a)"], answer: 1 }, // Q49
      { text: "Derivative of e^(2x)/(x+1) w.r.t x is:", options: ["e^(2x)(2x+1)/(x+1)", "2e^(2x)(x+1/2)/(x+1)²", "e^(2x)(x+1/2)/(x+1)²", "None of these"], answer: 1 }, // Q50
      { text: "What is the value of dy/dx if y = uv⁸¹ and given that u'(x) = 1/v⁸¹, v'(x) = 1/v⁸⁰", options: ["81v + 1", "80u + 1", "81u + 1", "80v + 1"], answer: 2 }, // Q51
      { text: "The derivative of y = 9∜(x⁷) + 1/√(x^(3/2)) is:", options: ["(64/4)x^(3/4) + 3/(4x^(7/4))", "(63/4)x^(3/4) + 3/(4x^(7/4))", "(63/4)x^(3/4) − 3/(4x^(7/4))", "None of these"], answer: 2 }, // Q52
      { text: "If f(x) = 5x⁴ + 2x³ + 16x, then f''(x) + ?", options: ["60x² + 12x", "120x + 12", "120", "20x³ + 6x² + 16"], answer: 0 }, // Q53 — KEY CORRECTION: published key says B (120x+12), which is f'''(x); printed stem asks f''(x) = 60x^2+12x (A).
      { text: "d/dx sec²x = ?", options: ["sec²x tan²x", "2secx", "2sec²x tanx", "None of these"], answer: 2 }, // Q54
      { text: "If y = e^(ix) then y₂ = ?", options: ["y₁", "y", "−y", "None of these"], answer: 2 }, // Q55
      { text: "y = cosx for the interval (0, π/2) is:", options: ["Increasing", "Decreasing", "Constant", "None of these"], answer: 1 }, // Q56
      { text: "If y = θ^(tanθ) then dy/dθ = ?", options: ["θ^(tanθ)(1/cos²θ + tanθ/θ)", "θ^(tanθ)(lnθcos²θ + tanθ/θ)", "θ^(tanθ)((lnθ)/cos²θ + tanθ/θ)", "θ^(tanθ)((lnθ)/cos²θ + θ/tanθ)"], answer: 2 }, // Q57
      { text: "Point of inflexion of y = 100 + x³ is:", options: ["(100, 100)", "(100, 0)", "(0, 100)", "(0, 0)"], answer: 2 }, // Q58
      { text: "If y = tan(ptan⁻¹x) then (1 + x²)y₁ = ?", options: ["(1 + y²)", "(1 − y²)", "1/(p(1+y²))", "p(1 + y²)"], answer: 3 }, // Q59
      { text: "d/dx sec2x = ?", options: ["2sec2x tan2x", "2sec2x tan²x", "2secx tanx", "sec2x tan2x"], answer: 0 }, // Q61
      { text: "If y = ln x, then y₄ = ?", options: ["−3/x⁴", "−6/x⁴", "−5/x⁴", "4/x⁴"], answer: 1 }, // Q62
      { text: "If f(2) = 4 and f'(2) = 4 then lim x→2 (x f(2) − 2f(x))/(x−2) = ?", options: ["2", "−2", "−4", "3"], answer: 2 }, // Q63
      { text: "Derivative of sec⁻¹(1/(2x²−1)) w.r.t √(1−x²) at x = 1/2 is ______", options: ["4", "−4", "0", "1/2"], answer: 0 }, // Q64
      { text: "If g(x) is inverse of f(x) and f'(x) = 1/(1+x²) then g'(x) = ?", options: ["1 + x²", "1 + g(x)", "1 + {g(x)}²", "None of these"], answer: 2 }, // Q65
      { text: "Differentiating (x − 1)(x + 2)² w.r.t x gives:", options: ["2x(x − 3)", "3x(x − 2)", "2x(x + 3)", "3x(x + 2)"], answer: 3 }, // Q66
      { text: "If y = e^(xy) then dy/dx = ?", options: ["y²/(1+xy)", "y²", "y²/(1−y²)", "y²/(1−xy)"], answer: 3 }, // Q67
      { text: "d/dx sin⁻¹√(1−x²) = ", options: ["1/(x√(1−x²))", "−1/(x√(1−x²))", "−1/√(1−x²)", "None of these"], answer: 2 }, // Q68
      { text: "Derivative of (1 + x²)^(2/3) w.r.t (1 + x²)^(3/2) is", options: ["9/(4(1+x²)^(5/6))", "4/(9(1+x²)^(5/6))", "−4/(9(1+x²)^(6/5))", "None of these"], answer: 1 }, // Q69
      { text: "If f(x) = 1/(x+√x) then f'(1) = ?", options: ["−1/(x+√x)²", "0", "1", "−3/8"], answer: 3 }, // Q70
      { text: "If y = lnx², then y₂ = ?", options: ["−2/x", "2/x²", "2/x", "−2/x²"], answer: 3 }, // Q71
      { text: "If 7x³ − y = 5x − 2, then slope of tangent at x = 2 is:", options: ["0", "2", "79", "1"], answer: 2 }, // Q72
      { text: "d/dx (e^(5−2x)) = ?", options: ["e^(5−2x)", "−e^(5−2x)/2", "−2e^(5−2x)", "−e^(5−2x)"], answer: 2 }, // Q73
      { text: "If f(x) = √(x² − 2x + 1) then its derivative in the interval [0,2] is:", options: ["1", "-1", "0", "Does not exist"], answer: 3 }, // Q74
      { text: "If √x + √y = 1 then slope of tangent to the curve at (1/4, 1/4) is:", options: ["1", "2", "-1", "1/2"], answer: 2 }, // Q75
      { text: "d/dx cosec⁻¹(secx) =? where 'c' is a constant", options: ["1/(secx tanx)", "1", "−1/(secx tanx)", "−1"], answer: 3 }, // Q76
      { text: "Given S = 980t − 490t², the velocity at the instant t = 1/2 sec is", options: ["490cm", "490cm/sec", "-490cm/sec", "49cm/sec"], answer: 1 }, // Q77
      { text: "If f(y) = by³ then which of the following is true (I) d/dx f(y) = 3by (II) d/dx f(y) = 3by² (III) d/dx f(y) = 2y²", options: ["I only", "II only", "I & II only", "None of these"], answer: 3 }, // Q78
      { text: "If d/dx (3x³ + x) = d/dx (−3x² − 5),", options: ["1 or 2", "−1/3", "1 or −1/3", "All of these"], answer: 1 }, // Q79
      { text: "If y = 2/x then y + 1/2 d²y/dx² =?", options: ["(2+x)/x²", "(2+2x)/x²", "2(1+x²)/x³", "(x³−1)/2"], answer: 2 }, // Q80
      { text: "d/dx e^(e^x) =?", options: ["e^(2x)", "e^x e^(e^x)", "e^e", "1/(e^x)"], answer: 1 }, // Q81
      { text: "d/dx cos x° =?", options: ["sin x°", "x° sin x°", "(π/180) sin x°", "−(π/180) sin x°"], answer: 3 }, // Q82
      { text: "The point at which the curve y = x² − 4x + 3 has gradient −2 is?", options: ["(0,1)", "(1,0)", "(2,1)", "(-3,2)"], answer: 1 }, // Q83
      { text: "The function f(x) = sinx is ______ in the interval (−π/2, 0)", options: ["Increasing", "Decreasing", "Neither increasing nor decreasing", "None of these"], answer: 0 }, // Q84
      { text: "Minimum value of √(e^(x²) − 1) is:", options: ["1", "-1", "0", "2"], answer: 2 }, // Q85
      { text: "What is the derivative of tanh⁻¹(sinx)?", options: ["Sec²x", "Sec x", "Cosec²x", "−Cosec²x"], answer: 1 }, // Q86
      { text: "lim x→a (f(x)−f(a))/(x−a) =?", options: ["f(x)", "f(a)", "f'(x)", "f'(a)"], answer: 3 }, // Q87
      { text: "Derivative of y = sinhx² is", options: ["cosh x²", "2cosh x²", "−2xcosh x²", "2xcosh x²"], answer: 3 }, // Q88
      { text: "d/dx sin⁻¹(cos(π/2 − x)) =?", options: ["π/2", "cosx", "1", "−sinx"], answer: 2 }, // Q89
      { text: "If y = tan⁻¹x then f'(cot x) at x = π/2 is:", options: ["0", "-1", "π/2", "1"], answer: 3 }, // Q90
      { text: "For the curve y = 2x − x², x = 1 is a point of", options: ["Minima", "Maxima", "Inflexion", "None"], answer: 1 }, // Q91
      { text: "If dy = lnx dx and the slope at (x, y) is same as when it is parallel to x axis find x?", options: ["0", "1", "e", "none"], answer: 1 }, // Q92
      { text: "curve y = x²−8 has: I. maximum value II. Minimum value III. No extreme value", options: ["I only", "II only", "I and II only", "III only"], answer: 1 }, // Q93
      { text: "What is the derivative of 2t³ w.r.t 3t²?", options: ["1/t", "t²", "2t³", "T"], answer: 3 }, // Q95
      { text: "if y = sin2x, then which one is true?", options: ["Y = y''''", "Y = 16y''''", "Y = 8y''''", "Y'''' = 16y"], answer: 3 }, // Q96 — KEY CORRECTION: published key says B; y'''' = 16y for y = sin2x (D).
      { text: "What are two parts of 20, so that the sum of the square will be minimum?", options: ["10,5", "10,10", "18,2", "15,5"], answer: 1 }, // Q97 — KEY CORRECTION: published key says A (10,5), which does not sum to 20; (10,10) (B).
      { text: "If x = a(t+ sint); y = a(1 − cost) then dy/dx =?", options: ["Tan(t/2)", "cot(t/2)", "cosec(t/2)", "sec(t/2)"], answer: 0 }, // Q98 — KEY CORRECTION: published key says C; dy/dx = tan(t/2) (A).
      { text: "the minimum value of x² − 2x in interval [0,2]", options: ["1", "0", "-1", "-2"], answer: 2 }, // Q99 — KEY CORRECTION: published key says A (1); min is -1 at x = 1 (C).
      { text: "What is orders of the differential equation whose solution is x² + y² +2gx + 2fy + c = 0?", options: ["1", "2", "3", "4"], answer: 2 }, // Q100 — KEY CORRECTION: published key says B (2); three constants g, f, c -> order 3 (C).
      { text: "d/dx a^x =?", options: ["a^x/lna", "a^x lna", "a^x", "−a^x lna"], answer: 1 }, // Q101 — KEY CORRECTION: published key says C (a^x); d/dx a^x = a^x ln a (B).
      { text: "f(x + y) = f(x).f(y) f(5) = 2, f'(0) = 3 then f'(5)", options: ["15", "10", "6", "None"], answer: 2 }, // Q102
      { text: "d/dx e^(x⁻³)", options: ["e^(x⁻²)", "e^(x⁻³)(−3x⁻⁴)", "−3e^(x⁻³)/x⁴", "Both B & C"], answer: 3 }, // Q103 — KEY CORRECTION: published key says A; B and C are the same expression, so 'Both B & C' (D).
      { text: "X = at, y = at³ then dy/dx", options: ["3t²", "2/t", "5/t", "T"], answer: 0 }, // Q104
      { text: "e^x − sinx is the derivative of function then f(x) is", options: ["e^x + cosx", "e^x − cosx", "e^x + sinx", "none"], answer: 0 }, // Q105 — KEY CORRECTION: published key says B; d/dx(e^x+sinx) = e^x+cosx (A).
      { text: "d/dx (cos⁻¹x + sin⁻¹x) =?", options: ["π/2", "0", "-1", "4"], answer: 1 }, // Q106
      { text: "The derivative of sin⁻¹x", options: ["1/√(1+x²)", "1/√(1−x²)", "−1/√(1−x²)", "−1/√(1+x²)"], answer: 1 }, // Q107 — KEY CORRECTION: published key says A; d/dx sin^-1 x = 1/sqrt(1-x^2) (B).
      { text: "If 2x² + 2y² = a² then dy/dx is", options: ["−x/y", "y/x", "−y/x", "x/y"], answer: 0 }, // Q108 — KEY CORRECTION: published key says B (y/x); dy/dx = -x/y (A).
      { text: "d/dx e^(ln(lnsinx))", options: ["Tanx", "Cotx", "Sinx", "Cosecx"], answer: 1 }, // Q109
      { text: "d/dx was intended by", options: ["Cauchy", "Libienzy", "Newton", "None"], answer: 1 }, // Q110 — KEY CORRECTION: published key says A (Cauchy); nth derivative of a product is the Leibniz rule (B).
      { text: "If y = 1/x then y₁₀ at x = 1", options: ["10!", "11!", "-(10)!", "(-11)!"], answer: 0 }, // Q111 — KEY CORRECTION: published key says B (11!); y10 = 10! at x = 1 (A).
      { text: "d/dx (1 + 2x + (4x³)/2! + (8x³)/2! + …) = ?", options: ["e²ˣ", "2e²ˣ", "e²ˣ/2", "e²ˣ/4"], answer: 1 }, // Q112 — KEY CORRECTION: published key says D (e^(2x)/4); d/dx e^(2x) = 2e^(2x) (B). Series garbled as printed; transcribed literally.
      { text: "If we have a function f(x,y) = c, then we differentiate it using the method of:", options: ["Chain rule", "Product rule", "Newton's method", "Implicit differentiation"], answer: 3 }, // Q113 — KEY CORRECTION: published key says A (Chain rule); f(x,y) = c uses implicit differentiation (D).
      { text: "Differentiate sin2x w.r.t x", options: ["2cos2x", "2sin2x", "2(1-[sin²(x)])", "Both A & B"], answer: 0 }, // Q114 — KEY CORRECTION: published key says D (Both A & B); d/dx sin2x = 2cos2x only (A).
      { text: "If we throw a stone in a water we see ripples (in the form of circle). If the rate of change of circumference is 12π, what is the rate of change of area at the instant when radius is 3 cm?", options: ["60π", "54π", "28π", "36π"], answer: 3 }, // Q115 — KEY CORRECTION: published key says E, but the sheet has only 4 options; solved: dA/dt = 36pi (D).
      { text: "x² + y² = 5 then find dy/dx at (1,2)", options: ["1/2", "-1/2", "1/4", "-1/4"], answer: 1 }, // Q117 — KEY CORRECTION: published key says A (1/2); dy/dx = -x/y = -1/2 at (1,2) (B).
      { text: "Maclaurin Series of f(x) = e^-2x then x⁹ coefficient is", options: ["-512/9!", "512/9!", "256/9!", "128/9!"], answer: 0 }, // Q118 — KEY CORRECTION: published key says B (+512/9!); (-2)^9/9! = -512/9! (A).
      { text: "F (x,y) is possible through", options: ["Product rule", "Chain rule", "Quotient rule", "None"], answer: 1 }, // Q119
      { text: "Second derivative of e^(2x+1) at x = 1 is", options: ["e³", "2e³", "4e³", "5e³"], answer: 2 }, // Q121 — KEY CORRECTION: published key says B (2e^3); 2nd derivative is 4e^(2x+1) = 4e^3 at x = 1 (C).
      { text: "The derivative of secx² w.r.t 'x' is", options: ["sec²x", "2x·secx²·tanx²", "2x·sec²x·tan²x", "2·secx·tanx"], answer: 1 }, // Q122 — KEY CORRECTION: published key says D; 'secx^2' read as sec(x^2): 2x sec(x^2) tan(x^2) (B).
      { text: "The derivative of (x²+1)/x w.r.t 'x' is", options: ["2", "1+1/x", "1-1/x", "1-1/x²"], answer: 3 }, // Q123 — KEY CORRECTION: published key says C (1-1/x); (x^2+1)/x = x+1/x -> 1-1/x^2 (D).
      { text: "Find the derivative of 7x⁶+6x⁵+5x⁴", options: ["7x⁵+6x⁴+5x³", "13x⁶+11x⁵+9x⁴", "42x⁵+30x⁴+20x³", "6x⁵+5x⁴+4x³"], answer: 2 }, // Q124
      { text: "Find the fifth derivative of f(x) = e^ab", options: ["e^ab", "3x² e^ab", "0", "(ab)⁵ e^ab"], answer: 2 }, // Q125 — KEY CORRECTION: published key says B; f(x) = e^ab is constant in x, so the 5th derivative is 0 (C).
      { text: "d/dx e^(x³) = ?", options: ["e^(x³)", "3x²e^(x³)", "3x²e^(x²)", "x²e^(x³)"], answer: 1 }, // Q126 — KEY CORRECTION: published key says A (e^(x^3)); d/dx e^(x^3) = 3x^2 e^(x^3) (B).
      { text: "d/dx tan²x = ?", options: ["2tanx·sec²x", "2sec²(2x)", "tanx·sec²x", "2·tan²x·sec²x"], answer: 0 }, // Q127 — KEY CORRECTION: published key says C (tanx sec^2x); missing factor 2: 2tanx sec^2x (A).
      { text: "d/dx [f(x)·g(x)]²", options: ["[f(x)·g(x)]²", "[f(x)·g(x)]⁻¹", "2[f(x)·g(x)][f(x)·d/dx g(x) + g(x)·d/dx f(x)]", "[f(x)·d/dx g(x) + g(x)·d/dx f(x)]"], answer: 2 }, // Q128 — KEY CORRECTION: published key says A; d/dx [f.g]^2 = 2[f.g][f.g' + g.f'] (C).
      { text: "The derivative of function y = cosx is?", options: ["sinx", "-tanx", "-sinx", "cosx"], answer: 2 }, // Q130 — KEY CORRECTION: published key says B (-tanx); d/dx cosx = -sinx (C).
      { text: "If y = aˣ, then y′ = ?", options: ["aˣ", "aˣ·lna", "aˣ·lnx", "none of these"], answer: 1 }, // Q131
      { text: "d/dx √x = ?", options: ["2/√x", "1/2√x", "1/√x", "2√x"], answer: 1 }, // Q132 — KEY CORRECTION: published key says A (2/sqrt x); d/dx sqrt x = 1/(2 sqrt x) (B).
      { text: "If y = ln x³, then (dy/dx) at x=3 = ?", options: ["1", "2", "3", "0"], answer: 0 }, // Q133 — KEY CORRECTION: published key says D (0); y = ln x^3 -> dy/dx = 3/x = 1 at x = 3 (A).
      { text: "If y = e^(3x) + 2x + 1, then dy/dx = ?", options: ["e^(3x) + 2", "2e^(3x) − 2", "e^(3x) + 1", "3e^(3x) + 2"], answer: 3 }, // Q134 — KEY CORRECTION: published key says B; dy/dx = 3e^(3x) + 2 (D).
      { text: "If f(x) = 5x⁴ + 2x³ + 4, then f′(3) = ?", options: ["495", "594", "520", "420"], answer: 1 }, // Q135 — KEY CORRECTION: published key says C (520); f'(3) = 540 + 54 = 594 (B).
      { text: "If y = tanx, then its derivative is?", options: ["cosec²x", "sin²x", "sec²x", "tanx"], answer: 2 }, // Q136 — KEY CORRECTION: published key says B (sin^2x); d/dx tanx = sec^2x (C).
      { text: "If cosec²x, then d²y/dx² is?", options: ["2·sin²x·cosec²x", "2·cosec²x(1+3cot²x)", "2·cosec²x·cot²x", "-2·cosec²x·cotx"], answer: 1 }, // Q137 — KEY CORRECTION: published key says A; y = cosec^2x implied by the stem; d2y/dx2 = 2cosec^2x(1+3cot^2x) (B).
      { text: "If y = e^(sin2x), then y′ = ?", options: ["2·cos2x·e^(sin2x)", "e^(cosx)·sinx", "e^(cosx)·cosx", "e^(sinx)"], answer: 0 }, // Q138 — KEY CORRECTION: published key says D; y' = 2cos2x e^(sin2x) (A).
      { text: "y = ln(1/x), then d²y/dx² = ?", options: ["3x/4", "3/x⁴", "3x⁴", "1/x²"], answer: 3 }, // Q139 — KEY CORRECTION: published key says C (3x^4); y = ln(1/x) -> y'' = 1/x^2 (D).
      { text: "If e^y = x^x then dy/dx is?", options: ["lnx − 1", "lnx", "1 + lnx", "x·lnx"], answer: 2 }, // Q140 — KEY CORRECTION: published key says A (lnx - 1); y = x lnx -> dy/dx = 1 + lnx (C).
      { text: "Find f′(x), if f(x) = sin³x", options: ["3sin²x·cosx", "3sin²x·cos²x", "3·sinx·cosx", "1/2 sin²x·cos²x"], answer: 0 }, // Q141 — KEY CORRECTION: published key says B; d/dx sin^3x = 3sin^2x cosx (A).
      { text: "The derivative of cos²3x", options: ["-6cos3x·sin3x", "6cos3x·sinx", "-2cos3x·sinx", "None"], answer: 0 }, // Q143 — KEY NOTE: same stem as Q129 in this sheet, but here option (a) is the correct derivative (-6cos3x sin3x); keyed A is correct. Q129 dropped.
      { text: "If y = lnx, then y′′′ = ?", options: ["-2/x²", "-3/x³", "3/x²", "2/x³"], answer: 3 }, // Q145
      { text: "If y = e^(ax), then fourth derivative is?", options: ["a·e^(ax)", "e^(ax)", "a²·e^(ax)", "a⁴·e^(ax)"], answer: 3 }, // Q146
    ],
  },
  {
    subject: "maths", chapter: 15, sourceLabel: LABEL,
    questions: [
      { text: "The parametric equation of a circle with radius 'a' are", options: ["x = acosθ, y = asinθ", "x = rcosθ, y = rsinθ", "x = rcosθ, y = rcosθ", "x = rtanθ, y = rsecθ"], answer: 0 }, // Q144 — KEY CORRECTION: published key says D; circle of radius 'a': x = a cos th, y = a sin th (A).
    ],
  },
];
