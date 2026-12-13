// Firebase layer — Firestore (SOLE data layer) + Firebase Auth
// (email/password only; no Google sign-in anywhere in this app).
// Config comes from VITE_FIREBASE_* env vars (Vercel env vars in
// production). No Firebase project exists yet — the app works as soon
// as real values are set. No Storage (Spark plan): images/files are
// LINK-based only (YouTube/Drive links the admin pastes).

import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  getCountFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  limit,
  onSnapshot,
  runTransaction,
  type DocumentData,
} from "firebase/firestore";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { useCallback, useEffect, useState } from "react";
import {
  SUBJECTS,
  CLASSES,
  chaptersForClass,
  distribute,
  RECORDING_FIXED,
  PRACTICE_FIXED,
  PRACTICE_TOTAL,
  recordingTitle,
  recordingDuration,
  practiceFilesFor,
  REAL_CH1_QUESTIONS,
  GUILD_SEEDS,
  QUERY_SEEDS,
  DEFAULT_WALL,
} from "./data";
import { STARTER_PACK_TARGETS } from "./starterPack";
import { PHYSICS_MARATHON_CHAPTERS } from "./physicsMarathon";
import { MATHS_BOOK_CHAPTERS } from "./mathsBook";
import { ECAT_PAST_PAPER_GROUPS } from "./ecatPastPapers";
import { ATHENS_PAPER_GROUPS } from "./athensPaper";
import { DERIVATIVES_SHEET_GROUPS, type DerivativesSheetGroup } from "./derivativesSheet";
import { DERIVATIVES_SHEETS2_GROUPS } from "./derivativesSheets2";

export const ADMIN_EMAIL = "itxmerajkhan3109@gmail.com";

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
});
export const db = getFirestore(app);
export const auth = getAuth(app);

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type PageId =
  | "home" | "courses" | "practice" | "leaderboard" | "duels" | "tug"
  | "guilds" | "online" | "wall" | "query" | "notices" | "profile" | "admin";

export type Role = "admin" | "student";

export type UserProfile = {
  id: string;
  displayName: string;
  email: string;
  photoUrl: string;
  role: Role;
  status: "pending" | "approved" | "rejected";
  lastSeen: number;
  createdAt: number;
  streak: number;
  lastActiveDay: string; // YYYY-MM-DD (Asia/Karachi)
  showSplash: boolean;
  theme: "light" | "dark" | "auto";
};

export type Subject = { id: string; name: string; color: string; icon: string };
export type ClassRow = { id: string; subjectId: string; name: string; teacher: string; addedLabel: string };
export type ChapterRow = { id: string; classId: string; subjectId: string; number: number; title: string };
export type RecordingRow = { id: string; classId: string; chapterId: string; number: number; title: string; duration: string; url: string | null; teacher: string; addedLabel: string };
export type PracticeFileRow = { id: string; chapterId: string; title: string; kind: "video" | "pdf"; url: string | null };
export type TestRow = { id: string; chapterId: string; classId: string; subjectId: string; number: number; questionCount: number; minutes: number; label?: string };
export type QuestionRow = { id: string; testId: string; number: number; text: string; options: string[]; answer: number };
export type TestResult = {
  id: string; userId: string; userName: string; testId: string; chapterId: string;
  chapterTitle: string; practice: boolean; score: number; total: number;
  correct: number; answered: number; timeUsedSec: number;
  answers: number[]; flagged: number[]; perQuestionSec: number[];
  pointsEarned: number; createdAt: number;
};
export type QueryPost = {
  id: string; authorId: string; authorName: string; subject: string;
  chapterId: string; chapterTitle: string; title: string; details: string;
  meToo: string[]; status: "open" | "answered";
  replies: { authorName: string; text: string; createdAt: number }[];
  createdAt: number;
};
export type NoticeRow = { id: string; title: string; body: string; createdAt: number; authorName: string; category: string };
export type GuildRow = {
  id: string; name: string; color: string; emblem: string;
  founderId: string; founderName: string; members: string[]; wins: number; createdAt: number;
};
export type DuelRow = {
  id: string; challengerId: string; challengerName: string; opponentId: string;
  opponentName: string; testId: string; chapterTitle: string;
  challengerScore: number; challengerTotal: number; challengerTimeSec: number;
  opponentScore: number | null; opponentTotal: number; opponentTimeSec: number | null;
  status: "pending" | "done"; winnerId: string | null;
  expiresAt: number; createdAt: number;
};
export type TugMatch = {
  id: string; playerAId: string; playerAName: string; playerBId: string; playerBName: string;
  chapterTitle: string; status: "waiting" | "playing" | "finished";
  rope: number; round: number; roundsA: number; roundsB: number;
  questionIdx: number; winnerId: string | null; createdAt: number; updatedAt: number;
};
export type WallSettings = {
  sign: string; intro: string; notes: string[];
  newspaperHeadline: string; newspaperBody: string;
  tomatoes: Record<string, number>;
};

export function isAdminUser(u: FirebaseUser | null): boolean {
  return !!u && u.email === ADMIN_EMAIL;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}
export function num(v: unknown, fallback = 0): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}
export function arrStr(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}
export function karachiDay(d = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
export function timeAgo(ms: number): string {
  const diff = Date.now() - ms;
  if (diff < 60_000) return "Just now";
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}
export function lastSeenText(p: UserProfile): string {
  if (Date.now() - p.lastSeen < 5 * 60_000) return "Online now";
  const d = new Date(p.lastSeen);
  const today = karachiDay();
  const y = new Date(Date.now() - 86_400_000);
  const dayStr = karachiDay(d);
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" });
  if (dayStr === today) return `Last online Today, ${time}`;
  if (dayStr === karachiDay(y)) return `Last online Yesterday, ${time}`;
  return `Last online ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Karachi" })}, ${time}`;
}
export function isOnline(p: UserProfile): boolean {
  return Date.now() - p.lastSeen < 5 * 60_000;
}
export function greeting(name: string): string {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", hour12: false }).format(new Date()));
  if (h >= 0 && h < 5) return `Burning the midnight oil, ${name}`;
  if (h < 12) return `Good morning, ${name}`;
  if (h < 17) return `Good afternoon, ${name}`;
  return `Good evening, ${name}`;
}
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "Student";
}
export function initials(name: string): string {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
}
export function avatarColor(name: string): string {
  const colors = ["#7c3aed", "#2563eb", "#059669", "#d97706", "#db2777", "#0891b2", "#65a30d"];
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  return colors[h % colors.length];
}
export function youtubeEmbed(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/watch\?[^#]*v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}
export function drivePreview(url: string): string | null {
  const m = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/) || url.match(/drive\.google\.com\/open\?[^#]*\bid=([^&#]+)/);
  return m ? `https://drive.google.com/file/d/${m[1]}/preview` : null;
}

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

export type AuthState = { status: "loading" | "out" | "in"; user: FirebaseUser | null };

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ status: "loading", user: null });
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setState({ status: u ? "in" : "out", user: u }));
    return unsub;
  }, []);
  return state;
}

function authErrorMessage(e: unknown): string {
  const code = e && typeof e === "object" && "code" in e ? String((e as { code: unknown }).code) : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email or password is incorrect — please check and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists — use Sign in instead.";
    case "auth/weak-password":
      return "That password is too weak — use at least 6 characters.";
    case "auth/invalid-email":
      return "That email address doesn't look valid.";
    case "auth/too-many-requests":
      return "Too many attempts — please wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "Network problem — check your connection and try again.";
    case "auth/operation-not-allowed":
      return "Email/Password sign-in is not enabled for this Firebase project.";
    default:
      return e instanceof Error ? e.message : "Something went wrong — please try again.";
  }
}

export async function fbSignIn(email: string, password: string): Promise<void> {
  try {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  } catch (e) {
    throw new Error(authErrorMessage(e));
  }
}

export async function fbSignUp(displayName: string, email: string, password: string): Promise<void> {
  const cleanEmail = email.trim();
  const isAdmin = cleanEmail.toLowerCase() === ADMIN_EMAIL;
  try {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: displayName.trim() });
    await setDoc(doc(db, "users", cred.user.uid), {
      displayName: displayName.trim(),
      email: cleanEmail,
      photoUrl: "",
      role: isAdmin ? "admin" : "student",
      status: isAdmin ? "approved" : "pending",
      lastSeen: Date.now(),
      createdAt: Date.now(),
      streak: 1,
      lastActiveDay: karachiDay(),
      showSplash: true,
      theme: "light",
    });
  } catch (e) {
    throw new Error(authErrorMessage(e));
  }
}

export async function fbResetPassword(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (e) {
    throw new Error(authErrorMessage(e));
  }
}

export async function fbSignOut(): Promise<void> {
  await signOut(auth);
}

/* ------------------------------------------------------------------ */
/* Live hooks (onSnapshot)                                             */
/* ------------------------------------------------------------------ */

function useCollection<T>(path: string, map: (id: string, d: DocumentData) => T): T[] {
  const [rows, setRows] = useState<T[]>([]);
  useEffect(() => {
    const unsub = onSnapshot(collection(db, path), (snap) => {
      setRows(snap.docs.map((d) => map(d.id, d.data())));
    }, (err) => {
      // Never swallow listener errors silently: a denied query (e.g. a
      // rules mismatch) used to show up as an empty list with no clue
      // why. Surface it in the console instead.
      console.error("[firestore] listen failed:", path, err.code, err.message);
    });
    return unsub;
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  return rows;
}

export type ProfileGateState = {
  profile: UserProfile | null;
  /** "loading" = no snapshot and no error yet; "ready" = doc exists;
      "missing" = signed in but no users doc; "error" = listener failed. */
  status: "loading" | "ready" | "missing" | "error";
  /** True once the first load has taken longer than PROFILE_TIMEOUT_MS
      with no answer — the UI can then offer a Retry instead of a dead screen. */
  timedOut: boolean;
  /** Listener error code, e.g. "permission-denied" — null unless status is "error". */
  errorCode: string | null;
  /** Re-subscribe to the profile doc (clears timeout + error). */
  retry: () => void;
};

// If Firestore is slow (or the device is offline), the profile gate
// used to sit on "Setting up your profile…" forever with no way out
// (the user hit 50s+). After this long with no snapshot and no error,
// the gate flags it so the UI can offer a Retry.
const PROFILE_TIMEOUT_MS = 15_000;

export function useProfile(uid: string | null): ProfileGateState {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [status, setStatus] = useState<ProfileGateState["status"]>("loading");
  const [timedOut, setTimedOut] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    setProfile(null);
    setStatus("loading");
    setTimedOut(false);
    setErrorCode(null);
    if (!uid) return;
    const timer = setTimeout(() => setTimedOut(true), PROFILE_TIMEOUT_MS);
    const unsub = onSnapshot(doc(db, "users", uid), (snap) => {
      clearTimeout(timer);
      setTimedOut(false);
      if (!snap.exists()) { setProfile(null); setStatus("missing"); return; }
      const d = snap.data();
      setProfile({
        id: snap.id,
        displayName: str(d.displayName, "Student"),
        email: str(d.email),
        photoUrl: str(d.photoUrl),
        role: d.role === "admin" ? "admin" : "student",
        status: d.status === "approved" ? "approved" : d.status === "rejected" ? "rejected" : "pending",
        lastSeen: num(d.lastSeen, 0),
        createdAt: num(d.createdAt, Date.now()),
        streak: num(d.streak, 1),
        lastActiveDay: str(d.lastActiveDay),
        showSplash: d.showSplash !== false,
        theme: d.theme === "dark" || d.theme === "auto" ? d.theme : "light",
      });
      setStatus("ready");
    }, (err) => {
      // Never swallow listener errors silently: a denied read used to
      // look exactly like a missing record.
      clearTimeout(timer);
      console.error("[firestore] profile listen failed:", err.code, err.message);
      setProfile(null);
      setErrorCode(err.code ?? null);
      setStatus("error");
    });
    return () => { clearTimeout(timer); unsub(); };
  }, [uid, nonce]);
  const retry = useCallback(() => setNonce((n) => n + 1), []);
  return { profile, status, timedOut, errorCode, retry };
}

export function useUsers(): UserProfile[] {
  return useCollection("users", (id, d) => ({
    id, displayName: str(d.displayName, "Student"), email: str(d.email),
    photoUrl: str(d.photoUrl), role: d.role === "admin" ? "admin" : "student",
    status: d.status === "approved" ? "approved" : d.status === "rejected" ? "rejected" : "pending",
    lastSeen: num(d.lastSeen, 0), createdAt: num(d.createdAt, Date.now()),
    streak: num(d.streak, 1), lastActiveDay: str(d.lastActiveDay),
    showSplash: d.showSplash !== false,
    theme: d.theme === "dark" || d.theme === "auto" ? d.theme : "light",
  } as UserProfile));
}
export function useSubjects(): Subject[] {
  return useCollection("subjects", (id, d) => ({ id, name: str(d.name), color: str(d.color, "blue"), icon: str(d.icon, "book") }));
}
export function useClasses(): ClassRow[] {
  return useCollection("classes", (id, d) => ({ id, subjectId: str(d.subjectId), name: str(d.name), teacher: str(d.teacher), addedLabel: str(d.addedLabel) }));
}
export function useChapters(): ChapterRow[] {
  return useCollection("chapters", (id, d) => ({ id, classId: str(d.classId), subjectId: str(d.subjectId), number: num(d.number), title: str(d.title) }));
}
export function useRecordings(): RecordingRow[] {
  return useCollection("recordings", (id, d) => ({
    id, classId: str(d.classId), chapterId: str(d.chapterId), number: num(d.number),
    title: str(d.title), duration: str(d.duration), url: d.url ? String(d.url) : null,
    teacher: str(d.teacher), addedLabel: str(d.addedLabel),
  }));
}
export function usePracticeFiles(): PracticeFileRow[] {
  return useCollection("practiceFiles", (id, d) => ({
    id, chapterId: str(d.chapterId), title: str(d.title),
    kind: d.kind === "pdf" ? "pdf" : "video", url: d.url ? String(d.url) : null,
  }));
}
export function useTests(): TestRow[] {
  return useCollection("tests", (id, d) => ({
    id, chapterId: str(d.chapterId), classId: str(d.classId), subjectId: str(d.subjectId),
    number: num(d.number), questionCount: num(d.questionCount), minutes: num(d.minutes, 0),
  }));
}
/* ------------------------------------------------------------------ */
/* Questions - ON-DEMAND only (no global listener)                     */
/* The questions collection is ~8,000 docs; a global onSnapshot on it  */
/* re-read the whole collection on every page load and on every Seed   */
/* write, which exhausted the Spark 50K/day read quota. Questions are  */
/* now fetched one test at a time (single-field where(testId) query,   */
/* no composite index needed) and cached in memory for the session.    */
/* Counts shown anywhere in the UI come from the test doc's stored     */
/* questionCount (kept true by the attach functions + recount below),  */
/* never from reading the questions themselves.                        */
/* ------------------------------------------------------------------ */

const questionsCache = new Map<string, QuestionRow[]>();

function mapQuestion(id: string, d: DocumentData): QuestionRow {
  return {
    id, testId: str(d.testId), number: num(d.number), text: str(d.text),
    options: arrStr(d.options), answer: num(d.answer),
  };
}

export async function fetchQuestionsForTest(testId: string): Promise<QuestionRow[]> {
  const hit = questionsCache.get(testId);
  if (hit) return hit;
  const snap = await getDocs(query(collection(db, "questions"), where("testId", "==", testId)));
  const rows = snap.docs.map((d) => mapQuestion(d.id, d.data())).sort((a, b) => a.number - b.number);
  if (rows.length > 0) questionsCache.set(testId, rows);
  return rows;
}

export async function fetchQuestionsForTests(testIds: string[]): Promise<QuestionRow[]> {
  const ids = [...new Set(testIds)];
  const groups = await Promise.all(ids.map((id) => fetchQuestionsForTest(id)));
  return groups.flat();
}

export function useTestQuestions(testId: string | null | undefined): { questions: QuestionRow[]; loading: boolean } {
  const cached = testId ? questionsCache.get(testId) : undefined;
  // State is keyed by testId and synced during render (not only in the
  // effect): otherwise the first paint after a testId change would show
  // the previous test's rows — or the "coming soon" empty state — before
  // the fetch even starts. loading is true whenever a network fetch is
  // actually needed, false when cached rows are in hand.
  const [state, setState] = useState<{ id: string | null | undefined; questions: QuestionRow[]; loading: boolean }>({
    id: testId, questions: cached ?? [], loading: !!testId && !cached,
  });
  if (state.id !== testId) {
    const hit = testId ? questionsCache.get(testId) : undefined;
    setState({ id: testId, questions: hit ?? [], loading: !!testId && !hit });
  }
  useEffect(() => {
    if (!testId) return;
    if (questionsCache.has(testId)) return;
    let cancelled = false;
    setState((s) => ({ ...s, loading: true }));
    fetchQuestionsForTest(testId).then((rows) => {
      if (cancelled) return;
      setState({ id: testId, questions: rows, loading: false });
    }).catch((err) => {
      if (cancelled) return;
      console.error("[firestore] fetch questions failed:", testId, err);
      setState({ id: testId, questions: [], loading: false });
    });
    return () => { cancelled = true; };
  }, [testId]);
  return { questions: state.questions, loading: state.loading };
}

export function invalidateQuestionsCache(testId?: string): void {
  if (testId) questionsCache.delete(testId);
  else questionsCache.clear();
}

export type RecountReport = { total: number; corrected: number; alreadyCorrect: number; errors: string[]; details: string[] };

/**
 * One-time admin recount: writes each test doc's true attached-question
 * count (via getCountFromServer - an aggregate count costs ~1 read per
 * 1,000 matched docs, far cheaper than reading the question docs) onto
 * the test doc as questionCount + minutes. Run once after the quota
 * reset, before Seed. Never throws for one bad test - errors are
 * collected and reported. Will fail while reads are still denied; that
 * is expected, not a bug.
 */
export async function recountTestQuestions(): Promise<RecountReport> {
  const snap = await getDocs(collection(db, "tests"));
  let corrected = 0;
  let alreadyCorrect = 0;
  const errors: string[] = [];
  const details: string[] = [];
  for (const t of snap.docs) {
    const testId = t.id;
    const d = t.data();
    try {
      const counted = (await getCountFromServer(query(collection(db, "questions"), where("testId", "==", testId)))).data().count;
      const storedCount = num(d.questionCount, 0);
      const storedMinutes = num(d.minutes, 0);
      if (counted !== storedCount || counted !== storedMinutes) {
        await updateDoc(doc(db, "tests", testId), { questionCount: counted, minutes: counted });
        corrected += 1;
        details.push(`Test ${testId} (Ch. ${String(d.chapterId ?? "")} Test ${num(d.number, 0)}): ${storedCount} -> ${counted}.`);
      } else {
        alreadyCorrect += 1;
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      errors.push(`Test ${testId}: ${msg}`);
      details.push(`Test ${testId}: failed - ${msg}`);
    }
  }
  return { total: snap.size, corrected, alreadyCorrect, errors, details };
}
export function useResults(): TestResult[] {
  return useCollection("testResults", (id, d) => ({
    id, userId: str(d.userId), userName: str(d.userName), testId: str(d.testId),
    chapterId: str(d.chapterId), chapterTitle: str(d.chapterTitle),
    practice: d.practice === true, score: num(d.score), total: num(d.total),
    correct: num(d.correct), answered: num(d.answered), timeUsedSec: num(d.timeUsedSec),
    answers: Array.isArray(d.answers) ? (d.answers as number[]) : [],
    flagged: Array.isArray(d.flagged) ? (d.flagged as number[]) : [],
    perQuestionSec: Array.isArray(d.perQuestionSec) ? (d.perQuestionSec as number[]) : [],
    pointsEarned: num(d.pointsEarned), createdAt: num(d.createdAt, 0),
  }));
}
export function useQueries(): QueryPost[] {
  return useCollection("queries", (id, d) => ({
    id, authorId: str(d.authorId), authorName: str(d.authorName), subject: str(d.subject),
    chapterId: str(d.chapterId), chapterTitle: str(d.chapterTitle), title: str(d.title),
    details: str(d.details), meToo: arrStr(d.meToo),
    status: d.status === "answered" ? "answered" : "open",
    replies: Array.isArray(d.replies) ? (d.replies as QueryPost["replies"]) : [],
    createdAt: num(d.createdAt, 0),
  }));
}
export function useNotices(): NoticeRow[] {
  return useCollection("notices", (id, d) => ({
    id, title: str(d.title), body: str(d.body), createdAt: num(d.createdAt, 0), authorName: str(d.authorName), category: str(d.category, "General"),
  }));
}
export function useGuilds(): GuildRow[] {
  return useCollection("guilds", (id, d) => ({
    id, name: str(d.name), color: str(d.color, "#1a1a1a"), emblem: str(d.emblem, "castle"),
    founderId: str(d.founderId), founderName: str(d.founderName),
    members: arrStr(d.members), wins: num(d.wins), createdAt: num(d.createdAt, 0),
  }));
}
export function useDuels(): DuelRow[] {
  return useCollection("duels", (id, d) => ({
    id, challengerId: str(d.challengerId), challengerName: str(d.challengerName),
    opponentId: str(d.opponentId), opponentName: str(d.opponentName),
    testId: str(d.testId), chapterTitle: str(d.chapterTitle),
    challengerScore: num(d.challengerScore), challengerTotal: num(d.challengerTotal),
    challengerTimeSec: num(d.challengerTimeSec),
    opponentScore: d.opponentScore == null ? null : num(d.opponentScore),
    opponentTotal: num(d.opponentTotal), opponentTimeSec: d.opponentTimeSec == null ? null : num(d.opponentTimeSec),
    status: d.status === "done" ? "done" : "pending",
    winnerId: d.winnerId ? String(d.winnerId) : null,
    expiresAt: num(d.expiresAt), createdAt: num(d.createdAt, 0),
  }));
}
export function useTugMatches(): TugMatch[] {
  return useCollection("tugMatches", (id, d) => ({
    id, playerAId: str(d.playerAId), playerAName: str(d.playerAName),
    playerBId: str(d.playerBId), playerBName: str(d.playerBName),
    chapterTitle: str(d.chapterTitle), status: d.status === "playing" ? "playing" : d.status === "finished" ? "finished" : "waiting",
    rope: num(d.rope), round: num(d.round, 1), roundsA: num(d.roundsA), roundsB: num(d.roundsB),
    questionIdx: num(d.questionIdx), winnerId: d.winnerId ? String(d.winnerId) : null,
    createdAt: num(d.createdAt, 0), updatedAt: num(d.updatedAt, 0),
  }));
}
export function useWallSettings(): WallSettings {
  const [w, setW] = useState<WallSettings>({ ...DEFAULT_WALL, tomatoes: {} });
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "settings", "wall"), (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      setW({
        sign: str(d.sign, DEFAULT_WALL.sign),
        intro: str(d.intro, DEFAULT_WALL.intro),
        notes: Array.isArray(d.notes) && d.notes.length ? (d.notes as string[]) : DEFAULT_WALL.notes,
        newspaperHeadline: str(d.newspaperHeadline, DEFAULT_WALL.newspaperHeadline),
        newspaperBody: str(d.newspaperBody, DEFAULT_WALL.newspaperBody),
        tomatoes: (d.tomatoes && typeof d.tomatoes === "object" ? d.tomatoes : {}) as Record<string, number>,
      });
    }, () => undefined);
    return unsub;
  }, []);
  return w;
}

/* ------------------------------------------------------------------ */
/* Guild Wars — weekly cycle (Mon–Sun, Pakistan time)                  */
/*                                                                     */
/* Weekly score = right answers that week. Test results already       */
/* include duel goes (the duel player saves a non-practice result),   */
/* so summing testResults counts tests AND duels exactly once.        */
/* Custom practice (practice=true) never counts.                       */
/*                                                                     */
/* Rollover is lazy: the first signed-in load of a new week settles   */
/* last week in one transaction — winner guild wins+1, every member   */
/* who contributed right answers gets +100 (stored cumulatively in    */
/* settings/guildWars.awards and added by scoreboardFor), and the     */
/* last-week banner data is recorded. settledWeekKey makes it         */
/* idempotent across clients. Membership is read as of settle time.   */
/* ------------------------------------------------------------------ */

export type GuildWarState = {
  settledWeekKey: string;
  lastWeekGuildId: string;
  lastWeekGuildName: string;
  lastWeekScore: number;
  lastWeekContributors: string[];
  awards: Record<string, number>;
};

export const EMPTY_GUILD_WAR: GuildWarState = {
  settledWeekKey: "", lastWeekGuildId: "", lastWeekGuildName: "",
  lastWeekScore: 0, lastWeekContributors: [], awards: {},
};

export function useGuildWarState(): { state: GuildWarState; loaded: boolean } {
  const [state, setState] = useState<GuildWarState>(EMPTY_GUILD_WAR);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "settings", "guildWars"), (snap) => {
      setLoaded(true);
      if (!snap.exists()) { setState(EMPTY_GUILD_WAR); return; }
      const d = snap.data();
      setState({
        settledWeekKey: str(d.settledWeekKey),
        lastWeekGuildId: str(d.lastWeekGuildId),
        lastWeekGuildName: str(d.lastWeekGuildName),
        lastWeekScore: num(d.lastWeekScore),
        lastWeekContributors: arrStr(d.lastWeekContributors),
        awards: (d.awards && typeof d.awards === "object" ? d.awards : {}) as Record<string, number>,
      });
    }, (err) => {
      console.error("[firestore] listen failed:", "settings/guildWars", err.code, err.message);
      setLoaded(true);
    });
    return unsub;
  }, []);
  return { state, loaded };
}

/** Current Mon–Sun week in Pakistan time. `start`/`end` are epoch ms;
    `key` is the Monday's PKT date (YYYY-MM-DD); `monday` is that date
    as a wall-clock Date for labels. */
export function guildWeek(now = new Date()): { start: number; end: number; key: string; monday: Date } {
  const pk = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Karachi" }));
  const monday = new Date(pk);
  monday.setDate(pk.getDate() - ((pk.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  // monday is PKT wall-clock read as local time; shift by the offset
  // difference (now - pk) to get the true epoch of Monday 00:00 PKT.
  const start = monday.getTime() + (now.getTime() - pk.getTime());
  const pad = (n: number) => String(n).padStart(2, "0");
  const key = `${monday.getFullYear()}-${pad(monday.getMonth() + 1)}-${pad(monday.getDate())}`;
  return { start, end: start + 7 * 86_400_000, key, monday };
}

export function previousGuildWeekKey(): string {
  return guildWeek(new Date(guildWeek().start - 7 * 86_400_000 + 3_600_000)).key;
}

/** Right answers per user in [start, end), tests + duels, no practice. */
export function weeklyRightAnswers(results: TestResult[], start: number, end: number): Map<string, number> {
  const map = new Map<string, number>();
  for (const r of results) {
    if (r.practice || r.createdAt < start || r.createdAt >= end) continue;
    map.set(r.userId, (map.get(r.userId) ?? 0) + r.correct);
  }
  return map;
}

/** Settle last week if it has not been settled yet. Safe to call from
    any signed-in client; the transaction re-checks settledWeekKey. */
export async function settleGuildWeek(guilds: GuildRow[], results: TestResult[]): Promise<void> {
  const cur = guildWeek();
  const prevStart = cur.start - 7 * 86_400_000;
  const prevKey = previousGuildWeekKey();
  const right = weeklyRightAnswers(results, prevStart, cur.start);
  let winner: GuildRow | null = null;
  let best = 0;
  let contributors: string[] = [];
  for (const g of guilds) {
    const score = g.members.reduce((a, m) => a + (right.get(m) ?? 0), 0);
    if (score > best) {
      best = score;
      winner = g;
      contributors = g.members.filter((m) => (right.get(m) ?? 0) > 0);
    }
  }
  await runTransaction(db, async (tx) => {
    const ref = doc(db, "settings", "guildWars");
    const snap = await tx.get(ref);
    const d = snap.exists() ? snap.data() : {};
    if (d.settledWeekKey === prevKey) return; // already settled
    const awards: Record<string, number> = { ...((d.awards as Record<string, number>) ?? {}) };
    if (winner) {
      for (const uid of contributors) awards[uid] = (awards[uid] ?? 0) + 100;
      const gref = doc(db, "guilds", winner.id);
      const gsnap = await tx.get(gref);
      if (gsnap.exists()) tx.update(gref, { wins: num(gsnap.data().wins) + 1 });
    }
    tx.set(ref, {
      settledWeekKey: prevKey,
      lastWeekGuildId: winner?.id ?? "",
      lastWeekGuildName: winner?.name ?? "",
      lastWeekScore: best,
      lastWeekContributors: contributors,
      awards,
      updatedAtMs: Date.now(),
    }, { merge: true });
  });
}

/* ------------------------------------------------------------------ */
/* Presence + streak                                                   */
/* ------------------------------------------------------------------ */

export async function touchPresence(uid: string, profile: UserProfile | null): Promise<void> {
  const patch: Record<string, unknown> = { lastSeen: Date.now() };
  if (profile) {
    const today = karachiDay();
    if (profile.lastActiveDay !== today) {
      const yesterday = karachiDay(new Date(Date.now() - 86_400_000));
      patch.streak = profile.lastActiveDay === yesterday ? profile.streak + 1 : 1;
      patch.lastActiveDay = today;
    }
  }
  await updateDoc(doc(db, "users", uid), patch);
}

export async function updateProfileDoc(uid: string, patch: Partial<UserProfile>): Promise<void> {
  await updateDoc(doc(db, "users", uid), patch as Record<string, unknown>);
}

/* ------------------------------------------------------------------ */
/* Scoring — computed from REAL results only                           */
/* ------------------------------------------------------------------ */

export type Scoreboard = { points: number; testsDone: number; chaptersRanked: number; wins: number };

export function scoreboardFor(uid: string, results: TestResult[], duels: DuelRow[], tug: TugMatch[], bonusPoints = 0): Scoreboard {
  // bonusPoints = cumulative Guild Wars +100 weekly-win awards
  // (settings/guildWars.awards), passed in by callers via the store.
  let points = bonusPoints;
  let testsDone = 0;
  const chapters = new Set<string>();
  let wins = 0;
  for (const r of results) {
    if (r.userId !== uid) continue;
    testsDone += 1;
    if (!r.practice) {
      points += r.pointsEarned;
      chapters.add(r.chapterId);
    }
  }
  for (const d of duels) {
    if (d.status !== "done" || !d.winnerId) continue;
    if (d.winnerId === uid) { points += 50; wins += 1; }
    else if (d.challengerId === uid || d.opponentId === uid) points -= 20;
  }
  for (const m of tug) {
    if (m.status !== "finished" || !m.winnerId) continue;
    if (m.winnerId === uid) { points += 50; wins += 1; }
    else if (m.playerAId === uid || m.playerBId === uid) points -= 10;
  }
  return { points: Math.max(0, points), testsDone, chaptersRanked: chapters.size, wins };
}

export function rankName(bestPct: number | null): string {
  if (bestPct == null) return "Not started";
  if (bestPct >= 90) return "Master";
  if (bestPct >= 75) return "Expert";
  if (bestPct >= 60) return "Proficient";
  if (bestPct >= 40) return "Apprentice";
  return "Rookie";
}

/* ------------------------------------------------------------------ */
/* Writers                                                             */
/* ------------------------------------------------------------------ */

export async function saveResult(r: Omit<TestResult, "id">): Promise<string> {
  const ref = await addDoc(collection(db, "testResults"), { ...r, createdAt: r.createdAt || Date.now() });
  return ref.id;
}

export async function postQuery(q: Omit<QueryPost, "id" | "meToo" | "replies" | "status" | "createdAt">): Promise<void> {
  await addDoc(collection(db, "queries"), { ...q, meToo: [], status: "open", replies: [], createdAt: Date.now() });
}
export async function updateQuery(id: string, patch: Partial<QueryPost>): Promise<void> {
  await updateDoc(doc(db, "queries", id), patch as Record<string, unknown>);
}
export async function deleteQuery(id: string): Promise<void> {
  await deleteDoc(doc(db, "queries", id));
}

export async function saveNotice(n: { title: string; body: string; authorName: string; category?: string }): Promise<void> {
  await addDoc(collection(db, "notices"), { ...n, createdAt: Date.now() });
}
export async function deleteNotice(id: string): Promise<void> {
  await deleteDoc(doc(db, "notices", id));
}

export async function createGuild(g: { name: string; color: string; emblem: string; founderId: string; founderName: string }): Promise<void> {
  await addDoc(collection(db, "guilds"), { ...g, members: [g.founderId], wins: 0, createdAt: Date.now() });
}
export async function updateGuild(id: string, patch: Partial<GuildRow>): Promise<void> {
  await updateDoc(doc(db, "guilds", id), patch as Record<string, unknown>);
}
export async function deleteGuild(id: string): Promise<void> {
  await deleteDoc(doc(db, "guilds", id));
}

export async function createDuel(d: Omit<DuelRow, "id" | "opponentScore" | "opponentTimeSec" | "status" | "winnerId" | "createdAt">): Promise<string> {
  const ref = await addDoc(collection(db, "duels"), { ...d, opponentScore: null, opponentTimeSec: null, status: "pending", winnerId: null, createdAt: Date.now() });
  return ref.id;
}
export async function updateDuel(id: string, patch: Partial<DuelRow>): Promise<void> {
  await updateDoc(doc(db, "duels", id), patch as Record<string, unknown>);
}

export async function createTugMatch(m: Omit<TugMatch, "id" | "status" | "rope" | "round" | "roundsA" | "roundsB" | "questionIdx" | "winnerId" | "createdAt" | "updatedAt">): Promise<string> {
  const ref = await addDoc(collection(db, "tugMatches"), { ...m, status: "waiting", rope: 0, round: 1, roundsA: 0, roundsB: 0, questionIdx: 0, winnerId: null, createdAt: Date.now(), updatedAt: Date.now() });
  return ref.id;
}
export async function updateTugMatch(id: string, patch: Partial<TugMatch>): Promise<void> {
  await updateDoc(doc(db, "tugMatches", id), { ...patch, updatedAt: Date.now() } as Record<string, unknown>);
}

export async function saveWallSettings(w: Omit<WallSettings, "tomatoes">): Promise<void> {
  await setDoc(doc(db, "settings", "wall"), { ...w, updatedAtMs: Date.now() }, { merge: true });
}
export async function throwTomato(uid: string, current: number): Promise<void> {
  await setDoc(doc(db, "settings", "wall"), { tomatoes: { [uid]: current + 1 } }, { merge: true });
}

export async function setUserStatus(uid: string, status: UserProfile["status"]): Promise<void> {
  await updateDoc(doc(db, "users", uid), { status });
}
export async function deleteUserDoc(uid: string): Promise<void> {
  await deleteDoc(doc(db, "users", uid));
}

// Generic admin CRUD for content collections.
export async function adminAdd(path: string, data: Record<string, unknown>): Promise<string> {
  const ref = await addDoc(collection(db, path), data);
  return ref.id;
}
export async function adminUpdate(path: string, id: string, data: Record<string, unknown>): Promise<void> {
  await updateDoc(doc(db, path, id), data);
}
export async function adminDelete(path: string, id: string): Promise<void> {
  await deleteDoc(doc(db, path, id));
}

/* ------------------------------------------------------------------ */
/* Seeding — Admin → Content → "Seed initial data". Writes ONLY when   */
/* the collections are empty, so it never overwrites real data.        */
/* ------------------------------------------------------------------ */

export type SeedReport = { subjects: number; classes: number; chapters: number; recordings: number; practiceFiles: number; tests: number; questions: number; guilds: number; queries: number; ch1Notes: string[]; packNotes: string[]; marathonNotes: string[]; mathsBookNotes: string[]; ecatNotes: string[]; athensNotes: string[]; derivSheetNotes: string[]; derivSheets2Notes: string[] };

export type Ch1AttachStatus = "attached" | "already" | "not-found" | "error";
export type Ch1AttachReport = { chapterId: string; status: Ch1AttachStatus; count: number; detail: string };

/**
 * Attach the 11 real Ch.1 questions to BOTH classes' Ch.1 Test 1
 * (Aftab + Hashim), once each. Uses single-field queries only
 * (chapterId, then testId) with the Test-1 pick done client-side: the
 * earlier version used a compound where(chapterId) + where(number)
 * query, which needs a composite index that may not exist in the
 * project — after a re-seed Hashim's Ch.1 still showed 0 Q while
 * Aftab's showed 11. Idempotent per test: a test that already has
 * questions is skipped, never duplicated. Per-chapter results are
 * returned so the admin can SEE what happened instead of guessing.
 */
export async function attachCh1Questions(): Promise<Ch1AttachReport[]> {
  const out: Ch1AttachReport[] = [];
  for (const chapterId of ["maths-aftab-ch1", "maths-hashim-ch1"]) {
    const label = chapterId === "maths-aftab-ch1" ? "Aftab Ch.1" : "Hashim Ch.1";
    try {
      const snap = await getDocs(query(collection(db, "tests"), where("chapterId", "==", chapterId)));
      const testDoc = snap.docs.find((d) => num(d.data().number, 0) === 1) ?? null;
      if (!testDoc) {
        out.push({ chapterId, status: "not-found", count: 0, detail: `${label}: Test 1 not found — no questions attached.` });
        continue;
      }
      const testId = testDoc.id;
      const existing = await getDocs(query(collection(db, "questions"), where("testId", "==", testId), limit(1)));
      if (!existing.empty) {
        out.push({ chapterId, status: "already", count: 0, detail: `${label}: already has questions — skipped.` });
        continue;
      }
      for (let i = 0; i < REAL_CH1_QUESTIONS.length; i++) {
        const q = REAL_CH1_QUESTIONS[i];
        await addDoc(collection(db, "questions"), { testId, number: i + 1, text: q.text, options: q.options, answer: q.answer });
      }
      await updateDoc(doc(db, "tests", testId), { questionCount: REAL_CH1_QUESTIONS.length, minutes: REAL_CH1_QUESTIONS.length });
      invalidateQuestionsCache(testId);
      out.push({ chapterId, status: "attached", count: REAL_CH1_QUESTIONS.length, detail: `${label}: attached ${REAL_CH1_QUESTIONS.length} questions.` });
    } catch (e) {
      out.push({ chapterId, status: "error", count: 0, detail: `${label}: failed — ${e instanceof Error ? e.message : String(e)}` });
    }
  }
  return out;
}

/**
 * Attach Starter Pack 1 (36 MegaLecture exam-style MCQs: 12 Maths, 12
 * Physics, 12 English) to the three revision/general Test 1s. Same
 * pattern as attachCh1Questions(): single-field queries only, idempotent
 * per test — a test that already has questions is skipped, never
 * duplicated. Per-target results are returned so the admin can SEE what
 * happened instead of guessing.
 */
export async function attachStarterPackQuestions(): Promise<Ch1AttachReport[]> {
  const out: Ch1AttachReport[] = [];
  for (const target of STARTER_PACK_TARGETS) {
    try {
      const snap = await getDocs(query(collection(db, "tests"), where("chapterId", "==", target.chapterId)));
      const testDoc = snap.docs.find((d) => num(d.data().number, 0) === 1) ?? null;
      if (!testDoc) {
        out.push({ chapterId: target.chapterId, status: "not-found", count: 0, detail: `${target.label}: Test 1 not found — no questions attached.` });
        continue;
      }
      const testId = testDoc.id;
      const existing = await getDocs(query(collection(db, "questions"), where("testId", "==", testId), limit(1)));
      if (!existing.empty) {
        out.push({ chapterId: target.chapterId, status: "already", count: 0, detail: `${target.label}: already has questions — skipped.` });
        continue;
      }
      for (let i = 0; i < target.questions.length; i++) {
        const q = target.questions[i];
        await addDoc(collection(db, "questions"), { testId, number: i + 1, text: q.text, options: q.options, answer: q.answer });
      }
      await updateDoc(doc(db, "tests", testId), { questionCount: target.questions.length, minutes: target.questions.length });
      invalidateQuestionsCache(testId);
      out.push({ chapterId: target.chapterId, status: "attached", count: target.questions.length, detail: `${target.label}: attached ${target.questions.length} questions.` });
    } catch (e) {
      out.push({ chapterId: target.chapterId, status: "error", count: 0, detail: `${target.label}: failed — ${e instanceof Error ? e.message : String(e)}` });
    }
  }
  return out;
}

/**
 * Attach the Physics Marathon (262 Bilal Zia MCQs) to Test 1 of each
 * chapter in ALL THREE Physics classes (Bilal, Rashid, Ronald) — the
 * classes share the same syllabus chapter titles, so the same chapter's
 * questions belong in each class. Same pattern as
 * attachStarterPackQuestions(): single-field queries only, idempotent
 * per test — a test that already has questions is skipped, never
 * duplicated. Chapters with no marathon questions (1, 17, 25, 26)
 * simply produce no targets. Per-target results are returned so the
 * admin can SEE what happened instead of guessing.
 */
export async function attachPhysicsMarathonQuestions(): Promise<Ch1AttachReport[]> {
  const out: Ch1AttachReport[] = [];
  const physicsClasses = CLASSES.filter((c) => c.subjectId === "physics");
  for (const group of PHYSICS_MARATHON_CHAPTERS) {
    for (const cls of physicsClasses) {
      if (group.chapter > cls.chapterCount) continue;
      const chapterId = `${cls.id}-ch${group.chapter}`;
      const label = `${cls.teacher} Ch.${group.chapter} ${group.label}`;
      try {
        const snap = await getDocs(query(collection(db, "tests"), where("chapterId", "==", chapterId)));
        const testDoc = snap.docs.find((d) => num(d.data().number, 0) === 1) ?? null;
        if (!testDoc) {
          out.push({ chapterId, status: "not-found", count: 0, detail: `${label}: Test 1 not found — no questions attached.` });
          continue;
        }
        const testId = testDoc.id;
        const existing = await getDocs(query(collection(db, "questions"), where("testId", "==", testId), limit(1)));
        if (!existing.empty) {
          out.push({ chapterId, status: "already", count: 0, detail: `${label}: already has questions — skipped.` });
          continue;
        }
        for (let i = 0; i < group.questions.length; i++) {
          const q = group.questions[i];
          await addDoc(collection(db, "questions"), { testId, number: i + 1, text: q.text, options: q.options, answer: q.answer });
        }
        await updateDoc(doc(db, "tests", testId), { questionCount: group.questions.length, minutes: group.questions.length });
        invalidateQuestionsCache(testId);
        out.push({ chapterId, status: "attached", count: group.questions.length, detail: `${label}: attached ${group.questions.length} questions.` });
      } catch (e) {
        out.push({ chapterId, status: "error", count: 0, detail: `${label}: failed — ${e instanceof Error ? e.message : String(e)}` });
      }
    }
  }
  return out;
}

/**
 * Attach the Maths Book (2,252 solved Hashim Zia MathsFlix ECAT MCQs)
 * to Test 1 of each Maths chapter in BOTH Maths classes (Aftab 19 ch,
 * Hashim 17 ch) — the classes share the same syllabus chapter titles,
 * so the same chapter's questions belong in each class. Same pattern as
 * attachPhysicsMarathonQuestions(): single-field queries only, idempotent
 * per test — a test that already has questions is skipped, never
 * duplicated. EXCEPTION: Ch.1 Test 1 already holds the 11 real Ch.1
 * questions, so the book's Ch.1 questions attach to a NEW Test 2
 * (created if missing). Ch.18 attaches to Aftab only; Ch.19 has no book
 * questions. Per-target results are returned so the admin can SEE what
 * happened instead of guessing.
 */
export async function attachMathsBookQuestions(): Promise<Ch1AttachReport[]> {
  const out: Ch1AttachReport[] = [];
  const mathsClasses = CLASSES.filter((c) => c.subjectId === "maths");
  for (const group of MATHS_BOOK_CHAPTERS) {
    for (const cls of mathsClasses) {
      if (group.chapter > cls.chapterCount) continue;
      const chapterId = `${cls.id}-ch${group.chapter}`;
      const label = `${cls.teacher} Ch.${group.chapter} ${group.label}`;
      const targetNumber = group.chapter === 1 ? 2 : 1;
      try {
        const snap = await getDocs(query(collection(db, "tests"), where("chapterId", "==", chapterId)));
        const found = snap.docs.find((d) => num(d.data().number, 0) === targetNumber) ?? null;
        let testId: string | null = found ? found.id : null;
        if (!testId && targetNumber === 2) {
          const ref = await addDoc(collection(db, "tests"), {
            chapterId, classId: cls.id, subjectId: cls.subjectId,
            number: 2, questionCount: 0, minutes: 0,
          });
          testId = ref.id;
        }
        if (!testId) {
          out.push({ chapterId, status: "not-found", count: 0, detail: `${label}: Test ${targetNumber} not found — no questions attached.` });
          continue;
        }
        const existing = await getDocs(query(collection(db, "questions"), where("testId", "==", testId), limit(1)));
        if (!existing.empty) {
          out.push({ chapterId, status: "already", count: 0, detail: `${label}: Test ${targetNumber} already has questions — skipped.` });
          continue;
        }
        for (let i = 0; i < group.questions.length; i++) {
          const q = group.questions[i];
          await addDoc(collection(db, "questions"), { testId, number: i + 1, text: q.text, options: q.options, answer: q.answer });
        }
        await updateDoc(doc(db, "tests", testId), { questionCount: group.questions.length, minutes: group.questions.length });
        invalidateQuestionsCache(testId);
        out.push({ chapterId, status: "attached", count: group.questions.length, detail: `${label}: Test ${targetNumber} attached ${group.questions.length} questions.` });
      } catch (e) {
        out.push({ chapterId, status: "error", count: 0, detail: `${label}: failed — ${e instanceof Error ? e.message : String(e)}` });
      }
    }
  }
  return out;
}

/**
 * Attach the ECAT past papers + practice (910 real MCQs: GIKI official
 * sample 19, MegaLecture NET-style 90, NUST recall 531, STARS academy
 * 182, FAST practice 88) — one test per (source, chapter), in EVERY
 * class of that subject (chapter-count guard). Test 1 already holds the
 * Marathon / Maths Book questions in most chapters, so each group goes
 * into a NEW test (next free number for that chapter) carrying the
 * source label — e.g. "GIKI official sample" — so the Practice page
 * shows what the material is. Only the GIKI sample is official; the
 * labels say so. Same pattern as attachMathsBookQuestions():
 * single-field queries only, idempotent per labelled test — a labelled
 * test that already has questions is skipped, never duplicated. A
 * labelled test that exists but is empty (interrupted attach) is
 * re-used instead of creating a duplicate.
 */
export async function attachEcatPastPapersQuestions(): Promise<Ch1AttachReport[]> {
  const out: Ch1AttachReport[] = [];
  for (const group of ECAT_PAST_PAPER_GROUPS) {
    const subjectClasses = CLASSES.filter((c) => c.subjectId === group.subject);
    for (const cls of subjectClasses) {
      if (group.chapter > cls.chapterCount) continue;
      const chapterTitle = chaptersForClass(cls)[group.chapter - 1] ?? `Chapter ${group.chapter}`;
      const chapterId = `${cls.id}-ch${group.chapter}`;
      const label = `${cls.teacher} Ch.${group.chapter} ${chapterTitle} — ${group.sourceLabel}`;
      try {
        const snap = await getDocs(query(collection(db, "tests"), where("chapterId", "==", chapterId)));
        const docs = snap.docs;
        const labelled = docs.filter((d) => d.data().label === group.sourceLabel);
        let testId: string | null = null;
        let testNumber = 0;
        for (const d of labelled) {
          const existing = await getDocs(query(collection(db, "questions"), where("testId", "==", d.id), limit(1)));
          if (!existing.empty) {
            out.push({ chapterId, status: "already", count: 0, detail: `${label}: already has questions — skipped.` });
            testId = "done";
            break;
          }
          testId = d.id;
          testNumber = num(d.data().number, 0);
          break;
        }
        if (testId === "done") continue;
        if (!testId) {
          testNumber = docs.reduce((m, d) => Math.max(m, num(d.data().number, 0)), 0) + 1;
          const ref = await addDoc(collection(db, "tests"), {
            chapterId, classId: cls.id, subjectId: cls.subjectId,
            number: testNumber, questionCount: 0, minutes: 0, label: group.sourceLabel,
          });
          testId = ref.id;
        }
        for (let i = 0; i < group.questions.length; i++) {
          const q = group.questions[i];
          await addDoc(collection(db, "questions"), { testId, number: i + 1, text: q.text, options: q.options, answer: q.answer });
        }
        await updateDoc(doc(db, "tests", testId), { questionCount: group.questions.length, minutes: group.questions.length });
        invalidateQuestionsCache(testId);
        out.push({ chapterId, status: "attached", count: group.questions.length, detail: `${label}: Test ${testNumber} attached ${group.questions.length} questions.` });
      } catch (e) {
        out.push({ chapterId, status: "error", count: 0, detail: `${label}: failed — ${e instanceof Error ? e.message : String(e)}` });
      }
    }
  }
  return out;
}

export async function attachAthensPaperQuestions(): Promise<Ch1AttachReport[]> {
  const out: Ch1AttachReport[] = [];
  for (const group of ATHENS_PAPER_GROUPS) {
    const subjectClasses = CLASSES.filter((c) => c.subjectId === group.subject);
    for (const cls of subjectClasses) {
      if (group.chapter > cls.chapterCount) continue;
      const chapterTitle = chaptersForClass(cls)[group.chapter - 1] ?? `Chapter ${group.chapter}`;
      const chapterId = `${cls.id}-ch${group.chapter}`;
      const label = `${cls.teacher} Ch.${group.chapter} ${chapterTitle} — ${group.sourceLabel}`;
      try {
        const snap = await getDocs(query(collection(db, "tests"), where("chapterId", "==", chapterId)));
        const docs = snap.docs;
        const labelled = docs.filter((d) => d.data().label === group.sourceLabel);
        let testId: string | null = null;
        let testNumber = 0;
        for (const d of labelled) {
          const existing = await getDocs(query(collection(db, "questions"), where("testId", "==", d.id), limit(1)));
          if (!existing.empty) {
            out.push({ chapterId, status: "already", count: 0, detail: `${label}: already has questions — skipped.` });
            testId = "done";
            break;
          }
          testId = d.id;
          testNumber = num(d.data().number, 0);
          break;
        }
        if (testId === "done") continue;
        if (!testId) {
          testNumber = docs.reduce((m, d) => Math.max(m, num(d.data().number, 0)), 0) + 1;
          const ref = await addDoc(collection(db, "tests"), {
            chapterId, classId: cls.id, subjectId: cls.subjectId,
            number: testNumber, questionCount: 0, minutes: 0, label: group.sourceLabel,
          });
          testId = ref.id;
        }
        for (let i = 0; i < group.questions.length; i++) {
          const q = group.questions[i];
          await addDoc(collection(db, "questions"), { testId, number: i + 1, text: q.text, options: q.options, answer: q.answer });
        }
        await updateDoc(doc(db, "tests", testId), { questionCount: group.questions.length, minutes: group.questions.length });
        invalidateQuestionsCache(testId);
        out.push({ chapterId, status: "attached", count: group.questions.length, detail: `${label}: Test ${testNumber} attached ${group.questions.length} questions.` });
      } catch (e) {
        out.push({ chapterId, status: "error", count: 0, detail: `${label}: failed — ${e instanceof Error ? e.message : String(e)}` });
      }
    }
  }
  return out;
}

export async function attachDerivativesSheetQuestions(): Promise<Ch1AttachReport[]> {
  return attachDerivativesSheetGroups(DERIVATIVES_SHEET_GROUPS);
}

export async function attachDerivativesSheets2Questions(): Promise<Ch1AttachReport[]> {
  return attachDerivativesSheetGroups(DERIVATIVES_SHEETS2_GROUPS);
}

async function attachDerivativesSheetGroups(groups: DerivativesSheetGroup[]): Promise<Ch1AttachReport[]> {
  const out: Ch1AttachReport[] = [];
  for (const group of groups) {
    const subjectClasses = CLASSES.filter((c) => c.subjectId === group.subject);
    for (const cls of subjectClasses) {
      if (group.chapter > cls.chapterCount) continue;
      const chapterTitle = chaptersForClass(cls)[group.chapter - 1] ?? `Chapter ${group.chapter}`;
      const chapterId = `${cls.id}-ch${group.chapter}`;
      const label = `${cls.teacher} Ch.${group.chapter} ${chapterTitle} — ${group.sourceLabel}`;
      try {
        const snap = await getDocs(query(collection(db, "tests"), where("chapterId", "==", chapterId)));
        const docs = snap.docs;
        const labelled = docs.filter((d) => d.data().label === group.sourceLabel);
        let testId: string | null = null;
        let testNumber = 0;
        for (const d of labelled) {
          const existing = await getDocs(query(collection(db, "questions"), where("testId", "==", d.id), limit(1)));
          if (!existing.empty) {
            out.push({ chapterId, status: "already", count: 0, detail: `${label}: already has questions — skipped.` });
            testId = "done";
            break;
          }
          testId = d.id;
          testNumber = num(d.data().number, 0);
          break;
        }
        if (testId === "done") continue;
        if (!testId) {
          testNumber = docs.reduce((m, d) => Math.max(m, num(d.data().number, 0)), 0) + 1;
          const ref = await addDoc(collection(db, "tests"), {
            chapterId, classId: cls.id, subjectId: cls.subjectId,
            number: testNumber, questionCount: 0, minutes: 0, label: group.sourceLabel,
          });
          testId = ref.id;
        }
        for (let i = 0; i < group.questions.length; i++) {
          const q = group.questions[i];
          await addDoc(collection(db, "questions"), { testId, number: i + 1, text: q.text, options: q.options, answer: q.answer });
        }
        await updateDoc(doc(db, "tests", testId), { questionCount: group.questions.length, minutes: group.questions.length });
        invalidateQuestionsCache(testId);
        out.push({ chapterId, status: "attached", count: group.questions.length, detail: `${label}: Test ${testNumber} attached ${group.questions.length} questions.` });
      } catch (e) {
        out.push({ chapterId, status: "error", count: 0, detail: `${label}: failed — ${e instanceof Error ? e.message : String(e)}` });
      }
    }
  }
  return out;
}

export async function seedFirestore(): Promise<SeedReport> {
  const report: SeedReport = { subjects: 0, classes: 0, chapters: 0, recordings: 0, practiceFiles: 0, tests: 0, questions: 0, guilds: 0, queries: 0, ch1Notes: [], packNotes: [], marathonNotes: [], mathsBookNotes: [], ecatNotes: [], athensNotes: [], derivSheetNotes: [], derivSheets2Notes: [] };
  const empty = async (path: string) => (await getDocs(query(collection(db, path), limit(1)))).empty;

  if (await empty("subjects")) {
    for (const s of SUBJECTS) {
      await setDoc(doc(db, "subjects", s.id), { name: s.name, color: s.color, icon: s.icon });
      report.subjects += 1;
    }
  }
  if (await empty("classes")) {
    for (const c of CLASSES) {
      await setDoc(doc(db, "classes", c.id), { subjectId: c.subjectId, name: c.name, teacher: c.teacher, addedLabel: c.addedLabel });
      report.classes += 1;
    }
  }

  const chaptersEmpty = await empty("chapters");
  const recordingsEmpty = await empty("recordings");
  const filesEmpty = await empty("practiceFiles");
  const testsEmpty = await empty("tests");

  // Practice-file distribution: fixed counts first, then the rest of
  // the 93 total spread one per chapter, round-robin.
  const practiceCounts = new Map<string, number>();
  // Global practice distribution: fixed chapters keep their counts;
  // remaining 93 − fixedSum files go 1 each to the earliest chapters
  // without a fixed count.
  const fixedPracticeTotal = Object.values(PRACTICE_FIXED).flatMap((f) => Object.values(f)).reduce((a, b) => a + b, 0);
  let practiceLeft = PRACTICE_TOTAL - fixedPracticeTotal;
  for (const cls of CLASSES) {
    const titles = chaptersForClass(cls);
    const fixed = PRACTICE_FIXED[cls.id] ?? {};
    for (let i = 0; i < titles.length; i++) {
      const n = i + 1;
      if (fixed[n] != null) { practiceCounts.set(`${cls.id}:${n}`, fixed[n]); continue; }
      if (practiceLeft > 0) { practiceCounts.set(`${cls.id}:${n}`, 1); practiceLeft -= 1; }
      else practiceCounts.set(`${cls.id}:${n}`, 0);
    }
  }

  if (chaptersEmpty || recordingsEmpty || filesEmpty || testsEmpty) {
    for (const cls of CLASSES) {
      const titles = chaptersForClass(cls);
      const recCounts = distribute(cls.recordingTotal, cls.chapterCount, RECORDING_FIXED[cls.id] ?? {});
      for (let i = 0; i < titles.length; i++) {
        const n = i + 1;
        const chapterId = `${cls.id}-ch${n}`;
        if (chaptersEmpty) {
          await setDoc(doc(db, "chapters", chapterId), { classId: cls.id, subjectId: cls.subjectId, number: n, title: titles[i] });
          report.chapters += 1;
        }
        if (recordingsEmpty) {
          for (let r = 1; r <= recCounts[i]; r++) {
            await addDoc(collection(db, "recordings"), {
              classId: cls.id, chapterId, number: r,
              title: recordingTitle(cls, n, titles[i], r, recCounts[i]),
              duration: recordingDuration(i * 7 + r),
              url: null, teacher: cls.teacher, addedLabel: cls.addedLabel,
            });
            report.recordings += 1;
          }
        }
        if (filesEmpty) {
          const files = practiceFilesFor(cls, n, titles[i], practiceCounts.get(`${cls.id}:${n}`) ?? 0);
          for (const f of files) {
            await addDoc(collection(db, "practiceFiles"), { chapterId, title: f.title, kind: f.kind, url: null });
            report.practiceFiles += 1;
          }
        }
        if (testsEmpty) {
          const testCount = cls.id === "maths-aftab" && n === 4 ? 5 : 1;
          for (let t = 1; t <= testCount; t++) {
            // New tests start at 0/0: the stale AFTAB placeholder counts
            // used to lie here (e.g. Maths Aftab Ch.4 Tests 2-5 stored
            // 25 but held 0 real questions). Attach functions set the
            // true count when they attach; recount fixes live data.
            await addDoc(collection(db, "tests"), {
              chapterId, classId: cls.id, subjectId: cls.subjectId,
              number: t, questionCount: 0, minutes: 0,
            });
            report.tests += 1;
          }
        }
      }
    }
  }

  // The 11 real Ch.1 questions belong to the chapter, not one teacher —
  // attach them to BOTH classes' Ch.1 Test 1 (Aftab + Hashim), once each.
  // Runs on EVERY seed (not only when tests are empty) and reports
  // per-chapter what happened, so a re-seed can be checked at a glance.
  const ch1 = await attachCh1Questions();
  report.questions += ch1.reduce((a, r) => a + r.count, 0);
  report.ch1Notes = ch1.map((r) => r.detail);

  // Starter Pack 1 (36 MegaLecture MCQs) — same "runs on EVERY seed"
  // rule as Ch.1, so a re-seed attaches them to the three revision
  // Test 1s without duplicating anything already there.
  const pack = await attachStarterPackQuestions();
  report.questions += pack.reduce((a, r) => a + r.count, 0);
  report.packNotes = pack.map((r) => r.detail);

  // Physics Marathon (262 Bilal Zia MCQs) — same "runs on EVERY seed"
  // rule as Ch.1 and the pack, so a re-seed attaches them to every
  // Physics chapter Test 1 without duplicating anything already there.
  const marathon = await attachPhysicsMarathonQuestions();
  report.questions += marathon.reduce((a, r) => a + r.count, 0);
  report.marathonNotes = marathon.map((r) => r.detail);

  // Maths Book (2,252 solved Hashim Zia MCQs) — same "runs on EVERY seed"
  // rule as Ch.1, the pack and the marathon, so a re-seed attaches them
  // to every Maths chapter Test 1 (Ch.1 → new Test 2) without duplicating
  // anything already there.
  const mathsBook = await attachMathsBookQuestions();
  report.questions += mathsBook.reduce((a, r) => a + r.count, 0);
  report.mathsBookNotes = mathsBook.map((r) => r.detail);

  // ECAT past papers + practice (910 real MCQs: GIKI official sample,
  // MegaLecture NET-style, NUST recall, STARS academy, FAST practice) —
  // same "runs on EVERY seed" rule, so a re-seed attaches them to a new
  // labelled test per (source, chapter) without duplicating anything
  // already there.
  const ecat = await attachEcatPastPapersQuestions();
  report.questions += ecat.reduce((a, r) => a + r.count, 0);
  report.ecatNotes = ecat.map((r) => r.detail);

  // Athens Academy ECAT Practice Paper 1 (60 real MCQs: 30 Maths + 30
  // Physics, published key) — same "runs on EVERY seed" rule as the ECAT
  // pack, so a re-seed attaches them to a new labelled test per chapter
  // without duplicating anything already there. Athens material, NOT
  // MeritLab content.
  const athens = await attachAthensPaperQuestions();
  report.questions += athens.reduce((a, r) => a + r.count, 0);
  report.athensNotes = athens.map((r) => r.detail);

  // Derivatives Practice Sheet 07 (MathsFlix, 139 real MCQs: 138 into
  // Maths Ch.17 Derivatives + 1 into Ch.15 Conic Section) — same "runs
  // on EVERY seed" rule as the ECAT/Athens packs, so a re-seed attaches
  // them to a new labelled test per chapter without duplicating anything
  // already there. MathsFlix material, NOT MeritLab content.
  const derivSheet = await attachDerivativesSheetQuestions();
  report.questions += derivSheet.reduce((a, r) => a + r.count, 0);
  report.derivSheetNotes = derivSheet.map((r) => r.detail);

  // Derivatives Practice Sheets 01, 03, 04, 05, 06 (MathsFlix, 121 real
  // MCQs into Maths Ch.17 Derivatives, both classes) — same "runs on EVERY
  // seed" rule as Sheet 07, so a re-seed attaches them to new labelled tests
  // without duplicating anything already there. MathsFlix material, NOT
  // MeritLab content. Sheet 03's key was wrong on 10 of 15 (corrected by
  // verified re-solving); Sheet 01's key on 1 of 50; Sheets 04/05/06 keys
  // verified fully correct.
  const derivSheets2 = await attachDerivativesSheets2Questions();
  report.questions += derivSheets2.reduce((a, r) => a + r.count, 0);
  report.derivSheets2Notes = derivSheets2.map((r) => r.detail);

  if (await empty("guilds")) {
    for (const g of GUILD_SEEDS) {
      await setDoc(doc(db, "guilds", g.id), {
        name: g.name, color: g.color, emblem: g.emblem,
        founderId: "", founderName: g.founderName, members: [], wins: g.wins, createdAt: Date.now(),
      });
      report.guilds += 1;
    }
  }
  if (await empty("queries")) {
    for (const q of QUERY_SEEDS) {
      await addDoc(collection(db, "queries"), {
        authorId: "seed", authorName: q.authorName, subject: q.subject,
        chapterId: "", chapterTitle: "", title: q.title, details: "",
        meToo: [], status: "open", replies: [], createdAt: Date.now(),
      });
      report.queries += 1;
    }
  }
  // Wall defaults + a general settings doc.
  const wallSnap = await getDoc(doc(db, "settings", "wall"));
  if (!wallSnap.exists()) {
    await setDoc(doc(db, "settings", "wall"), { ...DEFAULT_WALL, tomatoes: {} });
  }
  return report;
}
