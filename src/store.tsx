// Shared store: everything the pages need, provided by App.tsx.
// Pages read it with useStore() instead of prop-drilling.

import { createContext, useContext } from "react";
import type { User as FirebaseUser } from "firebase/auth";
import type {
  PageId, UserProfile, Subject, ClassRow, ChapterRow, RecordingRow,
  PracticeFileRow, TestRow, QuestionRow, TestResult, QueryPost,
  NoticeRow, GuildRow, DuelRow, TugMatch, WallSettings,
} from "./firebase";

export type NavParams = Record<string, string>;

export type Store = {
  user: FirebaseUser;
  profile: UserProfile;
  isAdmin: boolean;
  users: UserProfile[];
  subjects: Subject[];
  classes: ClassRow[];
  chapters: ChapterRow[];
  recordings: RecordingRow[];
  files: PracticeFileRow[];
  tests: TestRow[];
  questions: QuestionRow[];
  results: TestResult[];
  queries: QueryPost[];
  notices: NoticeRow[];
  guilds: GuildRow[];
  duels: DuelRow[];
  tug: TugMatch[];
  wall: WallSettings;
  page: PageId;
  params: NavParams;
  go: (page: PageId, params?: NavParams) => void;
  toast: (msg: string) => void;
  openAsk: () => void;
  theme: "light" | "dark";
};

export const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error("useStore outside provider");
  return s;
}

// ---- derived helpers (pure, shared by pages) ----

export function classOf(store: Store, classId: string): ClassRow | undefined {
  return store.classes.find((c) => c.id === classId);
}
export function chapterOf(store: Store, chapterId: string): ChapterRow | undefined {
  return store.chapters.find((c) => c.id === chapterId);
}
export function chaptersOfClass(store: Store, classId: string): ChapterRow[] {
  return store.chapters.filter((c) => c.classId === classId).sort((a, b) => a.number - b.number);
}
export function recordingsOfChapter(store: Store, chapterId: string): RecordingRow[] {
  return store.recordings.filter((r) => r.chapterId === chapterId).sort((a, b) => a.number - b.number);
}
export function filesOfChapter(store: Store, chapterId: string): PracticeFileRow[] {
  return store.files.filter((f) => f.chapterId === chapterId);
}
export function testsOfChapter(store: Store, chapterId: string): TestRow[] {
  return store.tests.filter((t) => t.chapterId === chapterId).sort((a, b) => a.number - b.number);
}
export function questionsOfTest(store: Store, testId: string): QuestionRow[] {
  return store.questions.filter((q) => q.testId === testId).sort((a, b) => a.number - b.number);
}
export function userById(store: Store, uid: string): UserProfile | undefined {
  return store.users.find((u) => u.id === uid);
}
export function subjectOf(store: Store, subjectId: string): Subject | undefined {
  return store.subjects.find((s) => s.id === subjectId);
}
