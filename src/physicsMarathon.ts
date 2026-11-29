// Physics Marathon — 262 real MCQs transcribed 29 Nov 2026 from Bilal Zia's
// "Physics Marathon 02" slides (Physics Ka Manjan), supplied by the user.
// One question per 2 PDF pages (odd = question, even = question + answer key);
// 9 even pages skipped — 1 blank (p2) + 8 worked examples, not MCQs.
// Source typos preserved as printed (e.g. Q43 A=B=R/4, Q69 C=D, Q154 A=D=8 μF,
// Q259 A=D=5 days, Q186 option C "photon" for proton).
// Q117 CORRECTED: the slide key says C (4E), but E ∝ A²/T² — doubling both amplitude
// and time period leaves the total energy unchanged, so the answer is (d) E.
// Placement: attachPhysicsMarathonQuestions() in firebase.ts attaches each chapter's
// questions to Test 1 of that chapter in ALL THREE Physics classes (Bilal, Rashid,
// Ronald), following the attachStarterPackQuestions() pattern exactly: single-field
// queries, idempotent, skips a test that already has questions, updates
// questionCount + minutes on the test doc. Chapters 1, 17, 25, 26 have no
// marathon questions (Measurements, Optics, Solids, Revision).

import type { RealQuestion } from "./data";

export type PhysicsMarathonChapter = {
  chapter: number; // 1-26, PHYSICS_CHAPTERS index in data.ts
  label: string;
  questions: RealQuestion[];
};

export const PHYSICS_MARATHON_CHAPTERS: PhysicsMarathonChapter[] = [
  { chapter: 2, label: "Ch.2 Vectors", questions: [
      { text: "If two vectors 2i + 3j + 3k and 4i + 6j + Ak are parallel to each other then the value of A is:", options: ["2", "6", "3", "4"], answer: 1 }, // Q1 (p4)
      { text: "Unit vector parallel to the resultant of vector 8i and 8j will be", options: ["(24i + 5j)/13", "(12i + 5j)/13", "(6i + 5j)/13", "None of these"], answer: 3 }, // Q2 (p6)
      { text: "A vector is represented by 31 + j + 2K. Its length in XY plane is:", options: ["2", "√14", "√10", "√5"], answer: 2 }, // Q3 (p8)
      { text: "If vector i-3j+5k and i-3j-ak are equal vectors then the value of a is", options: ["4", "5", "-4", "-5"], answer: 3 }, // Q4 (p10)
      { text: "Find the vector that must be added to the vector i - 3j + 2k and 3i + 6j - 7k, so that the resultant vector is a unit vector along the Y-axis.", options: ["-4i - 2j + 5k", "-4i + 2j + 5k", "4i - 2j + 5k", "-4i - 2j - 5k"], answer: 0 }, // Q5 (p12)
      { text: "Two forces, each of magnitude 1 N, acting on a body have a resultant 1 N. The angle between them is:", options: ["30°", "60°", "90°", "120°"], answer: 3 }, // Q7 (p16)
      { text: "Find the resultant of three vectors OA, OB, and OC shown in the follo figure (Radius of the circle is R):", options: ["2R", "R(1+√2)", "R√2", "R(√2-1)"], answer: 1 }, // Q9 (p20)
      { text: "The angle between the vector 2i + 3j and the x-axis is:", options: ["tan^-1(3/2)", "tan^-1(2/3)", "sin^-1(2/3)", "cos^-1(2/3)"], answer: 0 }, // Q10 (p22)
      { text: "The angle between the vector 2i + 3j and the y-axis is:", options: ["tan^-1(3/2)", "tan^-1(2/3)", "sin^-1(2/3)", "cos^-1(2/3)"], answer: 1 }, // Q11 (p24)
      { text: "Two vectors A and B have magnitude 3 each A x B = -5k + 2i. Find the angle between A and B", options: ["cos^-1(√29/9)", "tan^-1(-5/2)", "sin^-1(2/3)", "sin^-1(√29/9)"], answer: 3 }, // Q12 (p26)
      { text: "If |A · B| = √3 |A x B| then angle between A and B is:", options: ["45°", "30°", "90°", "60°"], answer: 1 }, // Q13 (p28)
      { text: "If |A x B| = √3 A · B then the value of |A + B| is", options: ["(A^2 + B^2 + AB)^1/2", "(A^2 + B^2 + AB/√3)^1/2", "(A^2 + B^2 + √3AB)^1/2", "A + B"], answer: 0 }, // Q14 (p30)
      { text: "The scalar product of two vectors is 2√3 and the magnitude of their vector product is 2. The angle between them is:", options: ["30°", "45°", "60°", "90°"], answer: 0 }, // Q15 (p32)
    ],
  },
  { chapter: 3, label: "Ch.3 Kinematics (Motion 1D)", questions: [
      { text: "A man walks from A to C, C to D and D to B (as shown in figure). The magnitude of displacement of man is 10 m. The total distance travelled by the man is:", options: ["10m", "12m", "7m", "2m"], answer: 1 }, // Q6 (p14)
      { text: "A particle is displaced 3m towards east, then 4m towards north, and then 5m in the vertical direction. Its displacement from the initial position is:", options: ["5 m", "5√2 m", "10 m", "12 m"], answer: 1 }, // Q8 (p18)
      { text: "Four cars A, B, C and D are moving on a levelled, straight road. Th distance time graphs are shown in the figure below. Which of the foll is the correct statement regarding the motion of these cars? | Distance d Time (t)", options: ["Car A is faster than car D", "Car B is slowest", "Car C is faster than car D", "Car C is slowest"], answer: 1 }, // Q17 (p36)
      { text: "A car travel from X to Y and then from Y to Z, as shown [X to Y = 40 km, Y to Z = 30 km]. If it takes 1 hour to move from X to Y and 1 hour from Y to Z then which of following are correct magnitude of displacement, average speed and average velocity", options: ["Displacement 50 km, Av. Speed 35 km/h, Av. Velocity 35 km/h", "Displacement 70 km, Av. Speed 35 km/h, Av. Velocity 25 km/h", "Displacement 50 km, Av. Speed 35 km/h, Av. Velocity 25 km/h", "Displacement 70 km, Av. Speed 70 km/h, Av. Velocity 50 km/h"], answer: 2 }, // Q21 (p44)
      { text: "A body is dropped from certain height and fall freely. Its velocity after 5 seconds will be:", options: ["0.4 m/s", "0.49 m/s", "4.9 m/s", "49 m/s"], answer: 3 }, // Q27 (p56)
      { text: "A body covers displacement of 10 m towards North and returns ba initial point by covering 10 m towards South, its total displacement is:", options: ["20 m North", "10 m South", "0 m along North-south", "Om"], answer: 2 }, // Q28 (p58)
      { text: "A particle velocity changes from (2i - 3j) ms^-1 to (3i - 2j) ms^-1 in 2 s. If its mass is 1 kg, the acceleration (ms^-2) is", options: ["-(i + j)", "(i + j)/2", "zero", "(i - j)/2"], answer: 1 }, // Q34 (p70)
      { text: "A stone of mass 2.0 kg is dropped from a rest position 5.0 m above ground. What is its velocity at a height of 3.0 m above the ground?", options: ["12.5 m/s", "9.3 m/s", "6.3 m/s", "16.0 m/s"], answer: 2 }, // Q37 (p76)
      { text: "A car is moving with a particular velocity, which has been measured each second and data is recorded as per table below: [Velocity (ms^-1): 0, 2, 4, 6, 8 at Time (s): 0, 1, 2, 3, 4] Calculate the acceleration of the car?", options: ["1 ms^-2", "2 ms^-2", "4 ms^-2", "6 ms^-2"], answer: 1 }, // Q42 (p86)
      { text: "The three initial and final position of a man on the X-axis are given as (i) (—8 m, 7m) (ii) (7m, — 3m) (ili) (— 7m, 3m) Which pair gives the negative displacement?", options: ["(i)", "(ii)", "(iii)", "(i) and (iii)"], answer: 1 }, // Q66 (p134)
    ],
  },
  { chapter: 4, label: "Ch.4 Projectile Motion (2D Motion)", questions: [
      { text: "An aero-plane flying at 490 m above ground level at a horizontal speed of 100 m/s, releases a block. How far on the ground will it strike?", options: ["2 km", "1 km", "0.1 km", "8 km"], answer: 1 }, // Q19 (p40)
      { text: "A projectile is thrown at 45°, its range is 90 m what is its initial velocity?", options: ["10 ms^-1", "50 ms^-1", "30 ms^-1", "90 ms^-1"], answer: 2 }, // Q22 (p46)
      { text: "A projectile is launched, its velocity is maximum at:", options: ["Point of projection", "Highest point", "Between launching and highest point _", "All points"], answer: 0 }, // Q30 (p62)
      { text: "For angle of projection of particle (45° - 6) and (45° + 6), the horiz ranges described by the projectile are in the ratio", options: ["1:3", "2:1", "1:2", "1:1"], answer: 2 }, // Q31 (p64)
      { text: "A baseball is hit straight up and is caught by the catcher 2.0 s later. maximum height of the ball during this interval is:", options: ["4.9m", "7.4m", "9.8m", "12.6"], answer: 0 }, // Q32 (p66)
      { text: "A body is projected from the ground with a velocity v = (3i + 10j) ms^-1. The maximum height attained and the range of the body respectively are (take g = 10 ms^-2)", options: ["5 m and 6 m", "3 m and 10 m", "6 m and 5 m", "3 m and 5 m"], answer: 0 }, // Q33 (p68)
      { text: "Three balls of same masses are projected with equal speeds at angle 15°, 45°, 75°, and their ranges are respectively R,, R, and R., then", options: ["R, > Ry > R", "R. < Ry <R,", "R;, =R,=R,", "R, =R,<R,"], answer: 3 }, // Q35 (p72)
      { text: "The range of the projectile depends upon the velocity of the projec and the angle of the projection i.e. 45°. For a fixed velocity, when the a of projection is larger than 45°. Which of the following is correct?", options: ["Both the height and range attained by the projectile will be less", "Both the height and range attained by the projectile will be more", "The height attained by the projectile will be less but the range is more", "The height attained by the projectile will be more but the range is less"], answer: 3 }, // Q36 (p74)
      { text: "If the range of projectile be R then its K.E is minimum after covering (from start) a horizontal distance equal to:", options: ["R/4", "R/4", "R/2", "R"], answer: 2 }, // Q43 (p88)
      { text: "At the uppermost point of a projectile its velocity and acceleration at an angle of:", options: ["180°", "90°", "60°", "45°"], answer: 1 }, // Q63 (p128)
    ],
  },
  { chapter: 5, label: "Ch.5 Work, Power, Energy", questions: [
      { text: "An engine exerts a force F = (20i - 3j + 5k) N and moves with velocity v = (6i + 20j - 3k) ms^-1. The power of the engine (in watt) is", options: ["45", "75", "20", "10"], answer: 0 }, // Q39 (p80)
      { text: "A boy holds a 40 N weight at arm’s length for 10 s. His arm is 1.5m above the ground. The work done by the force of the boy on the weigh while he is holding it is:", options: ["0J", "6.1 J", "40 J", "60 J"], answer: 0 }, // Q40 (p82)
      { text: "A uniform force of (3i + j) N acts on a particle of mass 2 kg. Hence, the particle is displaced from position (2i + k) m to position (4i + 3j - k) m. The work done by the force on the particle is", options: ["9 J", "6 J", "13 J", "15 J"], answer: 0 }, // Q41 (p84)
      { text: "One watt is equal to", options: ["One kilowatt per second", "One kilo joule per second", "One joule per second", "One joule per minute"], answer: 2 }, // Q47 (p96)
      { text: "Work done will be zero if angle between force and displacement is:", options: ["0°", "270°", "60°", "360°"], answer: 1 }, // Q48 (p98)
      { text: "Potential energy per unit volume is given by", options: ["mgh", "gh", "mgh/ρ", "ρgh"], answer: 3 }, // Q49 (p100)
      { text: "For the path PQR in a conservative force field, the amounts of work done in carrying a body from P to Q and from Q toR are 5J and 2J, respectively. The work done in carrying the body from P to R will be P QO R", options: ["7J", "3J", "√215", "zero"], answer: 1 }, // Q50 (p102)
      { text: "At which angle work done equal to half of its maximum value", options: ["30°", "60°", "45°", "90°"], answer: 1 }, // Q51 (p104)
      { text: "The kinetic energy of a body becomes double its initial value. The n momentum of the body will be:", options: ["2 times", "4 times", "√2 times", "Unchanged"], answer: 2 }, // Q52 (p106)
      { text: "For an object of mass m falling freely from height h, under acceleration due to gravity g. If v is the velocity of the object at a given instant, then during the course of its fall, for all points, which of the expression given below is correct?", options: ["mgh > (1/2)mv^2", "mgh < (1/2)mv^2", "mgh = (1/2)mv^2", "mgh + (1/2)mv^2 = constant"], answer: 3 }, // Q55 (p112)
      { text: "If W1, W2 and W3 represent the work done in moving a particle (of mass m) from A to B along three different paths 1, 2 and 3 respectively in the gravitational field, then: [figure: three paths 1, 2 and 3 from A to B]", options: ["W1 = W2 = W3", "W1 < W2 < W3", "W1 > W2 > W3", "W2 = W3 = W1"], answer: 0 }, // Q56 (p114)
      { text: "If the speed of a vehicle is increased by 1 ms, its kinetic energy is doubled, then original speed of the vehicle is", options: ["(/2 + 1) ms", "2/2 -1) ms", "yf 2 + 1) ms", "√2(√2 + l)ms-"], answer: 0 }, // Q57 (p116)
      { text: "100 Joules work has been done by an agency in 10 second. What is: power of agency?", options: ["1000 watt", "10 watt", "100 watt", "0.10 watt"], answer: 1 }, // Q58 (p118)
      { text: "What is the mathematical expression for the K.E of a body a mass m moving with speed v", options: ["2mv^2", "(1/2)m/v^2", "(1/2)v^2/m", "(1/2)m(v.v)"], answer: 3 }, // Q59 (p120)
      { text: "If the linear momentum is increased by 50%, then kinet energy will be increased by", options: ["50 %", "100 % ‘", "125% ‘", "25%"], answer: 2 }, // Q60 (p122)
      { text: "Work done will be (√3/2) Wmax if angle between force and displacement is:", options: ["30°", "270°", "60°", "360°"], answer: 0 }, // Q61 (p124)
      { text: "One kilowatt hour is equal to:", options: ["36x10^6 J", "36x10^-6 J", "3.6x10^5 J", "36x10^5 J"], answer: 3 }, // Q62 (p126)
      { text: "In which of the following cases, the potential energy is defined?", options: ["Both conservative and non-conservative forces", "Conservative force only", "Non-conservative force only", "Neither conservative non-conservative forces"], answer: 1 }, // Q65 (p132)
      { text: "A body is thrown vertically upward with velocity 50 m/s when its velocity becomes 10 m/s. Percentage of its K.E which changed into P.E is", options: ["80%", "95%", "90%", "96%"], answer: 3 }, // Q67 (p136)
      { text: "The amount of work done in stretching a spring from a stretched length « cm to a stretched length of 20 cm is:", options: ["Equal to work done in stretching it from 20 cm to 30 cm", "Less than the work done in stretching it from 20 cm to 30 cm", "More than the work done in stretching it from 20 cm to 30 cm", "Equal to the work done in stretching it from 0 cm to 10 cm"], answer: 1 }, // Q68 (p138)
    ],
  },
  { chapter: 6, label: "Ch.6 Dynamics", questions: [
      { text: "A force of 50 dynes is acting on a body of mass 5 gm which is at rest an interval of 3 sec. then impulse is", options: ["0.16 x 10^3 Ns", "1.5x 10^3 Ns", "0.98 x 10^3 Ns", "2.5x 10^3 Ns"], answer: 1 }, // Q16 (p34)
      { text: "A bullet of mass m moving with a velocity v is fired into large wooden block of mass M, if the bullet remains embedded in the wooden block, the velocity of the system (with which it will move) will be:", options: ["M/(M+m) v", "m/(M+m) v", "M/(M-m) v", "m/(M-m) v"], answer: 1 }, // Q18 (p38)
      { text: "A cyclist comes to a skidding stop in 10m. During this process, the opposing force on the cycle due to the road is 200 N. How much work d the road do on the cycle?", options: ["-1800 J", "-2000 J", "2000 J", "1900 J"], answer: 1 }, // Q20 (p42)
      { text: "If two object of equal masses ‘m’ are moving towards each other w the same speed ‘v’ then what will be the total final momentum after el head-on collision?", options: ["-mv kg/s", "2 mv kg/s", "mv kg m/s", "0 kg m/s"], answer: 3 }, // Q23 (p48)
      { text: "In an elastic collision of two particles the following is conserved?", options: ["Speed of each particle", "Kinetic energy of each pa", "Total kinetic energy of both the particles", "Momentum of each particle NT"], answer: 2 }, // Q24 (p50)
      { text: "A fireman wants to slide down a rope. The breaking load of the rope is 3/4 the of the weight of the man. With what acceleration should the fireman slide down? (acceleration due to gravity is 'g')", options: ["g", "g/4", "3g/4", "0"], answer: 1 }, // Q26 (p54)
      { text: "In Newton’s first law of motion which quantity remains constant:", options: ["Velocity", "Angular displacement", "Amplitude", "Amount of work"], answer: 0 }, // Q29 (p60)
      { text: "Newton-second unit of:", options: ["Work", "Power", "Impulse", "None"], answer: 2 }, // Q38 (p78)
      { text: "Which of the following is incorrect?", options: ["Reaction force on a body is always balanced by the action force", "Reaction and action forces are always equal", "Action and reaction forces never acts on the same body", "Newton’s 3rd law is always valid in all situation (Inertial Frames)"], answer: 0 }, // Q54 (p110)
      { text: "The force acts on body of mass 3 kg for 1 second such that its veloci changes from 4 ms to 10 mst. The change in momentum of the body i_.", options: ["42 kg ms^-1", "2 kg ms^-1 lB,", "18 kg ms^-1", "11 kg ms^-1"], answer: 2 }, // Q64 (p130)
    ],
  },
  { chapter: 7, label: "Ch.7 Circular Motion", questions: [
      { text: "A body is revolving with a uniform speed v in a circle of radius r. The angular acceleration of the body is", options: ["v/r", "Zero", "v^2/r along the radius and towards the center", "v^2/r along the radius and towards the center"], answer: 1 }, // Q69 (p140)
      { text: "The angular momentum ofa particle changes from 0 to 720 J sin 4 The magnitude of torque is:", options: ["2880 Nm", "180 Nm", "360Nm", "1440Nm"], answer: 1 }, // Q70 (p142)
      { text: "Angle between centripetal acceleration and angular acceleration is", options: ["0°", "90°", "180°", "45°"], answer: 1 }, // Q71 (p144)
      { text: "A point on the rim of a wheel 4 m in diameter has a velocity of 1600 cms^-1. The angular velocity of the wheel is", options: ["2 rads^-1", "6 rads^-1", "4 rads^-1", "8 rads^-1"], answer: 3 }, // Q72 (p146)
      { text: "A body of mass 5 kg is moving in a circle of radius 1 m with an angu velocity of 2 rad/sec. The centripetal force acting on the body is", options: ["20N", "10N", "5N", "15 N"], answer: 0 }, // Q73 (p148)
      { text: "Angle 5 radian is equal to", options: ["286.5°", "573°", "57.3°", "5730°"], answer: 0 }, // Q74 (p150)
      { text: "A wheel is rotating at 900 r.p.m, about its axis. When power is cut off it comes to rest in 1 minute. The angular retardation in rad s^-2 is:", options: ["π/2", "π/4", "π/6", "π/8"], answer: 0 }, // Q75 (p152)
      { text: "A fan makes 2400 rpm. If after it is switched off, it comes to rest in 10s, then find the number of times it will rotate before it comes to rest after it is switched off.", options: ["400", "100", "200", "50"], answer: 2 }, // Q76 (p154)
    ],
  },
  { chapter: 8, label: "Ch.8 Gravitation", questions: [
      { text: "A man starts walking from a point on the surface of earth (assume c smooth) and reaches diagonally opposite point. What is the work don gravitational force on him?", options: ["Zero", "Positive", "Negative", "Nothing can be said"], answer: 0 }, // Q53 (p108)
    ],
  },
  { chapter: 9, label: "Ch.9 Oscillations", questions: [
      { text: "If the period of oscillation of mass (M) suspended from a spring is 1 then the period of mass (16M) will be:", options: ["1s", "2s", "3s", "4s"], answer: 3 }, // Q98 (p198)
      { text: "An oscillation is called simple harmonic motion when:", options: ["Acceleration is directly proportional to -x", "Acceleration is directly proportional to x", "Acceleration is directly proportional to v", "Acceleration is inversely proportional to -x"], answer: 0 }, // Q104 (p210)
      { text: "Which of the following statement is true for a simple harmonic oscillator?", options: ["K.E is maximum when x is maximum", "P.E is minimum when x is maximum", "K.E is maximum when x is minimum", "P.E is maximum when x is minimum"], answer: 2 }, // Q106 (p214)
      { text: "A simple pendulum is vibrating in an evacuated chamber. It will oscillate with", options: ["Constant amplitude", "Increasing amplitude", "Decreasing amplitude", "First increasing amplitude and then decreasing amplitude"], answer: 0 }, // Q112 (p226)
      { text: "A particle executes SHM on a line 8 cm long. Its kinetic energy and potential energy will be equal when its distan from the mean position is", options: ["4cm", "2.cm", "2√2cm", "J2cm"], answer: 2 }, // Q115 (p232)
      { text: "A particle starts SHM from the mean position. Its amplitude is A and total energy E. At one instant, its kinetic energy is 3E/4. Its displacement at that instant is", options: ["A/√2", "A/2", "√3A/2", "zero"], answer: 1 }, // Q116 (p234)
      { text: "The total energy of a vibrating particle in SHM is E. If its amplitude and time period are doubled, its total energy will be", options: ["16E", "8E", "4E", "E"], answer: 3 }, // Q117 (p236) CORRECTED: slide key said C (4E); E ∝ A²/T² so doubling A and T leaves E unchanged
      { text: "The angular frequency and the frequency of a SHM are related as:", options: ["f= 2T1%w", "w= 211f", "f=2-mw 2", "f=— W"], answer: 1 }, // Q119 (p240)
      { text: "The length of a simple pendulum is increased four times its initial value, its time period with respect to its previous value will", options: ["become twice", "not be different", "be halved", "be √2 times"], answer: 0 }, // Q121 (p244)
      { text: "In simple pendulum, the relation between T and g by", options: ["Tag", "Tag?", "T?agl", "Ta- g"], answer: 2 }, // Q122 (p246)
      { text: "A particle of mass 3 kg, attached to a spring with force constant 48 N/m execute simple harmonic motion on a frictionless horizontal surface. The time period of oscillation of the particle, in seconds is?", options: ["π/4", "π/2", "2π", "8π"], answer: 1 }, // Q123 (p248)
    ],
  },
  { chapter: 10, label: "Ch.10 Waves", questions: [
      { text: "Let f be the frequency, v the speed, and T the period of a sinusoidal trave wave. The correct relationship is", options: ["f=v+T", "f=T/v", "f=v/T", "f=1/T"], answer: 3 }, // Q91 (p184)
      { text: "The third harmonic in an open organ pipe is known as", options: ["Fundamental frequency", "Third overtone", "Second overtone", "First overtone"], answer: 2 }, // Q93 (p188)
      { text: "Consider a stretched string under tension and fixed at both ends. If the tension is doubled and the cross-sectional area halves, then the frequency becomes:", options: ["Twice", "Four times", "Half", "√2 times"], answer: 0 }, // Q94 (p190)
      { text: "There is no transmission of energy in", options: ["Electromagnetic waves", "Simple harmonic motion", "Longitudinal waves", "Stationary waves"], answer: 3 }, // Q96 (p194)
      { text: "Ripple tank is used to study features of", options: ["Particle", "Wave", "Light", "Solid"], answer: 1 }, // Q97 (p196)
      { text: "The fundamental frequency of a closed organ pipe of length 20 cm is equal to the second overtone of an organ pipe open at both the ends. The length of organ pipe open at both the ends is", options: ["80 cm", "100 cm", "120 cm", "140 cm"], answer: 2 }, // Q99 (p200)
      { text: "A stretched string vibrates with a fundamental frequency of 100 Hz. The frequency of second harmonic is ______", options: ["50.0 Hz", "100 Hz", "200 Hz", "400 Hz"], answer: 2 }, // Q100 (p202)
      { text: "A closed pipe and an open pipe of same length produce 2 beats, when they are set into vibration simultaneously in their fundamental mode. If the length of the open pipe is halved and that of closed pipe is doubled, and if they are vibrating in the fundamental mode, then the number of beats produced is:", options: ["4", "7", "2", "8"], answer: 1 }, // Q101 (p204)
      { text: "If a wave travelling at a speed of 130 m/s has a wavelength of 5 m. Thel out the frequency of the wave?", options: ["650 Hz", "3.8 x 10*%2 Hz", "20 Hz", "26 Hz"], answer: 3 }, // Q102 (p206)
      { text: "Path difference for the destructive interference can be written as:", options: ["As =naA", "As = 2n(A)", "As= (n+ 1/3)A/2", "As= (2n+1)A/2"], answer: 3 }, // Q103 (p208)
      { text: "Which of the following increases by increasing amplitude?", options: ["Wavelength", "Zero", "Frequency", "Loudness"], answer: 3 }, // Q105 (p212)
      { text: "The frequency of the first harmonic of a string stretched between points is 100 Hz. The frequency of the third overtone is", options: ["200 Hz", "300 Hz", "400 Hz", "600 Hz"], answer: 2 }, // Q107 (p216)
      { text: "Stationary waves of fundamental frequency 50 Hz are produced i organ pipe closed at one end. The distance between a node and anti-n is (velocity of sound = 300m/s):", options: ["6m", "2m", "3m", "1.5m"], answer: 3 }, // Q108 (p218)
      { text: "The length of a string is 1 m, tension in it is 40 N and mass of the string is 0.1 kg. Then the velocity of transverse wave produced in the string will be:", options: ["400 ms^-1", "180 ms^-1", "80 ms^-1", "20 ms^-1"], answer: 3 }, // Q109 (p220)
      { text: "If you set up the seventh harmonic on a string fixed at both ends, how many nodes and antinodes are set up i it?", options: ["8, 7", "7, 7", "8,9", "9,8"], answer: 0 }, // Q110 (p222)
      { text: "In stationary wave of wavelength 0.4 m the distance between nod anti-nodes is", options: ["0.1m", "0.2 m", "0.4m", "0.5 m"], answer: 0 }, // Q113 (p228)
      { text: "Phase difference between a particle at a compression and a particle at the rarefaction is", options: ["Zero", "π/2", "π", "π/4"], answer: 2 }, // Q114 (p230)
      { text: "The distance between two points on a periodic wave is 0.2 m. Find the phase difference between these two points, if the wavelength of the wave is 1.2 m", options: ["π/2", "π/6", "π/3", "π/8"], answer: 2 }, // Q120 (p242)
    ],
  },
  { chapter: 11, label: "Ch.11 Sound", questions: [
      { text: "The velocity of sound is measured in hydrogen and oxygen at a certain temperature. The ratio of the velocities is:", options: ["4:1", "1:1", "1:2", "1:4"], answer: 0 }, // Q92 (p186)
      { text: "How does the speed of sound v in air depend on the atmospheric pressure P?", options: ["v ∝ p^-1", "v ∝ p^1/2", "v ∝ p^2", "v ∝ p^0"], answer: 3 }, // Q95 (p192)
      { text: "Laplace found that the alternate compression and rarefactions produced in sound waves follow", options: ["Isothermal", "Adiabatic law", "Isochoric law", "All of the above"], answer: 1 }, // Q111 (p224)
      { text: "Speed of sound wave in a given medium is", options: ["Directly proportional to its frequency", "Inversely proportional to its frequency", "Directly proportional to the square of frequency", "Independent of its frequency"], answer: 3 }, // Q118 (p238)
    ],
  },
  { chapter: 12, label: "Ch.12 Electrostatics", questions: [
      { text: "Initially, when the capacitor is uncharged, the potential difference betv plates is", options: ["Infinite", "Zero", "Maximum", "Minimum"], answer: 1 }, // Q137 (p276)
      { text: "In series combination of capacitors", options: ["C1 + C2 + C3", "(C1*C2)/(C1 + C2)", "(C1 + C2)/(C1*C2)", "1/(C1 + C2 + C3)"], answer: 1 }, // Q138 (p278)
      { text: "You have three capacitors, each of 2uF. Which of the following combin< of the three capacitors, the resultant capacitance is 3uF?", options: ["All three capacitors in series", "Two capacitors are in parallel, one in series", "Two capacitors are in series, one in parallel", "All three capacitors in parallel"], answer: 2 }, // Q139 (p280)
      { text: "Two charges of equal magnitudes and at a distance r exert a force F on each other. If the charges are halved and distance between them is doubled, then the new force acting on each charge is", options: ["F/8", "F/4", "4F", "F/16"], answer: 3 }, // Q140 (p282)
      { text: "Two charges +5 μC and +10 μC are placed 20 cm apart. The net electric field at the mid-point between the two charges is", options: ["4.5x10^6 NC^-1 directed towards +5 μC", "4.5x10^6 NC^-1 directed towards +10 μC", "13.5x10^6 NC^-1 directed towards +5 μC", "13.5x10^6 NC^-1 directed towards +10 μC"], answer: 0 }, // Q141 (p284)
      { text: "The negative of the potential gradient is equal to:", options: ["Electric field intensity", "Electromotive force", "Potential difference", "Electrostatic force"], answer: 0 }, // Q142 (p286)
      { text: "A surface S = 10j is kept in an electric field E=2i+ Aj + 7k. How much electric flux will come out through this surface?", options: ["40 unit", "50 unit", "30 unit", "20 unit"], answer: 0 }, // Q143 (p288)
      { text: "If free space between the plates of a capacitor is replaced by a dielectric", options: ["The potential difference remains constant, capacitance and energy stored increases", "The potential difference remains constant, capacitance decreases and energy stored increases", "The capacitance increases but both potential difference and energy decreases", "Both potential difference and capacitance decreases but energy increases"], answer: 2 }, // Q144 (p290)
      { text: "Gauss law cannot be used to find which of the following quantity?", options: ["Electric field intesity", "Electric flux", "Charge", "Permitivity"], answer: 3 }, // Q145 (p292)
      { text: "The Coulomb force between two charges q1 = 2C and q2 is 2N, the distance between charges is 3 m. What is the charges of q2?", options: ["1x10^9 C", "2x10^9 C", "1x10^-9 C", "4x10^-9 C"], answer: 2 }, // Q146 (p294)
      { text: "The electric field strength at the position r= (47°+3j\") m caused by a poi charge of 5uC place at origin is", options: ["1240i°+1280j° N/C", "1440i°+1080jf N/m", "1440/°+1080j* V/m", "1240i+1080j° N/C"], answer: 2 }, // Q147 (p296)
      { text: "What is the magnitude of a point charge which produces an electric field of 2 NC^-1 at a distance of 60 cm? (1/(4πε0) = 9x10^9 Nm^2C^-2)", options: ["8x10^-11 C", "3x10^-11 C", "2x10^-12 C", "6x10^-19 C"], answer: 0 }, // Q148 (p298)
      { text: "An external agency carries ‘-5 C’ of charge from infinity to a point in an electrostatic field and performs 100 Joule of work. The potential at the give point is:", options: ["10 V", "-10 V", "20V", "-20V"], answer: 3 }, // Q149 (p300)
      { text: "If a 10 C charge exerts 10 N force on a 5 C charge, then 5 C charge will ____ force on the 10 C charge", options: ["10 N", "20 N", "30 N", "5 N"], answer: 0 }, // Q150 (p302)
      { text: "When the capacitor is charged, the potential difference between plates", options: ["Equal to the source voltage", "Less than source voltage", "Maximum", "Minimum"], answer: 0 }, // Q151 (p304)
      { text: "The inward and outward electric flux for a closed surface in units of N-m^2C^-1 are 8x10^3 and 4x10^3, respectively. Then, the total charge inside the surface is [where, ε0 = permittivity constant]", options: ["4x10^3 C", "-4x10^3 C", "(-4x10^3)/ε0 C", "-4x10^3 ε0 C"], answer: 3 }, // Q152 (p306)
      { text: "A metallic sphere of diameter 30 cm, carries a charge of 600 uC. Find electric field intensity at surface of sphere?", options: ["54x 10^3 NC", "54x10’ NC!", "13.5 x 10^3 NC4", "2.4 x 108 NC"], answer: 3 }, // Q153 (p308)
      { text: "If 2μF and 4μF capacitors are connected in series. Their equivalent capacitance will be:", options: ["8 μF", "0.75 μF", "1.33 μF", "8 μF"], answer: 2 }, // Q154 (p310)
      { text: "Two charges one of which is Q1=3μC and second one is Q2=-1μC are separated by 100 cm. The electric potential is zero at a point", options: ["25 cm from Q2", "75 cm from Q2", "25 cm from Q1", "33.3 cm from Q1"], answer: 0 }, // Q155 (p312)
    ],
  },
  { chapter: 13, label: "Ch.13 Current Electricity", questions: [
      { text: "Internal resistance is the resistance offered by", options: ["Source of EMF", "Conductor", "Resistor", "Capacitor"], answer: 0 }, // Q156 (p314)
      { text: "The curve representing Ohm’s law is a:", options: ["Linear", "Non-linear", "Parabola", "Hyperbola"], answer: 0 }, // Q157 (p316)
      { text: "Ohm time’s farad is equivalent to:", options: ["Time", "Charge", "Distance", "Capacitor"], answer: 0 }, // Q158 (p318)
      { text: "In transmission of electric power from grid station, power losses are minimized by:", options: ["Increasing current", "Decreasing current", "Decreasing resistance", "None of these"], answer: 1 }, // Q159 (p320)
      { text: "Conductors of resistance R and 2R are connected in parallel across as: the ratio of power dissipation is:", options: ["1:2", "2:1", "4:1", "1:4"], answer: 1 }, // Q160 (p322)
      { text: "A copper wire has length L and cross-sectional area A. Its resistance is R. If half the length and half the diameter of wire then what will be the resistance of this wire?", options: ["R", "2R", "3R", "4R"], answer: 1 }, // Q161 (p324)
      { text: "A Heater of 400 watts kept ON for 5 hours will consume electrical ene", options: ["2KWh", "20kWh", "6KWh", "12 KWh"], answer: 0 }, // Q162 (p326)
      { text: "What is the reading of ammeter as shown in the circuit diagram? [figure: 9 V and 6 V cells in series with a 3 Ω resistor and an ammeter]", options: ["1 A", "5 A", "15 A", "10 A"], answer: 1 }, // Q163 (p328)
      { text: "A cell of emf 1.5 V having a finite internal resistance is connected to a load resistance of 2 Ω. For maximum power transfer the internal resistance of the cell should be:", options: ["4ohm", "0.5 ohm", "2 ohm", "None of these"], answer: 2 }, // Q164 (p330)
      { text: "Four wires are made of the same material and are at the Same temperature. Which one of them has highest electrical resistance?", options: ["Length = 50cm, diameter = 0.5mm", "Length =100cm, diameter = 1 mm", "Length = 200cm, diameter = 2mm", "Length = 300 cm, diameter = 3mm"], answer: 0 }, // Q165 (p332)
      { text: "In the figure given below, current passing through the 3 Q resistor is 0.8 A, then potential drop through 4 Q resistor is 3Q 4Ω 6Ω", options: ["9.6 V", "2.6 V", "4.8 V", "1.2 V"], answer: 2 }, // Q166 (p334)
      { text: "Two bulbs of 500 W and 300 W are manufactured to operate on a 220° line. If their resistances are R1 and R2 respectively, the value of R1/R2 is:", options: ["5/3", "25/9", "3/5", "9/25"], answer: 2 }, // Q167 (p336)
      { text: "You are given three bulbs of 25, 40 and 60 watts to operate in house cil which of them has lowest resistance?", options: ["25 Watt bulb", "60 Watt bulb", "40 Watt bulb", "Information is insufficient to draw any conclusion"], answer: 1 }, // Q168 (p338)
      { text: "[wo batteries of emf 4 V and 8 V with internal resistances 1 Q and 2 Q are connected in a circuit with a resistance of 9 Q as shown in figure. The current and potential difference between the points P and Q are 1 Q2 1V 5 2 0 P QO ro . rl 9 Q", options: ["—~Aand3V", "—Aand4V 3 6", "—Aand9V", "A and 12 V 9"], answer: 0 }, // Q169 (p340)
      { text: "Which of the following changes to a wire doubles its resistance?", options: ["Cross Section Area: Double, Length: Double", "Cross Section Area: Double, Length: No change", "Cross Section Area: Half, Length: Half", "Cross Section Area: Half, Length: No change"], answer: 3 }, // Q170 (p342)
      { text: "Ohm meter is the unit of:", options: ["Resistance", "Resistivity", "Conductance", "Conductivity"], answer: 1 }, // Q171 (p344)
      { text: "The figure shows a network of currents. The current i will be [figure: 15 A, 3 A, 8 A and 5 A entering the loop, i leaving]", options: ["3 A", "13 A", "23 A", "-3 A"], answer: 2 }, // Q172 (p346)
      { text: "When two conductors each of resistance R are attached in series to ext circuit, their net resistance is:", options: ["R", "2R", "3R", "4R"], answer: 1 }, // Q173 (p348)
      { text: "A primary cell has an emf of 1.5 V. When a 52) resistor is connected acr it, the current is 0.2 A. The internal resistance of the cell is:", options: ["0.50", "2.50.", "1.250,", "3.00"], answer: 1 }, // Q200 (p402)
      { text: "In step-down transformer, voltage in the secondary decreases and pow secondary", options: ["Remain same", "Increase because current decreases", "Decreases because voltage increases", "May increase if voltage remain same"], answer: 0 }, // Q201 (p404)
      { text: "If the instantaneous voltage in an AC circuit is V=220sin(100rtt), its frequency is:", options: ["50Hz", "100 Hz", "60 Hz", "120 Hz"], answer: 0 }, // Q206 (p414)
    ],
  },
  { chapter: 14, label: "Ch.14 Electromagnetism", questions: [
      { text: "The direction of magnetic lines of force is", options: ["From south pole to north pole", "From north pole to south pole", "From one end of magnet to another", "None of the above"], answer: 1 }, // Q174 (p350)
      { text: "A toroid has a core of inner radius 25 cm and outer radius 26 cm around which 3500 turns of a wire are wound. If the current in the wire is 11 A, the magnetic field inside the core of the toroid is", options: ["1.5x 10° T", "3.0x 10° T", "4.5x 10° T", "5.0x 10°T"], answer: 1 }, // Q175 (p352)
      { text: "A particle of mass m and charge Q moving with a velocity v enters a region of uniform magnetic field of induction B. Then, its path in the region is", options: ["always circular", "circular, ifv x B=0", "circular, ifv- B=0", "None of the above"], answer: 2 }, // Q176 (p354)
      { text: "What is the radius of circular path, if particle has mass m and charge q", options: ["r=qb/m", "r=mv/B", "r=mv/qB", "r=mvr/qB"], answer: 2 }, // Q177 (p356)
      { text: "Magnetic force between two wires is proportional to:", options: ["Distance", "Current of them", "Charge on them", "None of these"], answer: 1 }, // Q178 (p358)
      { text: "A positively charges particle moving due east enter a region of uniform magnetic field directed vertically downwards. The particle will:", options: ["Continue to move due east with increasing speed", "Move in a circular orbit with its speed unchanged", "Move in circular orbit with its speed increases", "Get deflected upwards"], answer: 1 }, // Q179 (p360)
      { text: "The force per unit length between two long parallel wires A and B carrying current is 0.004 Nm~'. The conductors are 0.01 m apart. If the current in conductor A is twice that of conductor B, then the current in the conductor B would be", options: ["SA", "50 A", "1OA", "LOOA"], answer: 2 }, // Q180 (p362)
      { text: "If the velocity of charged particle has both perpendicular and parallel components while moving through a magnetic field, then what is the path followed by a charged particle?", options: ["Circular", "Elliptical", "Linear", "Helical"], answer: 3 }, // Q181 (p364)
      { text: "The uniform magnetic field is:", options: ["The field in which all lines of magnetic flux are diverging", "The field in which all lines of magnetic flux are converging iy,", "The field in which all lines of magnetic flux are parallel and equidistant", "None of the above"], answer: 2 }, // Q183 (p368)
      { text: "An a - particle is moving through a current carrying solenoid along its Magnetic force acting on a - particle is:", options: ["BIL", "evB", "2evB", "Zero"], answer: 3 }, // Q184 (p370)
      { text: "A charged particle enters a magnetic field such that the direction of ini velocity is different from the direction of the field. Which of the following characteristics of the particle will not change with time?", options: ["Momentum", "Acceleration", "Kinetic energy", "Direction of motion"], answer: 2 }, // Q185 (p372)
      { text: "An electron and a proton enter a magnetic field perpendicularly. Both have same kinetic energy. Which of the following is true?", options: ["Trajectory of electron is less curved", "Both trajectories are equally curved", "Trajectory of photon is less curved", "Both move on straight line path"], answer: 2 }, // Q186 (p374)
      { text: "Ina circular loop of wire current is flowing clockwise, then the directio magnetic field through loop is", options: ["Outward", "Anticlockwise", "Inward", "None of these"], answer: 2 }, // Q187 (p376)
      { text: "In case of a straight conductor, the magnetic lines of forces are:", options: ["Circular", "Tangential", "Onlyastraightline —_", "All of above"], answer: 0 }, // Q189 (p380)
      { text: "The path of a neutron moving perpendicular to magnetic field is:", options: ["Curve", "Straight line", "Circle", "Ellipse"], answer: 1 }, // Q192 (p386)
    ],
  },
  { chapter: 15, label: "Ch.15 Electromagnetic Induction", questions: [
      { text: "If a current of 10 A changes in one second through a coil, and the induced emf is 10 V,then the self-inductance of the coil is", options: ["=H", "44", "mae", "1H ; 5 4"], answer: 3 }, // Q188 (p378)
      { text: "During a current change from 2 Ato4 Ain 0.5 s, 8 V of en is developed in a coil. The coefficient of self-induction is", options: ["1H", "2H", "4H", "8H"], answer: 1 }, // Q190 (p382)
      { text: "Two pure inductors each of self-inductance L are connected in parallel but are well separated from each other. The total inductance is", options: ["2L", "L", "L/2", "L/4"], answer: 2 }, // Q191 (p384)
      { text: "Two coils X and Y are placed in a circuit such that when the current changes by 2 A in coil _X. The magnetic flux changes by 0.4 Wb in Y. The value of mutual inductance of the coils 1S", options: ["0.2 H", "5H", "O.8H", "4H"], answer: 0 }, // Q193 (p388)
      { text: "The mathematical equation representing Faraday's law is:", options: ["E=N", "E= -N △t △t", "None", "E=- △t"], answer: 1 }, // Q202 (p406)
    ],
  },
  { chapter: 16, label: "Ch.16 Alternating Current", questions: [
      { text: "The output voltage of A.C generator at any instant is given by:", options: ["V=V,,sin= x", "V=V,,sin—= x t art Mon", "V=V,,sin= x . 2", "V=V,, sin— xt"], answer: 1 }, // Q195 (p392)
      { text: "To increase or decrease AC voltages, we use", options: ["Fuse", "Circuit breaker", "Transformers", "Generator"], answer: 2 }, // Q196 (p394)
      { text: "In a transformer, the number of turns in primary and secondary are 50 and 2000, respectively. If current in primary is 48 A, the current in the secol is", options: ["12A", "24A", "48 A", "144A"], answer: 0 }, // Q197 (p396)
      { text: "An ideal transformer is used to step up an alternating emf of 220 V to 4 to transmit 6.6 kW of power. The current rating of secondary is:", options: ["30A", "1.5A", "3A", "1A"], answer: 1 }, // Q198 (p398)
      { text: "A generator coil rotates through 60 revolutions each second. The frequ of the emf is:", options: ["30 Hz", "120 Hz", "60 Hz", "240 Hz"], answer: 1 }, // Q199 (p400)
      { text: "In a heating arrangement, an alternating current having a peak value of 28 A is used. To produce the same heat energy, if the constant current is used, its magnitude must be", options: ["about 14 A", "about 28 A", "about 20 A", "Cannot say"], answer: 2 }, // Q203 (p408)
      { text: "The time required for a 50 Hz alternating current to reach its peak valt Starting from zero is: 1 1", options: ["— . s", "— s 100 200", "—s", "—s 50 400"], answer: 1 }, // Q204 (p410)
      { text: "Current in A.C circuit has peak value 2.8 A. The rms current is", options: ["0.2 A", "4A", "√2A", "2A"], answer: 3 }, // Q205 (p412)
      { text: "The power factor (cos) is 0.5 when the phase angle 9 is:", options: ["0°", "30°", "45°", "60°"], answer: 3 }, // Q207 (p416)
      { text: "The peak value of an Alternating current is 6 amp, then r.m.s. value of current will be", options: ["3√3 A", "3 A", "3√2 A", "2√3 A"], answer: 2 }, // Q208 (p418)
      { text: "A generator produces a voltage that is given by V = 240 Sin(120t) whe in seconds. The frequency and r.m.s. voltage are:", options: ["754 Hz and 70 V", "19 Hz and 120 V", "19 Hz and 170 V.", "60 Hz and 240 V"], answer: 2 }, // Q209 (p420)
      { text: "A 40 W electric heater is connected to a 200 V, 50 Hz mains supply. The peak value of electric current flowing in the circuit is approximately", options: ["0.5A", "0.28A", "0.65A", "0.1 A"], answer: 1 }, // Q211 (p424)
      { text: "Using an AC voltmeter, the potential difference in the electrical line in a house is found to be 234 V. If the line frequency is known to be 50 cycles per second, the equation for the line voltage is", options: ["165 sin (200m)", "234 sin (LOOmE)", "331 sin (OOnt)", "440 sin (200rf¢)"], answer: 2 }, // Q212 (p426)
      { text: "The r.m.s. value of an AC of 50 Hz is 10 amp. The time taken by the alternating current in reaching from zero to maximum value and the peak value of current will be", options: ["2x10^+2 sec and 14.14 amp", "1x10^-2 sec and 7.07 amp", "5x10^-3 sec and 7.07 amp", "5x10^-3 sec and 14.14 amp"], answer: 3 }, // Q213 (p428)
      { text: "In a purely capacitive circuit the current:", options: ["Leads the voltage by one-fourth of a cycle", "Leads the voltage by one-half of a cycle", "Lags the voltage by one-fourth of a cycle", "Lags the voltage by one-half of a cycle"], answer: 0 }, // Q214 (p430)
      { text: "In the series L-C-R circuit shown, the impedance is L C 20 UF", options: ["200 Q", "100 Q", "300 Q", "500 Q"], answer: 3 }, // Q215 (p432)
      { text: "The capacitive reactance of a capacitor in D.C circuit is", options: ["0", "ωC", "1/ωC", "∞"], answer: 3 }, // Q216 (p434)
      { text: "An electric lamp is connected to 220 V, 50 Hz supply. Then the peak va’ voltage is", options: ["311 V", "210 V", "320V", "211V"], answer: 0 }, // Q217 (p436)
      { text: "The output of a step-down transformer is measured tobe 24 V when connected to a 12 W light bulb. The value of thepeak currentis", options: ["(1 / √2) A", "√2 A", "2A", "2√2A"], answer: 0 }, // Q218 (p438)
      { text: "The average power dissipation in pure inductive circuit is", options: ["<LI", "2LI?", "<LI 4", "Zero"], answer: 3 }, // Q219 (p440)
      { text: "A pure resistive circuit element X when connected to an AC supply of peak voltage 200 V, gives a peak current of 5 A. A second circuit element Y, when connected to the same AC supply also gives the same value of peak current but the current lags behind by 90°. If the series combination of X and Y is connected to the same supply, what will be the rms value of current?", options: ["10/√2 A", "5/√2 A", "5/2 A", "5 A"], answer: 2 }, // Q220 (p442)
      { text: "The reactance of a capacitor at 50 Hz is 10 Q Its reactance at 100 Hz is", options: ["2.5 0", "5 0", "10 0", "20 0"], answer: 1 }, // Q221 (p444)
      { text: "Alternating current cannot be measured by D.C ammeter", options: ["A.C cannot pass through the ammeter", "Average value of complete cycle is Zero", "A.C is virtual", "A.C changes its direction"], answer: 1 }, // Q222 (p446)
      { text: "The power factor is unity in a circuit with:", options: ["Only resistance", "Only inductance", "Only capacitance", "R & C"], answer: 0 }, // Q223 (p448)
      { text: "A pure capacitor is connected in AC circuit. The power factor of the cir will be", options: ["1", "infinity", "Zero", "0.5"], answer: 2 }, // Q224 (p450)
      { text: "If the frequency of A.C supply across an inductor is doubled then its reactance", options: ["Remains same", "Is doubled", "Halved", "Quadrupled"], answer: 1 }, // Q226 (p454)
      { text: "Inaseries RLC circuit, if XL>XC, the circuit is:", options: ["Resistive", "Capacitive", "Inductive", "At resonance"], answer: 2 }, // Q227 (p456)
    ],
  },
  { chapter: 18, label: "Ch.18 Modern Physics", questions: [
      { text: "In a photoelectric effect experiment, the stopping potential is:", options: ["The kinetic energy of the most energies electron ejected", "The potential energy of the most energetic electron ejected", "The photon energy", "The -ve electric potential that causes the electron current to vanish"], answer: 3 }, // Q238 (p478)
      { text: "A proton, accelerated through a p.d V has a certain has a certain de Bro wavelength. In order to have the same de Broglie wavelength, an a-particle be accelerated through a potential difference", options: ["4V", "V/4", "8V", "V/8"], answer: 3 }, // Q239 (p480)
      { text: "A photon in light beam A has twice the energy of a photon in light beam B. The ratio PA/PB of their momenta is:", options: ["4", "1/4", "2", "1/2"], answer: 2 }, // Q240 (p482)
      { text: "If photon of light of frequency f have momentum p, photon of light of frequency 2f will have a momentum of:", options: ["2p", "p/√2", "√2 p", "(1/2)p"], answer: 0 }, // Q241 (p484)
      { text: "When intensity of light increases, then photoelectric current", options: ["Increases", "decreases", "remains same", "None of the above"], answer: 0 }, // Q242 (p486)
      { text: "Two beams, one of red light and the other of blue light, of the same inte are incident on a metallic surface to emit photoelectrons. Which emits elect of greater energy?", options: ["Red light", "Both", "Blue light", "Neither"], answer: 2 }, // Q243 (p488)
      { text: "In pair annihilation two gamma rays photons created, travel in opposit direction not in the same direction, because:", options: ["This proves the law of conservation of energy", "This proves the law of conservation of momentum", "This proves the law of conservation of charge", "This proves the law of conservation of mass-energy"], answer: 1 }, // Q244 (p490)
      { text: "The rest mass of photon is", options: ["zero", "oo", "between 0 and ce", "equal to that of an electron"], answer: 0 }, // Q245 (p492)
    ],
  },
  { chapter: 19, label: "Ch.19 Atomic Physics", questions: [
      { text: "The angular momentum (L) of an electron moving in a stable orbit around nucleus is . ;' _h", options: ["half integral multiple of — : 21", "integral multiple of h", "integral multiple of 21", "half integral multiple of /"], answer: 2 }, // Q246 (p494)
      { text: "In the nth orbit, the energy of an electron, En = -13.6/n^2 eV for hydrogen atom. The energy required to take the electron from first orbit to second orbit will be", options: ["10.2 eV", "12.1 eV", "13.6 eV", "3.4 eV"], answer: 0 }, // Q247 (p496)
      { text: "Hydrogen atom emits blue light when it changes from n=4 energy level n=2 level. Which colour of light would the atom emit when it changes from 1 level to n=2 level?", options: ["Red", "Yellow", "Violet", "Green"], answer: 2 }, // Q248 (p498)
      { text: "In the nth orbit, the energy of an electron E,= — =< eV for hydrogen at n The energy required to take the electron from first orbit to third orbit will b", options: ["10.2 eV", "13.6 eV", "12.1 eV", "3.4 eV"], answer: 2 }, // Q249 (p500)
      { text: "When an electron in hydrogen atom jumps from orbit n=3 to n=2, the wavelength of emitted radiation", options: ["hes", "rao", "A=", "A= ="], answer: 2 }, // Q250 (p502)
      { text: "In which of the following transitions will the wavelength be minimum?", options: ["n=5ton=4", "n=4ton=3", "n= 3ton=2", "n= 2ton=1"], answer: 3 }, // Q251 (p504)
      { text: "If Rydberg constant for hydrogen is RH then wavelength λ of first line in Lyman series is:", options: ["4RH/3", "RH/3", "4/RH", "4/(3RH)"], answer: 3 }, // Q252 (p506)
      { text: "Ratio of longest wavelengths corresponding to Lyman and Balmer series in hydrogen spectrum is", options: ["5/27", "3/23", "7/29", "9/31"], answer: 0 }, // Q255 (p512)
    ],
  },
  { chapter: 20, label: "Ch.20 Nuclear Physics", questions: [
      { text: "The unit of decay constant is:", options: ["sec", "sec^-3", "sec^-2", "sec^-1"], answer: 3 }, // Q253 (p508)
      { text: "The quantity of uranium is 400 gm. After 3rd half-life, how much urani will be left?", options: ["50g", "100g", "25 g", "200g"], answer: 0 }, // Q254 (p510)
      { text: "1 Gy is equal to:", options: ["1 Jkg", "1 Jkg\"!", "1J'kg —O", "z J'kgl"], answer: 1 }, // Q256 (p514)
      { text: "Number of down quarks in proton", options: ["1", "2", "3", "4"], answer: 0 }, // Q257 (p516)
      { text: "A certain radioactive nuclide of mass number ‘x’ decay by B- emission a- emission to a second nuclide of mass number ‘t’ which of the following correctly relates ‘x’ and ‘t’?", options: ["x=t-4", "x+3=t", "x=t+4", "x-1=t"], answer: 2 }, // Q258 (p518)
      { text: "A certain radioactive mass decays from 64 gm to 2 gm in 20 days. What is its half-life?", options: ["5 days", "3 days", "4 days", "5 days"], answer: 2 }, // Q259 (p520)
      { text: "Beta rays emitted by a radioactive material are", options: ["Electromagnetic radiations", "The electrons orbiting around the nucleus", "Charged particle emitted by nucleus", "Neutral particles"], answer: 2 }, // Q260 (p522)
      { text: "Radioactive 99Sr has a half-life of 30 years. What percent of a sample of 99Sr will remain after 60 years?", options: ["0%", "25%", "50%", "75%"], answer: 1 }, // Q261 (p524)
      { text: "The phenomenon of radioactivity", options: ["The exothermic change which increases of decreases with temperature", "Increase on applied pressure", "Is a nuclear process does not depend upon external factors", "None of these"], answer: 2 }, // Q262 (p526)
      { text: "The half-life of radioactive nuclei is 3 minutes. What fraction of 1 gm o element will remain after 9 minutes?", options: ["1/2", "1/8", "1/4", "1/16"], answer: 1 }, // Q263 (p528)
      { text: "Activity of a sample is initially 320 counts per second. At the end of 90 minutes it gives 40 counts per second. What is the half-life of the element ir sample?", options: ["30 minutes", "60 minutes", "45 minutes", "75 minutes"], answer: 0 }, // Q264 (p530)
      { text: "In a radioactive phenomenon observation shown in figure where α-dev lesser than β in some electromagnetic field. What is the reason of less devia α? β a", options: ["α is a charged particle", "α is neutral particle", "α is a heavier particle", "α is a lighter"], answer: 2 }, // Q265 (p532)
      { text: "Radioactive Decay does not depend upon:", options: ["Initialnumber of atoms", "Temperature", "Nature of material", "Time"], answer: 1 }, // Q266 (p534)
      { text: "Which of the following have smallest specific charge?", options: ["Electron", "Proton", "6 - particle", "a - particle"], answer: 3 }, // Q267 (p536)
      { text: "Half-life of carbon is 5730 years. How much carbon will left after 2292( years?", options: ["1/32", "1/16\"", "1/64%", "1/4%"], answer: 1 }, // Q268 (p538)
      { text: "The half-life of a radioactive sample predicts about:", options: ["Whole life of sample", "Disintegration time of half number of atoms", "Decay only", "Total time for stable atoms"], answer: 1 }, // Q269 (p540)
      { text: "In the given nuclear reaction A, B, C, D and E represents: 92U^238 --α--> BTh^A --β--> DPa^C --E--> 92U^234", options: ["A = 234, B = 90, C = 234, D = 91 and E = β", "A = 234, B = 90, C = 238, D = 94 and E = α", "A = 238, B = 93, C = 234, D = 91 and E = β", "A = 234, B = 90, C = 234, D = 93 and E = α"], answer: 0 }, // Q270 (p542)
    ],
  },
  { chapter: 21, label: "Ch.21 Electronics", questions: [
      { text: "The reverse biasing in a p-n junction diode", options: ["decreases the width of potential barrier", "increases the width of potential barrier", "increases the number of minority charge carriers", "increases the number of majority change carriers"], answer: 1 }, // Q228 (p458)
      { text: "A reverse-biased diode is [figure: each option shows a diode in series with a resistor, voltages at the two ends]", options: ["-6 V on the left, -3 V on the right", "3 V on the left, 0 V (ground) on the right", "0 V on the left, -2 V on the right", "2 V on the left, -3 V on the right"], answer: 0 }, // Q229 (p460)
      { text: "The resistance of silicon decreases with", options: ["Increase in temperature", "Decrease in temperature", "Increase in viscosity", "Decrease in velocity"], answer: 0 }, // Q230 (p462)
      { text: "Output current of a half wave rectifier is:", options: ["AC current", "unidirectional current", "Zero always _", "Straight line parallel to vertical axis"], answer: 1 }, // Q232 (p466)
      { text: "If a full wave rectifier circuit is operating from 60 Hz mains, the fundar frequency in the ripple will be:", options: ["60 Hz", "120 Hz", "70.7 Hz", "25 Hz"], answer: 1 }, // Q233 (p468)
      { text: "A piece of semiconductor is connected in series in an electric circuit. On increasing the temperature, the current in the circuit will", options: ["decrease", "remain unchanged", "increase", "stop flowing"], answer: 2 }, // Q234 (p470)
      { text: "The device used for rectification is called", options: ["Rectifier", "Transformer", "Thermistor", "Wheatstone Bridge"], answer: 0 }, // Q235 (p472)
      { text: "p-type semiconductor is formed when I. As impurity is mixed in Si II. Al impurity is mixed in Si III. B impurity is mixed in Ge IV. P impurity is mixed in Ge", options: ["Both I and III", "Both I and IV", "Both II and III", "Both II and IV"], answer: 2 }, // Q236 (p474)
      { text: "The electric current in semi-conductor is due to the flow of:", options: ["Positive charges only", "Both positive and negative charges", "Negative charges only '", "Electrons and holes"], answer: 3 }, // Q237 (p476)
    ],
  },
  { chapter: 22, label: "Ch.22 Communication", questions: [
      { text: "The electric and magnetic fields in an EM wave are:", options: ["Parallel", "Perpendicular _", "Antiparallel", "At 45°"], answer: 1 }, // Q210 (p422)
      { text: "What is the wavelength of an electromagnetic wave with frequency 3x10^8 Hz in a vacuum?", options: ["1 m", "3 m", "0.1 m", "10 m"], answer: 0 }, // Q225 (p452)
    ],
  },
  { chapter: 23, label: "Ch.23 Heat and Thermodynamics", questions: [
      { text: "A thermodynamic system is taken through the cyclic process PQRSP. The net work done by the system is P 200 kPa 300 CC", options: ["20J", "—20J", "400 J", "—400J"], answer: 1 }, // Q125 (p252)
      { text: "The temperature of 2 mole of a gas is changed from 100° C to 120 constant volume. The change in internal energy was found to be 80 J. ' is the molar heat capacity of this gas at constant volume?", options: ["0.4J K? moll", "2J K! moll", "4J K! moll", "8J K! moll"], answer: 1 }, // Q126 (p254)
      { text: "Value of Gamma for poly atomic gas is", options: ["1.66", "1.44", "1.29", "0.8"], answer: 2 }, // Q127 (p256)
      { text: "100 W heater is used for 5 minutes to heat 500 g of water. What is the change in temperature of water? Specific heat capacity of water is 4.2 J/gC.", options: ["60° C", "40° C", "0.2° C", "14° C"], answer: 3 }, // Q128 (p258)
      { text: "A gas for which γ = 1.5 is suddenly compressed to (1/4)th of the initial volume. Then, the ratio of the final to the initial pressure is", options: ["1:16", "1:8", "1:4", "8:1"], answer: 3 }, // Q129 (p260)
      { text: "How much water at 50° C is needed to just melt 2.2 kg of ice at 0° C (Where Lf = 3.34x10^5 J/kg, C = 4200 J/kgK)", options: ["9.4 kg", "3.5 kg", "2.0 kg", "9.0 kg"], answer: 1 }, // Q130 (p262)
      { text: "A system which can neither exchange matter nor energy with the surroundings is called", options: ["Open system", "Isolated system", "Closed system", "Ideal system"], answer: 1 }, // Q131 (p264)
      { text: "How much heat (in Joules) does it take to raise the temperature of 100 g of H2O from 22° C to 98° C?", options: ["0.4 kJ", "60.0 kJ", "20.0 kJ", "32 kJ"], answer: 3 }, // Q132 (p266)
      { text: "A thermodynamic system goes from states (i) P,V to 2P,V (ii) P,V tc Then work done in the two cases is", options: ["Zero, Zero", "Zero, PV", "PV, Zero", "PV, PV"], answer: 1 }, // Q133 (p268)
      { text: "The internal energy of a gram-molecule of an ideal gas depends u|", options: ["Pressure alone’", "Temperature alone", "Volume alone _", "Both pressure and temperature"], answer: 1 }, // Q134 (p270)
      { text: "In the adiabatic process there is no", options: ["Work done", "Heat exchange", "Temperature change", "Internal energy change"], answer: 1 }, // Q135 (p272)
      { text: "An ideal gas is taken around ABCA as shown in the p-V diagram. The work done during the cycle is Ps B(3p, 3V) 1 (p, 7 ) ! '(p, 3V) > |", options: ["2pVv", "pV", "ph", "zero"], answer: 0 }, // Q136 (p274)
    ],
  },
  { chapter: 24, label: "Ch.24 Fluid Mechanics", questions: [
      { text: "The rain drop falling from the sky reach the ground with:", options: ["Constant acceleration", "Terminal velocity", "Constant pressure", "Variable acceleration"], answer: 1 }, // Q77 (p156)
      { text: "Human blood pressure is measured in:", options: ["pascal", "Nm?", "mm Hg", "cm Hg"], answer: 2 }, // Q78 (p158)
      { text: "A 3m tall cylinder, full of water, has four identical small holes at hei 2.1m, 2.2m, 2.3m, and 2.4m. The speed of efflux is minimum from:", options: ["2.4 m high hole", "2.3 m high hole", "2.2 m high hole", "2.1 m high hole"], answer: 0 }, // Q79 (p160)
      { text: "The flow of ideal fluid is:", options: ["Turbulent", "Streamline", "Along straight path", "All of these"], answer: 1 }, // Q80 (p162)
      { text: "When fluid is incompressible then:", options: ["Velocity of the fluid is constant", "Flow of the fluid is along straight line", "Density of the fluid is constant", "Volume of the fluid is constant"], answer: 2 }, // Q81 (p164)
      { text: "The speed of efflux of a liquid streaming out of an orifice 'O' in a tank det on:", options: ["Can't be predicted", "hz", "hy,", "hy - hz"], answer: 3 }, // Q82 (p166)
      { text: "A constriction in a pipe reduces its diameter from 4.0 cm to 2.0 cm. Whe pipe is narrow the water speed is 8.0 m/s. Where it is wide the water speex", options: ["16 m/s", "32 m/s", "4 m/s", "2 m/s"], answer: 3 }, // Q83 (p168)
      { text: "Two fog droplets have radii in the ratio 2:3. Their terminal velocities are the ratio:", options: ["4:6", "4:9", "2:9", "4:3"], answer: 1 }, // Q84 (p170)
      { text: "Water is flowing through a tube of radius r with a speed v. If this tube is joined to another tube of radius r/2, what is the speed of water in the second tube?", options: ["v/4", "v/2", "2v", "4v"], answer: 3 }, // Q85 (p172)
      { text: "Stoke's law is applicable if the body has shape:", options: ["Rough", "Square", "Spherical", "All of these"], answer: 2 }, // Q86 (p174)
      { text: "The maximum drag force on a sphere falling with zero acceleration is 9.8 N. Its real weight is:", options: ["Zero", "9.8 N", "4.9 N", "19.6 N"], answer: 1 }, // Q87 (p176)
      { text: "Instrument used to detect & measure blood pressure is called:", options: ["Venturi meter", "Blood pressure", "stethoscope", "Sphygmomanometer"], answer: 3 }, // Q88 (p178)
      { text: "There is a small hole of diameter 2mm in the wall of a water tank at depth of 10m below water surface. The velocity of efflux of water from hole will be:", options: ["0.14 ms^-1", "1.4 ms^-1", "0.014 ms^-1", "14 ms^-1"], answer: 3 }, // Q89 (p180)
      { text: "A rain drop of radius 0.3 mm has a terminal velocity in air 1 ms^-1. The viscosity of air is 18x10^-5 poise. Find the viscous force on the rain drops.", options: ["2.05x10^-7 N", "1.018x10^-7 N", "1.05x10^-7 N", "2.058x10^-7 N"], answer: 1 }, // Q90 (p182)
    ],
  },
];
