// Practice tests (incl. custom practice), Duels, Tug of War.

import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList, Swords, Zap, ChevronDown, ChevronUp, Play, Users,
  Trophy, Clock, Search, Shuffle, ArrowRight, Star, CheckCircle2, Circle,
} from "lucide-react";
import {
  rankName, timeAgo, createDuel, updateDuel, createTugMatch,
  updateTugMatch, fetchQuestionsForTest, fetchQuestionsForTests,
  useTestQuestions, type TestRow, type QuestionRow,
} from "../firebase";
import { useStore, chaptersOfClass, testsOfChapter, chapterOf, userById } from "../store";
import { Avatar, Chip, EmptyState, Modal, Ring, Toggle } from "../ui";
import { TestPlayer } from "./testplayer";

export function PracticePage() {
  const store = useStore();
  const testParam = store.params.test;
  const [subject, setSubject] = useState("maths");
  const [statusFilter, setStatusFilter] = useState<"all" | "new" | "attempted">("all");
  const [picked, setPicked] = useState<string[]>([]);
  const [qCount, setQCount] = useState(25);
  const [timerOn, setTimerOn] = useState(true);
  const [active, setActive] = useState<{ test: TestRow; chapterTitle: string; questions: QuestionRow[]; mode: "test" | "practice" } | null>(null);
  // A chapter test whose questions are being loaded on demand (or a
  // deep-linked test, see below). Its rows arrive via useTestQuestions;
  // nothing here reads the questions collection directly.
  const [pendingTest, setPendingTest] = useState<{ test: TestRow; chapterTitle: string } | null>(null);
  const [customLoading, setCustomLoading] = useState(false);

  const myResults = store.results.filter((r) => r.userId === store.profile.id);
  // Header stats count EVERY attempt (chapter tests + custom practice) —
  // the same set the Recent results list below draws from. (Previously
  // "Tests taken" and "Average score" counted chapter tests only while
  // "Accuracy" and "questions in all" counted everything, so the header
  // did not reconcile with the list — e.g. 3 tests taken vs 5 rows.)
  // Accuracy counts unanswered questions as wrong (same rule as the
  // results screen's "Not answered counts as wrong"), so its denominator
  // is every question in every attempt — not just the answered ones.
  const testsTaken = myResults.length;
  const avg = myResults.length
    ? Math.round(myResults.reduce((a, r) => a + r.score, 0) / myResults.length)
    : 0;
  const answeredTotal = myResults.reduce((a, r) => a + r.answered, 0);
  const correctTotal = myResults.reduce((a, r) => a + r.correct, 0);
  const totalQuestions = myResults.reduce((a, r) => a + r.total, 0);
  const accuracy = totalQuestions ? Math.round((correctTotal / totalQuestions) * 100) : 0;
  const avgPerQ = answeredTotal ? Math.round(myResults.reduce((a, r) => a + r.timeUsedSec, 0) / answeredTotal) : 0;

  // Deep link: start a test directly. A deep-linked test is treated
  // exactly like a clicked chapter test: its questions load on demand
  // through useTestQuestions below.
  const linkedTest = testParam ? store.tests.find((t) => t.id === testParam) : undefined;
  const effectivePending = pendingTest ?? (linkedTest && !active
    ? { test: linkedTest, chapterTitle: chapterOf(store, linkedTest.chapterId)?.title ?? "" }
    : null);
  const { questions: pendingQuestions, loading: pendingLoading } = useTestQuestions(effectivePending?.test.id ?? null);
  const subjectClasses = store.classes.filter((c) => c.subjectId === subject);
  const subjectChapters = store.chapters.filter((c) => c.subjectId === subject).sort((a, b) => a.number - b.number);
  const pickedQuestions = useMemo(() => {
    let total = 0;
    for (const cid of picked) {
      const tests = testsOfChapter(store, cid);
      total += tests.reduce((a, t) => a + t.questionCount, 0);
    }
    return total;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked, store.tests]);

  function bestScoreForChapter(chapterId: string): number | null {
    const rs = myResults.filter((r) => r.chapterId === chapterId && !r.practice);
    if (rs.length === 0) return null;
    return Math.max(...rs.map((r) => r.score));
  }

  if (active) {
    return <TestPlayer test={active.test} chapterTitle={active.chapterTitle} questions={active.questions} mode={active.mode} onExit={() => setActive(null)} />;
  }
  if (effectivePending) {
    const ch = chapterOf(store, effectivePending.test.chapterId);
    const exitPending = () => { if (pendingTest) setPendingTest(null); else store.go("practice"); };
    if (pendingLoading) {
      return (
        <div className="page">
          <div className="page-head"><h1>{ch?.title} — Test {effectivePending.test.number}</h1><p className="sub">Loading questions…</p></div>
          <div className="card"><p className="sub">Loading questions…</p></div>
        </div>
      );
    }
    if (pendingQuestions.length === 0) {
      return (
        <div className="page">
          <div className="page-head"><h1>{ch?.title} — Test {effectivePending.test.number}</h1><p className="sub">Questions for this test are coming soon.</p></div>
          <div className="card"><EmptyState icon={<ClipboardList size={26} />} title="Questions coming soon" sub="The question bank for this test hasn't been added yet. Only Ch. 1 Number Systems and Complex Numbers has real questions so far." /></div>
          <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={exitPending}>Back to Practice tests</button>
        </div>
      );
    }
    return <TestPlayer test={effectivePending.test} chapterTitle={effectivePending.chapterTitle} questions={pendingQuestions} mode="test" onExit={exitPending} />;
  }

  async function startCustom() {
    if (customLoading) return;
    setCustomLoading(true);
    let pool: QuestionRow[] = [];
    try {
      const testIds = picked.flatMap((cid) => testsOfChapter(store, cid).map((t) => t.id));
      pool = await fetchQuestionsForTests(testIds);
    } finally {
      setCustomLoading(false);
    }
    if (pool.length === 0) { store.toast("No real questions in the chapters you picked yet."); return; }
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, Math.min(qCount, shuffled.length));
    const firstChapter = chapterOf(store, testsOfChapter(store, picked[0])[0]?.chapterId ?? "");
    setActive({
      test: { id: `custom-${Date.now()}`, chapterId: picked[0], classId: "", subjectId: subject, number: 0, questionCount: chosen.length, minutes: chosen.length },
      chapterTitle: picked.length === 1 ? firstChapter?.title ?? "Custom practice" : `${picked.length} chapters`,
      questions: chosen, mode: "practice",
    });
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>Practice tests</h1>
        <p>Timed, scored chapter tests — a minute a question, 4 points per right answer. Points feed your leaderboard rank, and your best score in each chapter builds your chapter rank, from Rookie to Master.</p>
        <div className="stat-pills">
          <span className="stat-pill"><ClipboardList size={15} /> <strong>{testsTaken}</strong> tests taken</span>
          <span className="stat-pill"><Star size={15} /> <strong>{myResults.filter((r) => !r.practice).reduce((a, r) => a + r.pointsEarned, 0)}</strong> test points</span>
          <span className="stat-pill"><Trophy size={15} /> <strong>{avg}%</strong> average score</span>
        </div>
      </div>
      <div className="tabs" style={{ marginBottom: 16 }}>
        {store.subjects.filter((s) => s.id !== "general-maths").map((s) => (
          <button key={s.id} className={`tab ${subject === s.id ? "active" : ""}`} onClick={() => { setSubject(s.id); setPicked([]); }}>{s.name}</button>
        ))}
      </div>
      <div className="stat-cards">
        <div className="card"><div className="sub">Tests taken</div><div className="big">{testsTaken}</div><div className="sub">{myResults.reduce((a, r) => a + r.total, 0)} questions in all</div></div>
        <div className="card"><div className="sub">Average score</div><div className="big">{avg}%</div><div className="sub">across every test</div></div>
        <div className="card"><div className="sub">Accuracy</div><div className="big">{accuracy}%</div><div className="sub">of {totalQuestions} questions</div></div>
        <div className="card"><div className="sub">Time per question</div><div className="big">{avgPerQ}s</div><div className="sub">on average, you get 1 min</div></div>
      </div>

      <div className="card">
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 14 }}>
          <span style={{ width: 48, height: 48, borderRadius: 12, background: "#0d9488", color: "#fff", display: "grid", placeItems: "center", flex: "0 0 auto" }}><Shuffle size={24} /></span>
          <div>
            <h3 style={{ fontSize: 20 }}>Custom practice</h3>
            <p className="sub" style={{ marginTop: 2 }}>Pick chapters and get random questions from all their tests. None comes back until you&apos;ve seen every one. Just practice: it doesn&apos;t count for points or ranks.</p>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <strong>Chapters</strong>
          <button className="link-btn" onClick={() => setPicked(subjectChapters.map((c) => c.id))}>Pick all</button>
        </div>
        {subjectClasses.map((cls) => (
          <div key={cls.id} style={{ marginBottom: 12 }}>
            <div className="sub" style={{ marginBottom: 6, fontWeight: 600 }}>{cls.name}</div>
            <div className="chapter-pick">
              {chaptersOfClass(store, cls.id).map((c) => {
                const tests = testsOfChapter(store, c.id);
                const qc = tests.reduce((a, t) => a + t.questionCount, 0);
                const sel = picked.includes(c.id);
                return (
                  <button key={c.id} className={`pick-card ${sel ? "selected" : ""}`} onClick={() => setPicked(sel ? picked.filter((x) => x !== c.id) : [...picked, c.id])}>
                    <div className="t">{c.number}. {c.title}</div>
                    <div className="c">{qc > 0 ? `${qc} questions` : "questions coming soon"}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", marginTop: 16 }}>
          <span className="sub">{picked.length} of {subjectChapters.length} picked · {pickedQuestions} questions</span>
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
            Questions
            <input type="range" min={5} max={Math.max(25, Math.min(125, pickedQuestions || 25))} value={Math.min(qCount, Math.max(5, pickedQuestions || 25))} onChange={(e) => setQCount(Number(e.target.value))} />
            <strong>{Math.min(qCount, Math.max(5, pickedQuestions || 25))}</strong>
          </label>
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
            <Toggle on={timerOn} onChange={setTimerOn} label="Timer (a minute a question)" /> Timer (a minute a question)
          </label>
          {/* The button label shows what the test WILL contain: with no
              chapters picked that is 0 — the old Math.max(1, …) floor
              printed "1 questions · 1 min" on a disabled button. */}
          <button className="btn" disabled={picked.length === 0 || customLoading} onClick={() => void startCustom()}>
            {customLoading ? "Loading questions…" : (<>Make a test <ArrowRight size={16} /> · {picked.length === 0 ? 0 : Math.min(qCount, pickedQuestions)} questions · {picked.length === 0 ? 0 : Math.min(qCount, pickedQuestions)} min</>)}
          </button>
        </div>
        {!timerOn ? <p className="sub" style={{ marginTop: 8 }}>Timer off — take as long as you like. Still practice only, no points.</p> : null}
      </div>

      <div className="section-head"><h2>Your ranks</h2><p>{subjectChapters.length} chapters in {store.subjects.find((s) => s.id === subject)?.name}, by rank in each</p></div>
      <div className="card">
        <div className="pill-row">
          {["Not started", "Rookie", "Apprentice", "Proficient", "Expert", "Master"].map((r) => {
            const count = subjectChapters.filter((c) => {
              const best = bestScoreForChapter(c.id);
              return rankName(best) === r;
            }).length;
            return <span key={r} className="chip chip-grey">{r}: {count}</span>;
          })}
        </div>
      </div>

      <div className="section-head"><h2>Recent results</h2></div>
      <div className="card">
        {myResults.length === 0 ? (
          <EmptyState icon={<ClipboardList size={26} />} title="No results yet" sub="Take a chapter test and your results will show up here." />
        ) : [...myResults].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5).map((r) => (
          <div className="user-row" key={r.id}>
            <div style={{ flex: 1 }}><strong style={{ fontSize: 14 }}>{r.chapterTitle}</strong><p className="sub">{r.practice ? "Custom practice" : "Chapter test"} · {timeAgo(r.createdAt)}</p></div>
            <Ring pct={r.score} size={52} label={`${r.score}%`} />
            <span className="sub">{r.correct}/{r.total}</span>
          </div>
        ))}
      </div>

      <div className="section-head"><h2>Chapter tests</h2><p>Timed and scored — points feed your rank</p></div>
      <div className="filter-bar">
        {([["all", "All tests"], ["new", "Not attempted"], ["attempted", "Attempted"]] as const).map(([id, label]) => (
          <button key={id} className={`tab ${statusFilter === id ? "active" : ""}`} onClick={() => setStatusFilter(id)}>{label}</button>
        ))}
      </div>
      {subjectClasses.map((cls) => {
        // Only tests with real attached questions are playable — the
        // seed leaves empty placeholder tests behind (e.g. Maths
        // Aftab Ch.4 Tests 2–5); showing them as "0 Q" rows looks
        // broken, so they are hidden here (the admin still sees them
        // in Admin → Content). Playability comes from the stored
        // questionCount, kept true by attach + the Admin recount.
        const classTests = chaptersOfClass(store, cls.id).flatMap((c) =>
          testsOfChapter(store, c.id).filter((t) => t.questionCount > 0).map((t) => ({ test: t, chapter: c })));
        const visible = classTests.filter(({ test }) => {
          const attempted = myResults.some((r) => r.testId === test.id && !r.practice);
          return statusFilter === "all" ? true : statusFilter === "attempted" ? attempted : !attempted;
        });
        const comingSoon = chaptersOfClass(store, cls.id)
          .filter((c) => testsOfChapter(store, c.id).every((t) => t.questionCount === 0));
        return (
          <div key={cls.id} style={{ marginBottom: 22 }}>
            <h3 style={{ fontSize: 16, marginBottom: 10 }}>{cls.name}</h3>
            {visible.length === 0 ? (
              <div className="card"><EmptyState icon={<ClipboardList size={24} />} title={statusFilter === "attempted" ? "No attempted tests here yet" : statusFilter === "new" ? "Every test here has been attempted" : "No tests with questions yet"} sub="Tests appear here as soon as their question bank is attached." /></div>
            ) : (
              <div className="test-cards">
                {visible.map(({ test: t, chapter: c }) => {
                  const attempts = myResults.filter((r) => r.testId === t.id && !r.practice);
                  const best = attempts.length ? Math.max(...attempts.map((r) => r.score)) : null;
                  return (
                    <div key={t.id} className="test-card">
                      <div className="tc-top">
                        <Chip tone="blue">{store.subjects.find((x) => x.id === subject)?.name}</Chip>
                        {best != null
                          ? <Chip tone="green"><CheckCircle2 size={11} /> Attempted</Chip>
                          : <Chip tone="grey"><Circle size={11} /> Not attempted</Chip>}
                      </div>
                      <div className="tc-title">Ch. {c.number} — {c.title}</div>
                      <div className="sub">Test {t.number}{t.label ? ` · ${t.label}` : ""} · {rankName(best)}</div>
                      <div className="tc-meta">
                        <span><ClipboardList size={13} /> {t.questionCount} questions</span>
                        <span><Clock size={13} /> {t.minutes} min</span>
                        <span><Star size={13} /> {t.questionCount * 4} points</span>
                      </div>
                      <div className="tc-foot">
                        <span className="sub" style={{ flex: 1 }}>
                          {best != null ? `Best ${best}% · ${attempts.length} attempt${attempts.length === 1 ? "" : "s"}` : "No attempts yet"}
                        </span>
                        <button className="btn btn-sm" onClick={() => setPendingTest({ test: t, chapterTitle: c.title })}>
                          <Play size={13} /> {best != null ? "Retake" : "Start"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {comingSoon.length > 0 ? (
              <p className="sub" style={{ marginTop: 10 }}>
                Questions coming soon: {comingSoon.map((c) => `Ch. ${c.number} ${c.title}`).join(" · ")}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function DuelsPage() {
  const store = useStore();
  const me = store.profile;
  const [showHow, setShowHow] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [search, setSearch] = useState("");
  const [oppId, setOppId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [testId, setTestId] = useState("");
  const [duelTest, setDuelTest] = useState<{ test: TestRow; chapterTitle: string; duelId: string } | null>(null);
  const { questions: duelQuestions, loading: duelLoading } = useTestQuestions(duelTest?.test.id ?? null);

  const myDuels = store.duels.filter((d) => d.challengerId === me.id || d.opponentId === me.id)
    .sort((a, b) => b.createdAt - a.createdAt);
  const pending = myDuels.filter((d) => d.status === "pending");
  const pendingMine = pending.filter((d) => d.challengerId === me.id).length;
  const waitingForThem = myDuels.filter((d) => d.status === "pending" && d.challengerId === me.id && d.challengerScore != null);
  const theirMove = myDuels.filter((d) => d.status === "pending" && d.opponentId === me.id);

  async function resolveDuel(duelId: string, score: number, total: number, timeSec: number) {
    const d = store.duels.find((x) => x.id === duelId);
    if (!d) return;
    // The challenger's own go: record it and keep the duel pending —
    // the opponent still has 3 days to answer.
    if (d.challengerId === me.id && d.opponentScore == null) {
      await updateDuel(duelId, { challengerScore: score, challengerTotal: total, challengerTimeSec: timeSec });
      store.toast(`Your go is in — ${d.opponentName} has 3 days to beat it.`);
      setDuelTest(null);
      return;
    }
    // The opponent's go: the duel is decided now.
    const challengerScore = d.challengerScore;
    const challengerTime = d.challengerTimeSec;
    let winner: string;
    if (challengerScore !== score) winner = challengerScore > score ? d.challengerId : d.opponentId;
    else if (challengerTime !== timeSec) winner = challengerTime < timeSec ? d.challengerId : d.opponentId;
    else winner = d.challengerId; // identical score and time: the earlier go stands
    await updateDuel(duelId, {
      opponentScore: score, opponentTotal: total, opponentTimeSec: timeSec,
      status: "done", winnerId: winner,
    });
    store.toast(winner === me.id ? "You won the duel! +50 points." : "You lost the duel. −20 points.");
    setDuelTest(null);
  }

  if (duelTest) {
    if (duelLoading) {
      return (
        <div className="page">
          <div className="page-head"><h1>{duelTest.chapterTitle}</h1><p className="sub">Loading questions…</p></div>
          <div className="card"><p className="sub">Loading questions…</p></div>
        </div>
      );
    }
    if (duelQuestions.length === 0) {
      return (
        <div className="page">
          <div className="page-head"><h1>{duelTest.chapterTitle}</h1><p className="sub">Questions for this test are coming soon.</p></div>
          <div className="card"><EmptyState icon={<ClipboardList size={26} />} title="Questions coming soon" sub="The question bank for this test hasn't been added yet. Only Ch. 1 Number Systems and Complex Numbers has real questions so far." /></div>
          <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => setDuelTest(null)}>Back to Duels</button>
        </div>
      );
    }
    return (
      <TestPlayer test={duelTest.test} chapterTitle={duelTest.chapterTitle} questions={duelQuestions} mode="duel"
        duelId={duelTest.duelId} onExit={() => setDuelTest(null)}
        onDuelDone={(score, total, timeSec) => void resolveDuel(duelTest.duelId, score, total, timeSec)} />
    );
  }

  const candidates = store.users.filter((u) => u.id !== me.id && u.status === "approved" && u.displayName.toLowerCase().includes(search.toLowerCase()));
  const chapter = chapterOf(store, chapterId);
  // Duel picker: only tests with real attached questions, and the count
  // shown is the stored questionCount — kept true by the attach
  // functions and the Admin "Recount test questions" fix.
  const chapterTests = chapterId ? testsOfChapter(store, chapterId).filter((t) => t.questionCount > 0) : [];
  const chosenTest = chapterTests.find((t) => t.id === testId);
  const chosenQ = chosenTest ? chosenTest.questionCount : 0;
  const takenIds = new Set(store.results.filter((r) => r.userId === me.id && !r.practice).map((r) => r.testId));

  async function startDuel() {
    const opp = userById(store, oppId);
    if (!opp || !chosenTest || !chapter) return;
    if (pendingMine >= 3) return;
    const qs = await fetchQuestionsForTest(chosenTest.id);
    if (qs.length === 0) { store.toast("That test has no questions yet — pick another."); return; }
    const duelId = await createDuel({
      challengerId: me.id, challengerName: me.displayName,
      opponentId: opp.id, opponentName: opp.displayName,
      testId: chosenTest.id, chapterTitle: chapter.title,
      challengerScore: 0, challengerTotal: qs.length, challengerTimeSec: 0,
      opponentTotal: qs.length,
      expiresAt: Date.now() + 3 * 86_400_000,
    });
    setShowChallenge(false);
    setDuelTest({ test: chosenTest, chapterTitle: chapter.title, duelId });
  }

  return (
    <div className="page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1>Duels</h1>
          <p className="sub">Challenge a classmate to the same practice test. The higher score wins, and on a tie the faster one.</p>
        </div>
        <div className="head-actions">
          <button className="btn btn-ghost" onClick={() => store.go("leaderboard")}>Leaderboard</button>
          <button className="btn" onClick={() => setShowChallenge(true)}>Challenge a classmate</button>
        </div>
      </div>

      <div className="stat-cards" style={{ marginBottom: 16 }}>
        <div className="card"><div className="sub">Duels played</div><div className="big">{myDuels.filter((d) => d.status === "done").length}</div><div className="sub">{pending.length} still open</div></div>
        <div className="card"><div className="sub">Won</div><div className="big">{myDuels.filter((d) => d.status === "done" && d.winnerId === me.id).length}</div><div className="sub">+50 points each</div></div>
        <div className="card"><div className="sub">Lost</div><div className="big">{myDuels.filter((d) => d.status === "done" && d.winnerId && d.winnerId !== me.id).length}</div><div className="sub">−20 points each</div></div>
        <div className="card"><div className="sub">Waiting</div><div className="big">{theirMove.length}</div><div className="sub">challenges on you</div></div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <button className="link-btn" style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 15, color: "var(--text)" }} onClick={() => setShowHow(!showHow)}>
          How duels work {showHow ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {showHow ? (
          <p className="sub" style={{ marginTop: 10, lineHeight: 1.6 }}>
            Pick a classmate and a test. You take the test straight away, and they get 3 days to take the same one.
            The higher score wins. On a tie, whoever used less time. A win is worth +50 points on the leaderboard,
            and a loss costs 20 (never below zero). Your go also counts for your chapter rank, like any other.
            Only the two of you can see it. You can have 3 challenges waiting for an answer at a time.
          </p>
        ) : null}
      </div>

      <div className="section-head"><h2>Waiting for them</h2><p>You&apos;ve played, they haven&apos;t yet</p></div>
      <div className="card">
        {waitingForThem.length === 0 ? <EmptyState icon={<Swords size={26} />} title="No duels waiting on them" sub="Challenge a classmate and your go will show up here." /> : waitingForThem.map((d) => (
          <DuelRowView key={d.id} d={d} meId={me.id} />
        ))}
      </div>

      <div className="section-head"><h2>Their move</h2><p>They challenged you — take the same test within 3 days</p></div>
      <div className="card">
        {theirMove.length === 0 ? <EmptyState icon={<Swords size={26} />} title="Nobody is waiting on you" sub="When a classmate challenges you, it will appear here." /> : theirMove.map((d) => {
          const test = store.tests.find((t) => t.id === d.testId);
          return (
            <div key={d.id} className="duel-card">
              <Avatar name={d.challengerName} size={42} />
              <div style={{ flex: 1 }}>
                <strong>{d.challengerName} challenged you</strong>
                <p className="sub">{d.chapterTitle} · Test · {d.challengerName} scored {d.challengerScore} out of {d.challengerTotal} · {Math.max(0, Math.ceil((d.expiresAt - Date.now()) / 86_400_000))} days left</p>
              </div>
              <button className="btn btn-sm" disabled={!test || test.questionCount === 0} onClick={() => test && setDuelTest({ test, chapterTitle: d.chapterTitle, duelId: d.id })}>
                <Play size={14} /> Take your go
              </button>
            </div>
          );
        })}
      </div>

      <div className="section-head"><h2>People to challenge</h2><p>Pick a classmate and a test</p></div>
      <div className="card">
        {store.users.filter((u) => u.id !== me.id && u.status === "approved").length === 0 ? (
          <EmptyState icon={<Users size={26} />} title="No classmates yet" sub="Approved classmates will appear here to challenge." />
        ) : store.users.filter((u) => u.id !== me.id && u.status === "approved").slice(0, 8).map((u) => (
          <div className="user-row" key={u.id}>
            <Avatar name={u.displayName} photoUrl={u.photoUrl} size={38} />
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: 14 }}>{u.displayName}</strong>
              <p className="sub">{Date.now() - u.lastSeen < 5 * 60_000 ? "Online now" : "Classmate"}</p>
            </div>
            <button className="btn btn-sm" onClick={() => { setOppId(u.id); setShowChallenge(true); }}><Swords size={13} /> Challenge</button>
          </div>
        ))}
      </div>

      <div className="section-head"><h2>Finished duels</h2></div>
      <div className="card">
        {myDuels.filter((d) => d.status === "done").length === 0 ? (
          <EmptyState icon={<Trophy size={26} />} title="No finished duels yet" sub="Win a duel and it will show up here." />
        ) : myDuels.filter((d) => d.status === "done").map((d) => <DuelRowView key={d.id} d={d} meId={me.id} />)}
      </div>

      {showChallenge ? (
        <Modal title="Challenge a classmate" onClose={() => setShowChallenge(false)}
          footer={<><button className="btn btn-ghost" onClick={() => setShowChallenge(false)}>Cancel</button><button className="btn" disabled={!oppId || !testId || pendingMine >= 3} onClick={() => void startDuel()}>Start the duel</button></>}>
          <p className="sub" style={{ marginBottom: 14 }}>Pick someone and a test. You take it now, they get 3 days to beat your score.</p>
          <div className="field"><label>Who</label>
            <div className="search-pill" style={{ maxWidth: "none" }}><Search size={16} /><input placeholder="Search by name…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
            <div style={{ maxHeight: 150, overflowY: "auto", marginTop: 8 }}>
              {candidates.slice(0, 8).map((u) => (
                <button key={u.id} className={`pick-card ${oppId === u.id ? "selected" : ""}`} style={{ width: "100%", marginBottom: 6 }} onClick={() => setOppId(u.id)}>
                  <div className="t">{u.displayName} {u.role === "admin" ? "· Admin" : ""}</div>
                </button>
              ))}
              {candidates.length === 0 ? <p className="sub">No classmates match that name.</p> : null}
            </div>
          </div>
          <div className="field"><label>Chapter</label>
            <select className="select" value={chapterId} onChange={(e) => { setChapterId(e.target.value); setTestId(""); }}>
              <option value="">Choose a chapter…</option>
              {store.chapters.filter((c) => c.classId === "maths-aftab").map((c) => <option key={c.id} value={c.id}>Ch. {c.number} — {c.title}</option>)}
            </select>
          </div>
          {chapter ? (
            <div className="field"><label>Test</label>
              {chapterTests.map((t) => {
                const realQ = t.questionCount;
                return (
                  <button key={t.id} className={`pick-card ${testId === t.id ? "selected" : ""}`} style={{ width: "100%", marginBottom: 6 }} onClick={() => setTestId(t.id)}>
                    <div className="t">Test {t.number} {takenIds.has(t.id) ? "" : "(you haven't taken it yet)"}</div>
                    <div className="c">{realQ} questions · {realQ} minutes</div>
                  </button>
                );
              })}
            </div>
          ) : null}
          {chosenTest ? <p className="sub">{chosenQ} questions · {chosenQ} minutes. Your clock starts as soon as you press Start. Your opponent then has 3 days to beat your score.</p> : null}
          {pendingMine >= 3 ? <p className="error-text" style={{ marginTop: 10 }}>You already have 3 challenges waiting for an answer. Wait for a reply, or for one to run out.</p> : null}
        </Modal>
      ) : null}
    </div>
  );
}

function DuelRowView(props: { d: { id: string; challengerName: string; opponentName: string; challengerScore: number; challengerTotal: number; chapterTitle: string; status: string; winnerId: string | null; expiresAt: number; challengerId: string; opponentId: string }; meId: string }) {
  const { d } = props;
  const other = d.challengerId === props.meId ? d.opponentName : d.challengerName;
  const myScore = d.challengerId === props.meId ? d.challengerScore : null;
  const daysLeft = Math.max(0, Math.ceil((d.expiresAt - Date.now()) / 86_400_000));
  return (
    <div className="duel-card">
      <Avatar name={other} size={42} />
      <div style={{ flex: 1 }}>
        <strong>{d.status === "done" ? (d.winnerId === props.meId ? `You beat ${other}` : `${other} won`) : `Waiting for ${other}`}</strong>
        <p className="sub">{d.chapterTitle} · {myScore != null ? `You scored ${myScore} out of ${d.challengerTotal}` : `${d.challengerName} scored ${d.challengerScore} out of ${d.challengerTotal}`}{d.status === "pending" ? ` · ${daysLeft} days left` : ""}</p>
      </div>
      {d.status === "done" ? <Chip tone={d.winnerId === props.meId ? "green" : "red"}>{d.winnerId === props.meId ? "+50" : "−20"}</Chip> : <Chip tone="yellow">Pending</Chip>}
    </div>
  );
}

/* ------------------------------------------------------------------ */

const TUG_QUESTIONS_FALLBACK = [
  { text: "What is the conjugate of 3 + 4i?", options: ["3 − 4i", "−3 + 4i", "−3 − 4i", "4 + 3i"], answer: 0 },
  { text: "If z = 3 − 4i, find z · z̄.", options: ["25", "7", "1", "−7"], answer: 0 },
  { text: "Find the real part of (4 − i)².", options: ["15", "17", "16", "−15"], answer: 0 },
];

export function TugPage() {
  const store = useStore();
  const me = store.profile;
  const [showHow, setShowHow] = useState(false);
  const [liveId, setLiveId] = useState<string | null>(null);
  const [rematch, setRematch] = useState<{ opponentId: string; opponentName: string } | null>(null);
  const [countdown, setCountdown] = useState(45);

  const myMatches = store.tug.filter((m) => m.playerAId === me.id || m.playerBId === me.id).sort((a, b) => b.createdAt - a.createdAt);
  const won = myMatches.filter((m) => m.status === "finished" && m.winnerId === me.id).length;
  const lost = myMatches.filter((m) => m.status === "finished" && m.winnerId && m.winnerId !== me.id).length;
  const drawn = myMatches.filter((m) => m.status === "finished" && !m.winnerId).length;
  const online = store.users.filter((u) => u.id !== me.id && u.status === "approved" && Date.now() - u.lastSeen < 5 * 60_000);
  const incoming = store.tug.find((m) => m.playerBId === me.id && m.status === "waiting");

  useEffect(() => { if (incoming && !liveId) setLiveId(incoming.id); }, [incoming, liveId]);

  if (liveId) {
    const m = store.tug.find((x) => x.id === liveId);
    if (m) return <TugLive match={m} onExit={() => setLiveId(null)} />;
  }

  async function challenge(uId: string, uName: string) {
    const id = await createTugMatch({
      playerAId: me.id, playerAName: me.displayName,
      playerBId: uId, playerBName: uName, chapterTitle: "Number Systems and Complex Numbers",
    });
    setLiveId(id);
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>Tug of War</h1>
        <p className="sub">Play a classmate live. You both get the same question, and the first right answer pulls the rope your way.</p>
      </div>
      <div className="card">
        <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 26, fontWeight: 700 }}>{won} <span className="sub" style={{ fontSize: 13 }}>Won</span></span>
          <span style={{ fontSize: 26, fontWeight: 700 }}>{lost} <span className="sub" style={{ fontSize: 13 }}>Lost</span></span>
          <span style={{ fontSize: 26, fontWeight: 700 }}>{drawn} <span className="sub" style={{ fontSize: 13 }}>Drawn</span></span>
          <span className="sub" style={{ marginLeft: "auto" }}>A win is worth 50 points on the leaderboard and a loss costs 10.</span>
        </div>
        <div className="rope-bar" aria-hidden><span className="rope-marker" style={{ left: "50%" }} /></div>
        <p className="sub" style={{ textAlign: "center" }}>You both get the same question at the same time. The first right answer pulls the rope your way — pull it all the way to your side to win the round.</p>
      </div>

      <div className="section-head"><h2>Online now</h2><button className="link-btn" onClick={() => store.go("online")}>Who&apos;s online ›</button></div>
      <div className="card">
        {online.length === 0 ? (
          <EmptyState icon={<Users size={26} />} title="Nobody else is online right now" sub="Check back a bit later." />
        ) : online.map((u) => (
          <div className="user-row" key={u.id}>
            <Avatar name={u.displayName} photoUrl={u.photoUrl} size={38} />
            <div style={{ flex: 1 }}><strong style={{ fontSize: 14 }}>{u.displayName}</strong><p className="sub">Online now</p></div>
            <button className="btn btn-sm" onClick={() => void challenge(u.id, u.displayName)}><Zap size={14} /> Challenge</button>
          </div>
        ))}
      </div>

      <div className="section-head"><h2>Recent matches</h2></div>
      <div className="card">
        {myMatches.length === 0 ? (
          <EmptyState icon={<Zap size={26} />} title="No matches yet" sub="Challenge someone online and your matches will show up here." />
        ) : myMatches.slice(0, 8).map((m) => {
          const opp = m.playerAId === me.id ? m.playerBName : m.playerAName;
          const iWon = m.winnerId === me.id;
          const rounds = m.roundsA + m.roundsB;
          return (
            <div className="user-row" key={m.id}>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 14 }}>{m.status === "finished" ? (iWon ? `Beat ${opp}` : `Lost to ${opp}`) : `Match with ${opp} — ${m.status}`}</strong>
                <p className="sub">{rounds} round{rounds === 1 ? "" : "s"} · {timeAgo(m.createdAt)}</p>
              </div>
              {m.status === "finished" ? (
                <button className="btn btn-ghost btn-sm" onClick={() => setRematch({ opponentId: m.playerAId === me.id ? m.playerBId : m.playerAId, opponentName: opp })}>Rematch</button>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <button className="link-btn" style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 15, color: "var(--text)" }} onClick={() => setShowHow(!showHow)}>
          How Tug of War works {showHow ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {showHow ? (
          <p className="sub" style={{ marginTop: 10, lineHeight: 1.6 }}>
            You both get the same question at the same time. The first right answer pulls the rope your way.
            Pull it all the way to your side to win the round — first to win the match takes 50 points, the loser loses 10.
            If nobody answers in time, the round is a draw.
          </p>
        ) : null}
      </div>

      {rematch ? (
        <RematchWait opponentName={rematch.opponentName} countdown={countdown} setCountdown={setCountdown}
          onCancel={() => { setRematch(null); setCountdown(45); }}
          onAccept={async () => {
            const id = await createTugMatch({ playerAId: me.id, playerAName: me.displayName, playerBId: rematch.opponentId, playerBName: rematch.opponentName, chapterTitle: "Number Systems and Complex Numbers" });
            setRematch(null); setCountdown(45); setLiveId(id);
          }} />
      ) : null}
    </div>
  );
}

function RematchWait(props: { opponentName: string; countdown: number; setCountdown: (n: number) => void; onCancel: () => void; onAccept: () => void }) {
  useEffect(() => {
    if (props.countdown <= 0) { props.onCancel(); return; }
    const t = setTimeout(() => props.setCountdown(props.countdown - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.countdown]);
  return (
    <Modal title={`Waiting for ${props.opponentName}…`} onClose={props.onCancel}
      footer={<button className="btn btn-ghost" onClick={props.onCancel}>Cancel</button>}>
      <p className="sub">Ch. 15 — Conic Section · rematch request sent.</p>
      <div style={{ fontSize: 48, fontWeight: 800, textAlign: "center", margin: "18px 0" }}>{props.countdown}s</div>
      <p className="sub" style={{ textAlign: "center" }}>Waiting up to 45 seconds for {props.opponentName} to accept.</p>
    </Modal>
  );
}

function TugLive(props: { match: { id: string; playerAId: string; playerAName: string; playerBId: string; playerBName: string; status: string; rope: number; round: number; roundsA: number; roundsB: number; questionIdx: number; winnerId: string | null }; onExit: () => void }) {
  const store = useStore();
  const me = store.profile;
  const m = props.match;
  const iAmA = m.playerAId === me.id;
  const oppName = iAmA ? m.playerBName : m.playerAName;
  const [picked, setPicked] = useState<number>(-1);
  const [answered, setAnswered] = useState(false);
  const [roundWinner, setRoundWinner] = useState<string | null>(null);
  const pool = TUG_QUESTIONS_FALLBACK;
  const q = pool[m.questionIdx % pool.length];
  const myRounds = iAmA ? m.roundsA : m.roundsB;
  const oppRounds = iAmA ? m.roundsB : m.roundsA;
  const myRope = iAmA ? m.rope : -m.rope;

  useEffect(() => { setPicked(-1); setAnswered(false); setRoundWinner(null); }, [m.round, m.questionIdx]);

  async function answer(opt: number) {
    if (answered || m.status !== "playing") return;
    setPicked(opt);
    setAnswered(true);
    if (opt !== q.answer) return;
    const newRope = m.rope + (iAmA ? 1 : -1);
    if (newRope >= 3 || newRope <= -3) {
      const aWon = newRope >= 3;
      const roundsA = m.roundsA + (aWon ? 1 : 0);
      const roundsB = m.roundsB + (aWon ? 0 : 1);
      const matchWon = roundsA >= 2 || roundsB >= 2;
      setRoundWinner(aWon ? m.playerAName : m.playerBName);
      await updateTugMatch(m.id, {
        rope: 0, round: m.round + 1, roundsA, roundsB,
        questionIdx: m.questionIdx + 1,
        status: matchWon ? "finished" : "playing",
        winnerId: matchWon ? (roundsA >= 2 ? m.playerAId : m.playerBId) : null,
      });
    } else {
      await updateTugMatch(m.id, { rope: newRope, questionIdx: m.questionIdx + 1 });
    }
  }

  if (m.status === "waiting") {
    const isChallenger = iAmA;
    return (
      <div className="page">
        <div className="card" style={{ textAlign: "center", padding: 40 }}>
          <Clock size={30} color="var(--accent-2)" />
          <h2 style={{ marginTop: 12 }}>Waiting for {oppName}…</h2>
          <p className="sub" style={{ marginTop: 6 }}>Ch. 1 — Number Systems and Complex Numbers · first right answer pulls the rope.</p>
          {isChallenger ? <p className="sub" style={{ marginTop: 6 }}>Your challenge is waiting. They have 45 seconds to accept.</p> : null}
          {!isChallenger ? <button className="btn" style={{ marginTop: 18 }} onClick={() => void updateTugMatch(m.id, { status: "playing" })}>Accept — start the match</button> : null}
          <div><button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={props.onExit}>Cancel</button></div>
        </div>
      </div>
    );
  }

  if (m.status === "finished") {
    const iWon = m.winnerId === me.id;
    return (
      <div className="page">
        <div className="card" style={{ textAlign: "center", padding: 32 }}>
          <h2>{iWon ? "You won!" : `${oppName} won`}</h2>
          <p className="sub" style={{ marginTop: 6 }}>{oppName} had the rope after {m.round - 1} rounds. {iWon ? "+50 points." : "−10 points."}</p>
          <div className="rope-bar"><span className="rope-marker" style={{ left: "50%" }} /></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span><Avatar name={me.displayName} size={40} /> You</span>
            <span>{oppName} <Avatar name={oppName} size={40} /></span>
          </div>
          <p className="sub" style={{ marginTop: 10 }}>{iWon ? `You are ${myRounds - oppRounds} up` : `${oppName} is ${oppRounds - myRounds} up`}</p>
          <div className="round-dots" style={{ marginTop: 12 }}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <span key={i} className={i < myRounds ? "a" : i < myRounds + oppRounds ? "b" : ""} />)}
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 20 }}>
            <button className="btn btn-ghost" onClick={props.onExit}>All matches</button>
            <button className="btn" onClick={props.onExit}>Rematch</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head"><h1>Tug of War — Round {m.round}</h1><p className="sub">You vs {oppName} · first right answer pulls the rope</p></div>
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
          <span>You · {myRounds} rounds</span><span>{oppRounds} rounds · {oppName}</span>
        </div>
        <div className="rope-bar"><span className="rope-marker" style={{ left: `${50 + myRope * 14}%` }} /></div>
        <p className="sub" style={{ textAlign: "center" }}>{myRope > 0 ? `You are ${myRope} up` : myRope < 0 ? `${oppName} is ${-myRope} up` : "Rope is in the middle"}</p>
        {roundWinner ? <p style={{ textAlign: "center", fontWeight: 700, marginTop: 8 }}>{roundWinner} pulled the round!</p> : null}
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <strong>Question</strong>
        <p style={{ fontSize: 17, fontWeight: 600, margin: "12px 0" }}>{q.text}</p>
        {q.options.map((opt, oi) => (
          <button key={oi} className={`option-card ${picked === oi ? "picked" : ""}`} disabled={answered} onClick={() => void answer(oi)}>
            <span className="option-letter">{["A", "B", "C", "D"][oi]}</span><span>{opt}</span>
            {answered && oi === q.answer ? <span style={{ marginLeft: "auto", color: "var(--green)", fontWeight: 700, fontSize: 13 }}>✓ Correct</span> : null}
          </button>
        ))}
        {answered && picked !== q.answer ? <p className="error-text">Wrong — the rope stays where it is. Next question coming up…</p> : null}
      </div>
      <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={props.onExit}>Leave match</button>
    </div>
  );
}
