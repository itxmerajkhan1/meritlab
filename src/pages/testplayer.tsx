// Shared timed test player: chapter test, custom practice, or duel go.
// Timer 1 min/question, palette, flagging, hand-in modal, results with
// per-question review. Chapter tests score 4 points per correct answer;
// custom practice scores NO points ("Practice only, no points").

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Flag, Clock, CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import { saveResult, type QuestionRow, type TestRow } from "../firebase";
import { useStore } from "../store";
import { Modal, Ring } from "../ui";

export type PlayerMode = "test" | "practice" | "duel";

export function TestPlayer(props: {
  test: TestRow;
  chapterTitle: string;
  questions: QuestionRow[];
  mode: PlayerMode;
  duelId?: string;
  onExit: () => void;
  onDuelDone?: (score: number, total: number, timeSec: number) => void;
}) {
  const store = useStore();
  const { test, questions, mode } = props;
  const total = questions.length;
  const totalSec = total * 60;
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() => questions.map(() => -1));
  const [flagged, setFlagged] = useState<number[]>([]);
  const [perQ, setPerQ] = useState<number[]>(() => questions.map(() => 0));
  const [left, setLeft] = useState(totalSec);
  const [showHandIn, setShowHandIn] = useState(false);
  const [result, setResult] = useState<{ correct: number; timeUsed: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const startedAt = useRef(Date.now());
  const qStart = useRef(Date.now());

  useEffect(() => {
    if (result) return;
    const t = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) { clearInterval(t); void handIn(true); return 0; }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const answeredCount = useMemo(() => answers.filter((a) => a >= 0).length, [answers]);
  const unanswered = useMemo(() => answers.map((a, i) => (a < 0 ? i + 1 : -1)).filter((n) => n > 0), [answers]);

  function goTo(n: number) {
    setPerQ((p) => { const c = [...p]; c[idx] = p[idx] + Math.round((Date.now() - qStart.current) / 1000); return c; });
    qStart.current = Date.now();
    setIdx(Math.max(0, Math.min(total - 1, n)));
  }
  function pick(opt: number) {
    setAnswers((a) => { const c = [...a]; c[idx] = opt; return c; });
  }
  function toggleFlag() {
    setFlagged((f) => (f.includes(idx) ? f.filter((x) => x !== idx) : [...f, idx]));
  }

  async function handIn(auto = false) {
    if (saving || result) return;
    setSaving(true);
    const finalPerQ = perQ.map((p, i) => (i === idx ? p + Math.round((Date.now() - qStart.current) / 1000) : p));
    setPerQ(finalPerQ);
    const correct = questions.filter((q, i) => answers[i] === q.answer).length;
    const timeUsed = Math.round((Date.now() - startedAt.current) / 1000);
    const isPractice = mode === "practice";
    try {
      await saveResult({
        userId: store.user.uid,
        userName: store.profile.displayName,
        testId: test.id,
        chapterId: test.chapterId,
        chapterTitle: props.chapterTitle,
        practice: isPractice,
        score: total ? Math.round((correct / total) * 100) : 0,
        total,
        correct,
        answered: answeredCount,
        timeUsedSec: timeUsed,
        answers,
        flagged,
        perQuestionSec: finalPerQ,
        pointsEarned: isPractice ? 0 : correct * 4,
        createdAt: Date.now(),
      });
    } catch {
      store.toast("Result could not be saved — check your connection.");
    }
    setSaving(false);
    setResult({ correct, timeUsed });
    if (mode === "duel" && props.onDuelDone) props.onDuelDone(correct, total, timeUsed);
    if (auto) store.toast("Time is up — your test was handed in.");
  }

  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  const modeLabel = mode === "practice" ? "Custom practice" : mode === "duel" ? "Duel" : "Practice test";
  const letters = ["A", "B", "C", "D"];

  if (result) {
    const pct = total ? Math.round((result.correct / total) * 100) : 0;
    const avgPerQ = answeredCount ? Math.round(result.timeUsed / answeredCount) : 0;
    return (
      <div className="page">
        <div className="page-head">
          <h1>{mode === "practice" ? "Keep practising." : "Test handed in."}</h1>
          <p className="sub">{props.chapterTitle} · Handed in {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · {mode === "practice" ? "Practice only, no points." : `${result.correct * 4} points earned (4 per correct answer).`}</p>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "auto 1fr", alignItems: "center" }}>
          <Ring pct={pct} size={130} label={`${pct}%`} sub="score" />
          <div>
            <h2 style={{ fontSize: 26 }}>{result.correct} out of {total} correct</h2>
            <p className="sub">{mode === "practice" ? "Custom practice does not count for points or ranks." : "Your best scores build your rank in each chapter, from Rookie to Master."}</p>
          </div>
        </div>
        <div className="stat-cards" style={{ marginTop: 18 }}>
          <div className="card"><div className="sub">Accuracy</div><div className="big">{answeredCount ? Math.round((result.correct / answeredCount) * 100) : 0}%</div><div className="sub">of the {answeredCount} you answered</div></div>
          <div className="card"><div className="sub">Time used</div><div className="big">{Math.floor(result.timeUsed / 60)} min {result.timeUsed % 60} s</div><div className="sub">of {total} min</div></div>
          <div className="card"><div className="sub">Per question</div><div className="big">{avgPerQ} s</div><div className="sub">on average, answered ones</div></div>
          <div className="card"><div className="sub">Not answered</div><div className="big">{total - answeredCount}</div><div className="sub">counts as wrong</div></div>
        </div>
        <div className="section-head"><h2>Time on each question</h2><p>The line marks a minute a question. Tap a bar to see that question.</p></div>
        <div className="card">
          <TimeBars questions={questions} answers={answers} perQ={perQ} />
          <p className="sub" style={{ marginTop: 8 }}>
            <span style={{ color: "var(--green)" }}>■ Correct</span>{"  "}
            <span style={{ color: "var(--red)" }}>■ Wrong</span>{"  "}
            <span style={{ color: "var(--muted)" }}>■ Not answered</span>
          </p>
        </div>
        <div className="section-head"><h2>Review your answers</h2><p>All {total} · Wrong {total - result.correct - (total - answeredCount)} · Not answered {total - answeredCount} · Flagged {flagged.length}</p></div>
        {questions.map((q, i) => {
          const picked = answers[i];
          const isCorrect = picked === q.answer;
          const status = picked < 0 ? "Not answered" : isCorrect ? "Correct" : "Wrong";
          return (
            <div className="card" key={q.id} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <span className="sub">Ch. {props.chapterTitle} · Q{i + 1}</span>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {flagged.includes(i) ? <span className="chip chip-yellow">Flagged</span> : null}
                  <span className={`chip ${status === "Correct" ? "chip-green" : status === "Wrong" ? "chip-red" : "chip-grey"}`}>{status}</span>
                </span>
              </div>
              <p style={{ fontWeight: 600, margin: "8px 0 12px" }}>{q.text}</p>
              {q.options.map((opt, oi) => {
                const cls = oi === q.answer ? "correct" : oi === picked && !isCorrect ? "wrong-pick" : "";
                return (
                  <div key={oi} className={`option-card ${cls}`} style={{ cursor: "default" }}>
                    <span className="option-letter">{letters[oi]}</span>
                    <span>{opt}</span>
                    {oi === q.answer ? <span style={{ marginLeft: "auto", color: "var(--green)", fontWeight: 700, fontSize: 13 }}>✓ Correct</span> : null}
                    {oi === picked && !isCorrect ? <span style={{ marginLeft: "auto", color: "var(--red)", fontWeight: 700, fontSize: 13 }}>Your answer</span> : null}
                  </div>
                );
              })}
            </div>
          );
        })}
        <button className="btn" onClick={props.onExit}>Back to Practice tests</button>
      </div>
    );
  }

  const q = questions[idx];
  if (!q) return <div className="page"><div className="empty-state"><strong>No questions in this test yet.</strong><p>Questions for this chapter are coming soon.</p></div></div>;

  return (
    <div className="page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ fontSize: 22 }}>{modeLabel} · {props.chapterTitle}</h1>
          <p className="sub">{answeredCount} of {total} answered {mode === "practice" ? "· Practice only, no points" : "· 4 points per correct answer"}</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span className="chip chip-blue" style={{ fontSize: 14, padding: "8px 14px" }}><Clock size={15} /> {mm}:{ss}</span>
          <button className="btn" onClick={() => setShowHandIn(true)}>Hand in</button>
        </div>
      </div>
      <div className="test-layout">
        <div>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>Question {idx + 1} of {total}</strong>
              <button className="link-btn" onClick={toggleFlag} style={{ display: "flex", gap: 6, alignItems: "center", color: flagged.includes(idx) ? "#f59e0b" : undefined }}>
                <Flag size={14} /> {flagged.includes(idx) ? "Flagged for review" : "Flag for review"}
              </button>
            </div>
            <p style={{ fontSize: 17, fontWeight: 600, margin: "16px 0" }}>{q.text}</p>
            {q.options.map((opt, oi) => (
              <button key={oi} className={`option-card ${answers[idx] === oi ? "picked" : ""}`} onClick={() => pick(oi)}>
                <span className="option-letter">{letters[oi]}</span><span>{opt}</span>
              </button>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
              <button className="btn btn-ghost btn-sm" disabled={idx === 0} onClick={() => goTo(idx - 1)}><ChevronLeft size={15} /> Previous</button>
              <span className="sub">{idx + 1}/{total}</span>
              {idx === total - 1 ? (
                <button className="btn btn-sm" onClick={() => setShowHandIn(true)}>Hand in — result dekho</button>
              ) : (
                <button className="btn btn-ghost btn-sm" onClick={() => goTo(idx + 1)}>Next <ChevronRight size={15} /></button>
              )}
            </div>
          </div>
        </div>
        <div className="card">
          <strong>Questions</strong>
          <div className="palette" style={{ marginTop: 12 }}>
            {questions.map((qq, i) => (
              <button key={qq.id} className={`${answers[i] >= 0 ? "answered" : ""} ${flagged.includes(i) ? "flagged" : ""} ${i === idx ? "current" : ""}`} onClick={() => goTo(i)}>
                {i + 1}
              </button>
            ))}
          </div>
          <p className="sub" style={{ marginTop: 12 }}>
            <span style={{ color: "var(--accent-2)" }}>■ Answered</span>{"  "}
            <span>■ Not answered</span>{"  "}
            <span style={{ color: "#f59e0b" }}>■ Flagged</span>
          </p>
        </div>
      </div>
      {showHandIn ? (
        <Modal title="Hand in your test?" onClose={() => setShowHandIn(false)}
          footer={<><button className="btn btn-ghost" onClick={() => setShowHandIn(false)}>Keep going</button><button className="btn" disabled={saving} onClick={() => { setShowHandIn(false); void handIn(); }}>{saving ? "Handing in…" : "Hand in"}</button></>}>
          <p>You&apos;ve answered {answeredCount} of {total}, with {mm}:{ss} still on the clock. Once it&apos;s handed in, answers can&apos;t be changed.</p>
          {unanswered.length > 0 ? <p style={{ marginTop: 10 }}>Not answered ({unanswered.length}): {unanswered.join(", ")}</p> : null}
          {flagged.length > 0 ? <p style={{ marginTop: 6 }}>Flagged for review ({flagged.length}): {flagged.map((f) => f + 1).join(", ")}</p> : null}
        </Modal>
      ) : null}
    </div>
  );
}

function TimeBars(props: { questions: QuestionRow[]; answers: number[]; perQ: number[] }) {
  // Bar height = real seconds spent on that question (60 s = full
  // height, the one-minute-a-question line).
  return (
    <div className="time-bars" aria-label="Time per question">
      {props.questions.map((q, i) => {
        const picked = props.answers[i];
        const color = picked < 0 ? "var(--ring-track)" : picked === q.answer ? "var(--green)" : "var(--red)";
        const secs = props.perQ[i] ?? 0;
        const h = Math.max(8, Math.min(100, (secs / 60) * 100));
        return <button key={q.id} type="button" title={`Q${i + 1} — ${secs}s`} style={{ height: `${h}%`, background: color }} />;
      })}
    </div>
  );
}

export function ResultIcon(props: { ok: boolean }) {
  return props.ok ? <CheckCircle2 size={16} color="var(--green)" /> : <XCircle size={16} color="var(--red)" />;
}
export function UnansweredIcon() {
  return <MinusCircle size={16} color="var(--muted)" />;
}
