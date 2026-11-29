// Home + Courses + chapter detail + lecture player.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Flame, Trophy, Swords, Play, Megaphone, ChevronRight, BookOpen,
  FileText, Video, ArrowLeft, ArrowRight, Upload, MessageSquare, Sigma, Atom, CircleHelp,
  CheckCircle2, ExternalLink,
} from "lucide-react";
import {
  greeting, firstName, scoreboardFor, timeAgo, drivePreview,
  adminAdd, adminUpdate,
  type RecordingRow,
} from "../firebase";
import { useStore, chaptersOfClass, recordingsOfChapter, filesOfChapter, testsOfChapter, questionsOfTest, classOf, chapterOf, type Store } from "../store";
import { Avatar, Chip, EmptyState, Modal, Ring, SubjectIcon } from "../ui";

// Real outline subject icon (Lucide) for the blue class cards.
function subjectIconEl(subjectId: string, size = 24) {
  if (subjectId === "physics") return <Atom size={size} />;
  if (subjectId === "english") return <BookOpen size={size} />;
  return <Sigma size={size} />;
}

// Subject colour as a hex value (same map as SubjectIcon in ui.tsx).
// The real site tints per-subject chrome with it: the class progress bar,
// the chapter number circles and the lecture number squares.
function subjectHex(color: string): string {
  if (color === "red") return "#e5484d";
  if (color === "yellow") return "#f2c200";
  if (color === "grey") return "#64748b";
  return "#2f7bff";
}
function subjectFg(color: string): string {
  return color === "yellow" ? "#1a1a1a" : "#fff";
}

// Class avatar initials from the class name's first two words — this is
// exactly how the real site renders a class with no teacher photo
// ("Crash Course by Sir Rashid" -> "CC"). We never fetch teacher photos
// from the real site, so every class gets its initials circle.
function classInitials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  return (words[0]?.[0] ?? "") + (words[1]?.[0] ?? "");
}

// HONEST COMPLETION RULE: a chapter counts as Completed only when the
// signed-in student has a real, non-practice test result for it
// (testResults in Firestore). Nothing is ever hardcoded to Completed
// or 100% — the class "N of N chapters done" bar is the count of
// chapters where this holds, over the class's real chapter total.
function chapterCompleted(store: Store, chapterId: string): boolean {
  return store.results.some((x) => x.userId === store.profile.id && x.chapterId === chapterId && !x.practice);
}

// Mini YouTube-style badge (red rounded square, white play triangle) for
// the red "Watch" link under each lecture — the real site links out to
// YouTube there. (This lucide version exports no Youtube icon.)
function YouTubeBadge() {
  return (
    <span style={{ display: "inline-grid", placeItems: "center", width: 16, height: 16, borderRadius: 4, background: "#e5484d", color: "#fff", flex: "0 0 auto" }}>
      <Play size={9} fill="#fff" />
    </span>
  );
}

// "added 23 Oct" line under a lecture: seed labels look like "new 27 Oct".
function addedText(label: string): string {
  const d = label.replace(/^new\s*/, "").trim();
  return d ? `added ${d}` : "";
}

// Robust YouTube ID extraction, local to the player. (The shared
// youtubeEmbed in firebase.ts only handles watch / youtu.be / embed —
// it misses /shorts/, /live/, /v/, music.youtube.com, youtube-nocookie
// and attribution links, so those lectures fell through to the
// "isn't a YouTube or Drive link" fallback and opened in a new tab.)
export function extractYouTubeId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let u: URL;
  try {
    u = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\./, "");
  // Attribution links wrap the real URL in a u= param.
  if (host === "youtube.com" && u.pathname === "/attribution_link") {
    const inner = u.searchParams.get("u");
    if (!inner) return null;
    const decoded = decodeURIComponent(inner);
    return extractYouTubeId(decoded.startsWith("/") ? `https://www.youtube.com${decoded}` : decoded);
  }
  if (host === "youtu.be") {
    const id = u.pathname.split("/").filter(Boolean)[0];
    return id && /^[\w-]{6,}$/.test(id) ? id : null;
  }
  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com" || host === "youtube-nocookie.com") {
    // Standard watch URLs (incl. music.youtube.com); extra params
    // (&si=, &t=, &list=, ...) are ignored by searchParams.
    const v = u.searchParams.get("v");
    if (v && /^[\w-]{6,}$/.test(v)) return v;
    // /embed/ID, /shorts/ID, /live/ID, /v/ID
    const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{6,})/);
    if (m) return m[1];
  }
  return null;
}

function youtubeEmbedLocal(url: string): string | null {
  const id = extractYouTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

export function HomePage() {
  const store = useStore();
  const me = store.profile;
  const myResults = store.results.filter((r) => r.userId === me.id);
  const testsThisWeek = myResults.filter((r) => Date.now() - r.createdAt < 7 * 86_400_000).length;
  const avg = myResults.length
    ? Math.round(myResults.reduce((a, r) => a + r.score, 0) / myResults.length)
    : 0;
  const usersSorted = [...store.users].sort((a, b) => scoreboardFor(b.id, store.results, store.duels, store.tug).points - scoreboardFor(a.id, store.results, store.duels, store.tug).points);
  const myPlace = usersSorted.findIndex((u) => u.id === me.id) + 1;
  const latestRec = [...store.recordings].sort((a, b) => b.number - a.number)[0];
  const latestChapter = latestRec ? chapterOf(store, latestRec.chapterId) : undefined;
  const latestClass = latestRec ? classOf(store, latestRec.classId) : undefined;
  const dateLine = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Karachi" });
  const nextTest = useMemo(() => {
    const aftabCh4 = store.chapters.find((c) => c.classId === "maths-aftab" && c.number === 4);
    if (!aftabCh4) return null;
    // First test with real attached questions — the seed leaves empty
    // placeholder tests behind, and the count shown is the real one,
    // never the stored questionCount (which can be a stale placeholder).
    const t = testsOfChapter(store, aftabCh4.id).find((x) => questionsOfTest(store, x.id).length > 0);
    return t ? { test: t, chapter: aftabCh4, realQ: questionsOfTest(store, t.id).length } : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.chapters, store.tests, store.questions]);
  const takenTestIds = new Set(myResults.filter((r) => !r.practice).map((r) => r.testId));
  const newClasses = [...store.recordings].slice(0, 4);

  return (
    <div className="page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div className="date-line">{dateLine}</div>
          <h1 className="greeting">{greeting(firstName(me.displayName))}</h1>
          <p className="sub">You&apos;re all caught up. Pick up where you left off.</p>
        </div>
        <div className="head-actions">
          <button className="btn btn-ghost" onClick={store.openAsk}><CircleHelp size={16} /> Ask a question</button>
          <button className="btn btn-ghost" onClick={() => store.go("courses")}>Courses <ArrowRight size={16} /></button>
        </div>
      </div>

      <div className="home-grid">
        <div>
          {latestRec && latestClass ? (
            <div className="hero">
              <div className="hero-top">
                <span className="hero-ic">{subjectIconEl(latestClass.subjectId)}</span>
                <div><strong>New class</strong><span>{latestClass.addedLabel.replace("new ", "")}</span></div>
              </div>
              <p className="hero-sub" style={{ marginTop: 18 }}>{latestClass.subjectId === "maths" ? "Mathematics" : latestClass.subjectId === "physics" ? "Physics" : "English"} · {latestClass.name}</p>
              <h2>Lecture {latestRec.number}</h2>
              <p className="hero-sub">Ch. {latestChapter?.number} · {latestChapter?.title}{latestRec.title.startsWith("Lecture") ? "" : ` — ${latestRec.title}`}</p>
              <div style={{ display: "flex", gap: 10, marginTop: 18, position: "relative", zIndex: 1 }}>
                <button className="btn" onClick={() => store.go("courses", { play: latestRec.id })}><Play size={16} /> Watch</button>
                <button className="btn btn-ghost" onClick={() => store.go("courses", { chapter: latestRec.chapterId })}>Open chapter</button>
              </div>
            </div>
          ) : (
            <div className="hero"><h2>Welcome to PrepLab</h2><p className="hero-sub">Classes, tests and lectures will appear here once the admin seeds the content.</p></div>
          )}

          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 16 }}>
            <div className="card stat-card">
              <Ring pct={Math.min(100, (testsThisWeek / 5) * 100)} size={76} label={`${testsThisWeek} of 5`} sub="this week" />
              <div><div className="big" style={{ fontSize: 20, fontWeight: 800 }}>Tests this week</div><div className="sub">Goal: 5 tests a week</div></div>
            </div>
            <div className="card stat-card">
              <Ring pct={avg} size={76} label={`${avg}%`} sub="average" color="var(--green)" />
              <div><div className="big" style={{ fontSize: 20, fontWeight: 800 }}>Average score</div><div className="sub">Across every test</div></div>
            </div>
          </div>

          <div className="section-head"><h2>Keep practising</h2><button className="link-btn" onClick={() => store.go("practice")}>All tests ›</button></div>
          {nextTest ? (
            <div className="card">
              <Chip tone="blue">Up next · Ch. {nextTest.chapter.number} · {takenTestIds.has(nextTest.test.id) ? "Taken" : "Not started"}</Chip>
              <h3 style={{ fontSize: 22, margin: "10px 0 6px" }}>{nextTest.chapter.title} — Test {nextTest.test.number}</h3>
              <p className="sub">{nextTest.realQ} questions · {nextTest.test.minutes} minutes</p>
              <button className="btn" style={{ marginTop: 14 }} onClick={() => store.go("practice", { test: nextTest.test.id })}>Take this test →</button>
            </div>
          ) : (
            <div className="card"><EmptyState icon={<BookOpen size={28} />} title="No tests yet" sub="Tests appear here once the admin seeds the content." /></div>
          )}

          <div className="section-head"><h2>More new classes</h2></div>
          {newClasses.length === 0 ? (
            <div className="card"><EmptyState icon={<Video size={28} />} title="No lectures yet" sub="Lectures will show up here once the admin adds them." /></div>
          ) : (
            <div className="class-cards">
              {newClasses.map((rec) => {
                const ch = chapterOf(store, rec.chapterId);
                const cls = classOf(store, rec.classId);
                return (
                  <button key={rec.id} className="class-card" onClick={() => store.go("courses", { play: rec.id })}>
                    <div className="hero-top">
                      <span className="hero-ic">{subjectIconEl(cls?.subjectId ?? "maths")}</span>
                      <div><strong>{cls?.name}</strong><span>{cls?.addedLabel}</span></div>
                    </div>
                    <h3>Lecture {rec.number}</h3>
                    <p className="cc-sub">Ch. {ch?.number} · {ch?.title}</p>
                    <span className="cc-watch"><Play size={14} /> Watch</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="section-head"><h2>Your subjects</h2><button className="link-btn" onClick={() => store.go("courses")}>All courses ›</button></div>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
            {store.subjects.map((s) => {
              const cls = store.classes.filter((c) => c.subjectId === s.id);
              const chCount = store.chapters.filter((c) => c.subjectId === s.id).length;
              return (
                <button key={s.id} className="card" style={{ textAlign: "left", color: "var(--text)" }} onClick={() => store.go("courses", { subject: s.id })}>
                  <SubjectIcon icon={s.icon} color={s.color} size={20} />
                  <div style={{ fontWeight: 700, marginTop: 10 }}>{s.name}</div>
                  <div className="sub">{cls.length === 0 ? "No classes yet" : `${cls.length} ${cls.length === 1 ? "class" : "classes"} · ${chCount} chapters`}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <div className="card stat-card-v">
              <div className="top-row"><Flame size={26} color="#fb923c" /><Ring pct={Math.min(100, (me.streak / 7) * 100)} size={64} label={`${me.streak}d`} color="#fb923c" /></div>
              <div className="big">{me.streak}<small> days</small></div>
              <div className="lbl">Daily streak</div>
            </div>
            <div className="card stat-card-v">
              <div className="top-row"><Trophy size={26} color="#f2c200" /></div>
              <div className="big">{myPlace > 0 ? `#${myPlace}` : "—"}</div>
              <div className="lbl">on the leaderboard</div>
            </div>
          </div>
          <div className="card" style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center", cursor: "pointer" }} onClick={() => store.go("duels")}>
            <span className="stat-ic" style={{ background: "rgba(239,68,68,0.15)", color: "#f87171" }}><Swords size={22} /></span>
            <div><strong>Challenge a classmate to a duel</strong><p className="sub">Same test, higher score wins. +50 points.</p></div>
            <ChevronRight size={18} style={{ marginLeft: "auto", color: "var(--muted)" }} />
          </div>

          <div className="section-head"><h2>Notices</h2><button className="link-btn" onClick={() => store.go("notices")}>All ›</button></div>
          <div className="card">
            {store.notices.length === 0 ? (
              <EmptyState icon={<Megaphone size={26} />} title="No notices" sub="New announcements from the academy will show up here." />
            ) : store.notices.slice(0, 3).map((n) => (
              <div key={n.id} style={{ padding: "8px 0", borderTop: "1px solid var(--border)" }}>
                <strong style={{ fontSize: 14 }}>{n.title}</strong>
                <p className="sub">{n.body}</p>
              </div>
            ))}
          </div>

          <div className="section-head"><h2>From the Query Board</h2><button className="link-btn" onClick={() => store.go("query")}>Open ›</button></div>
          <div className="card">
            <p className="sub" style={{ marginBottom: 6 }}>The latest questions from your classmates.</p>
            {[...store.queries].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4).map((q) => (
              <div className="query-row" key={q.id} onClick={() => store.go("query")} style={{ cursor: "pointer" }}>
                <Avatar name={q.authorName} size={34} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="q-title">{q.title}</div>
                  <div className="q-meta">{q.subject} · {q.authorName} · {timeAgo(q.createdAt)}</div>
                </div>
                <span className="sub" style={{ display: "flex", gap: 4, alignItems: "center" }}><MessageSquare size={13} /> {q.replies.length}</span>
              </div>
            ))}
            {store.queries.length === 0 ? <EmptyState icon={<BookOpen size={26} />} title="No questions yet" sub="Be the first to ask." /> : null}
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <h3>Stuck on something?</h3>
            <p className="sub" style={{ margin: "6px 0 14px" }}>Post your doubt on the Query Board. Teachers answer every day, and if a classmate has the same doubt they can tap &apos;Me too&apos;.</p>
            <button className="btn" onClick={store.openAsk}>Ask a question</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function CoursesPage() {
  const store = useStore();
  const chapterParam = store.params.chapter;
  const playParam = store.params.play;
  const classParam = store.params.class;

  // Deep link: open a chapter directly.
  if (chapterParam) {
    const ch = chapterOf(store, chapterParam);
    if (ch) return <ChapterDetail chapterId={ch.id} onBack={() => store.go("courses")} playRecId={playParam ?? undefined} />;
  }
  if (playParam) {
    const rec = store.recordings.find((r) => r.id === playParam);
    if (rec) return <ChapterDetail chapterId={rec.chapterId} onBack={() => store.go("courses")} playRecId={rec.id} />;
  }
  if (classParam) {
    const cls = classOf(store, classParam);
    if (cls) return <ClassDetail clsId={cls.id} onBack={() => store.go("courses")} onOpenChapter={(cid) => store.go("courses", { chapter: cid })} />;
  }

  // Real site: one card per subject, each listing its classes with a
  // teacher avatar + chevron. Subjects with no classes yet (General
  // Maths) have no card here — the real site shows only the three
  // subjects that have classes; the empty one still shows on Home.
  const subjects = store.subjects.filter((s) => store.classes.some((c) => c.subjectId === s.id));
  return (
    <div className="page">
      <div className="page-head">
        <h1>Courses</h1>
        <p className="sub">Pick a subject to find its classes, chapters, recordings and practice material.</p>
      </div>
      <div className="subject-cards">
        {subjects.map((s) => {
          const cls = store.classes.filter((c) => c.subjectId === s.id);
          const chCount = store.chapters.filter((c) => c.subjectId === s.id).length;
          const recCount = store.recordings.filter((r) => store.chapters.find((c) => c.id === r.chapterId)?.subjectId === s.id).length;
          return (
            <div key={s.id} className="subject-card">
              <div className="subject-card-head">
                <SubjectIcon icon={s.icon} color={s.color} size={20} />
                <div>
                  <div className="sc-name">{s.name}</div>
                  <div className="sc-meta">{cls.length} {cls.length === 1 ? "class" : "classes"} · {chCount} chapters · {recCount} recordings</div>
                </div>
              </div>
              {cls.map((c) => (
                <button key={c.id} className="subject-class-row" onClick={() => store.go("courses", { class: c.id })}>
                  <span className="class-avatar" style={{ width: 30, height: 30, background: subjectHex(s.color), color: subjectFg(s.color), fontSize: 11 }}>
                    {classInitials(c.name)}
                  </span>
                  <span className="sc-label">{c.name}</span>
                  <ChevronRight size={16} className="chev" />
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ClassDetail(props: { clsId: string; onBack: () => void; onOpenChapter: (id: string) => void }) {
  const store = useStore();
  const cls = classOf(store, props.clsId);
  const chs = chaptersOfClass(store, props.clsId);
  // Progress bar grows from 0 on mount (real site's bar fills in).
  const [barOn, setBarOn] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setBarOn(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  if (!cls) return null;
  const subject = store.subjects.find((s) => s.id === cls.subjectId);
  const recs = store.recordings.filter((r) => r.classId === cls.id).length;
  const hex = subjectHex(subject?.color ?? "blue");
  // Honest progress: chapters the student actually completed (see
  // chapterCompleted) over the class's real chapter total.
  const doneCount = chs.filter((ch) => chapterCompleted(store, ch.id)).length;
  const pct = chs.length ? Math.round((doneCount / chs.length) * 100) : 0;
  return (
    <div className="page">
      <div className="crumb">
        <button onClick={props.onBack}>Courses</button>
        <span className="sep">›</span>
        <span className="here">{subject?.name ?? ""}</span>
      </div>
      <div className="class-hero">
        <span className="class-avatar" style={{ width: 64, height: 64, background: hex, color: subjectFg(subject?.color ?? "blue"), fontSize: 22 }}>
          {classInitials(cls.name)}
        </span>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="ch-eyebrow">{subject?.name ?? ""}</div>
          <h1>{cls.name}</h1>
          <div className="ch-sub">{chs.length} chapters · {recs} recordings</div>
        </div>
        <div className="ch-progress">
          <div className="row"><span>{doneCount} of {chs.length} chapters done</span><strong>{pct}%</strong></div>
          <div className="progress"><div className="progress-fill" style={{ width: barOn ? `${pct}%` : "0%", background: hex }} /></div>
        </div>
      </div>
      <div className="section-head"><h2>Chapters</h2></div>
      <div className="card" style={{ padding: "6px 0" }}>
        {chs.map((ch) => {
          const r = recordingsOfChapter(store, ch.id);
          const f = filesOfChapter(store, ch.id);
          const done = chapterCompleted(store, ch.id);
          return (
            <div className="chapter-row" key={ch.id} onClick={() => props.onOpenChapter(ch.id)}>
              <span className="chapter-num" style={{ background: hex, color: subjectFg(subject?.color ?? "blue") }}>{ch.number}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ fontSize: 14 }}>{ch.title} {done ? <span className="chip chip-green" style={{ marginLeft: 6, verticalAlign: "1px" }}><CheckCircle2 size={11} /> Completed</span> : null}</strong>
                <p className="sub">{r.length} recording{r.length === 1 ? "" : "s"} · {f.length} practice file{f.length === 1 ? "" : "s"}</p>
              </div>
              <ChevronRight size={16} color="var(--muted)" className="chev" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ChapterDetail(props: { chapterId: string; onBack: () => void; playRecId?: string }) {
  const store = useStore();
  const ch = chapterOf(store, props.chapterId);
  const [tab, setTab] = useState<"rec" | "practice">("rec");
  const [playing, setPlaying] = useState<RecordingRow | null>(() => {
    if (!props.playRecId) return null;
    return store.recordings.find((r) => r.id === props.playRecId) ?? null;
  });
  // Theater mode: sidebar hidden while a lecture plays (default on
  // open). The toggle in the player header brings it back.
  const [sidebarHidden, setSidebarHidden] = useState(true);
  useEffect(() => {
    document.body.classList.toggle("theater", playing !== null && sidebarHidden);
    return () => document.body.classList.remove("theater");
  }, [playing, sidebarHidden]);
  function openLecture(r: RecordingRow) {
    setSidebarHidden(true);
    setPlaying(r);
  }
  const [uploadFor, setUploadFor] = useState<RecordingRow | null>(null);
  const [uploadUrl, setUploadUrl] = useState("");
  const [uploadDur, setUploadDur] = useState("");
  const [saving, setSaving] = useState(false);
  // Sliding tab indicator: measures the active pill and glides to it.
  // ROOT CAUSE of the snap: the old code measured in a post-paint
  // useEffect and carried an inline `transition: "none"` override tied
  // to the mount state (indicator.width === 0) — the position update
  // could land in the same frame batch as the tab switch with the
  // transition suppressed, so the pill jumped instead of gliding.
  // Now: measured synchronously in useLayoutEffect (before paint, so
  // the position is correct in the same commit as the tab switch), the
  // transition lives inline and is UNCONDITIONAL, and the indicator
  // starts invisible (opacity 0) until the first measurement lands —
  // no "none" override anywhere. The pill element persists across tab
  // switches, so its transform change always runs the 320ms glide.
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });
  useLayoutEffect(() => {
    const el = tabRefs.current[tab === "rec" ? 0 : 1];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  }, [tab]);
  useEffect(() => {
    const onResize = () => {
      const el = tabRefs.current[tab === "rec" ? 0 : 1];
      if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [tab]);
  if (!ch) return null;
  const cls = classOf(store, ch.classId);
  const recs = recordingsOfChapter(store, ch.id);
  const files = filesOfChapter(store, ch.id);
  const siblings = chaptersOfClass(store, ch.classId);
  const prev = siblings.find((s) => s.number === ch.number - 1);
  const next = siblings.find((s) => s.number === ch.number + 1);
  const done = chapterCompleted(store, ch.id);
  const subject = store.subjects.find((s) => s.id === ch.subjectId);
  const hex = subjectHex(subject?.color ?? "blue");
  // Embed sources, resolved once per render (local YouTube parser
  // handles /live/, /shorts/ etc.; Drive preview path unchanged).
  const ytEmbed = playing?.url ? youtubeEmbedLocal(playing.url) : null;
  const driveEmbed = playing?.url ? drivePreview(playing.url) : null;

  async function saveUpload() {
    if (!uploadFor) return;
    setSaving(true);
    try {
      if (uploadFor.id.startsWith("new-")) {
        await adminAdd("recordings", {
          classId: uploadFor.classId, chapterId: uploadFor.chapterId,
          number: uploadFor.number, title: uploadFor.title,
          duration: uploadDur || "—", url: uploadUrl.trim() || null,
          teacher: uploadFor.teacher, addedLabel: "new",
        });
      } else {
        await adminUpdate("recordings", uploadFor.id, { url: uploadUrl.trim() || null, duration: uploadDur || uploadFor.duration });
      }
      store.toast("Lecture link saved.");
      setUploadFor(null);
    } catch {
      store.toast("Could not save — check your connection.");
    }
    setSaving(false);
  }

  return (
    <div className="page">
      <div className="crumb">
        <button onClick={() => store.go("courses")}>Courses</button>
        <span className="sep">›</span>
        <button onClick={() => store.go("courses", { class: cls?.id ?? "" })}>{subject?.name ?? ""}</button>
        <span className="sep">›</span>
        <span className="here">{cls?.name ?? ""}</span>
      </div>
      <div className="chapter-hero">
        <div className="ch-eyebrow">
          Chapter {ch.number}
          {done ? <span className="chip chip-green"><CheckCircle2 size={11} /> Completed</span> : null}
        </div>
        <h1>{ch.title}</h1>
        <div className="ch-sub">{cls?.name} · {subject?.name}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
        <div className="seg-tabs">
          <span className="seg-indicator" style={{
            transform: `translateX(${indicator.left}px)`, width: indicator.width,
            opacity: indicator.ready ? 1 : 0,
            transition: "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease",
            willChange: "transform, width",
          }} />
          <button ref={(el) => { tabRefs.current[0] = el; }} className={`seg-tab ${tab === "rec" ? "active" : ""}`} onClick={() => setTab("rec")}><Video size={15} /> Recordings <span className="cnt">{recordingsOfChapter(store, ch.id).length}</span></button>
          <button ref={(el) => { tabRefs.current[1] = el; }} className={`seg-tab ${tab === "practice" ? "active" : ""}`} onClick={() => setTab("practice")}><FileText size={15} /> Practice <span className="cnt">{files.length}</span></button>
        </div>
        {store.isAdmin ? (
          <button className="btn btn-ghost btn-sm" onClick={() => {
            const n = recordingsOfChapter(store, ch.id).length + 1;
            setUploadFor({ id: `new-${Date.now()}`, classId: ch.classId, chapterId: ch.id, number: n, title: `Lecture ${n}`, duration: "", url: null, teacher: cls?.teacher ?? "", addedLabel: "new" });
            setUploadUrl(""); setUploadDur("");
          }}>
            <Upload size={14} /> Upload lecture
          </button>
        ) : null}
      </div>
      <div key={tab} className="tab-fade">
        {tab === "rec" ? (
          recs.length === 0 ? (
            <div className="card"><EmptyState icon={<Video size={26} />} title="No recordings yet" sub="The admin hasn't uploaded a lecture for this chapter yet." /></div>
          ) : (
            <div className="lec-grid">
              {recs.map((r) => (
                <div key={r.id} className="lec-card" onClick={() => openLecture(r)}>
                  <div className="lec-top">
                    <span className="lec-num" style={{ background: hex, color: subjectFg(subject?.color ?? "blue") }}>{r.number}</span>
                    <span style={{ display: "flex", gap: 6 }}>
                      {store.isAdmin ? (
                        <button className="lec-watch" onClick={(e) => { e.stopPropagation(); setUploadFor(r); setUploadUrl(r.url ?? ""); setUploadDur(r.duration); }}>
                          <Upload size={12} /> {r.url ? "Edit link" : "Upload"}
                        </button>
                      ) : null}
                      <button className="lec-watch" onClick={(e) => { e.stopPropagation(); openLecture(r); }}><Play size={12} /> Watch</button>
                    </span>
                  </div>
                  <h3>{r.title}</h3>
                  <div className="lec-sub">{cls?.name}{addedText(r.addedLabel) ? ` · ${addedText(r.addedLabel)}` : ""}</div>
                  {r.url ? (
                    <a className="lec-yt" href={r.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                      <YouTubeBadge /> Watch <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span className="lec-yt muted">Not uploaded yet</span>
                  )}
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="card" style={{ padding: "6px 0" }}>
            {files.length === 0 ? (
              <EmptyState icon={<FileText size={26} />} title="No practice files yet" sub="Practice sheets and solution videos will appear here once the admin adds them." />
            ) : files.map((f) => (
              <div className="practice-row" key={f.id}>
                <span className="file-ic" style={{ background: f.kind === "video" ? "#e5484d" : "#2f7bff" }}>
                  {f.kind === "video" ? <Video size={18} /> : <FileText size={18} />}
                </span>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 14 }}>{f.title}</strong>
                  <p className="sub">{f.kind === "video" ? "Video" : "PDF"}</p>
                </div>
                {f.url ? (
                  <a className="file-link" href={f.url} target="_blank" rel="noreferrer">{f.kind === "video" ? "Watch" : "Open"} <ExternalLink size={12} /></a>
                ) : (
                  <span className="chip chip-grey">Not uploaded yet</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ marginTop: 10 }}>
        {prev ? (
          <button className="next-card" onClick={() => store.go("courses", { chapter: prev.id })}>
            <ArrowLeft size={18} className="chev-l" />
            <div><div className="nc-eyebrow">Previous chapter</div><div className="nc-title">{prev.number}. {prev.title}</div></div>
          </button>
        ) : null}
        {next ? (
          <button className="next-card" onClick={() => store.go("courses", { chapter: next.id })}>
            <div><div className="nc-eyebrow">Next chapter</div><div className="nc-title">{next.number}. {next.title}</div></div>
            <ChevronRight size={18} className="chev" />
          </button>
        ) : null}
      </div>

      {playing ? createPortal(
        <div className={`player-wrap${sidebarHidden ? "" : " with-sidebar"}`}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 10, flexWrap: "wrap" }}>
            <strong style={{ color: "#fff" }}>{playing.title} — Ch. {ch.number} {ch.title}{playing.duration && playing.duration !== "—" ? ` · ${playing.duration}` : ""}</strong>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setSidebarHidden((v) => !v)}>{sidebarHidden ? "Sidebar dikhao" : "Sidebar chhupao"}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setPlaying(null)}>Close ✕</button>
            </div>
          </div>
          {ytEmbed ? (
            <iframe src={ytEmbed} title={playing.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          ) : driveEmbed ? (
            <iframe src={driveEmbed} title={playing.title} allow="autoplay" allowFullScreen />
          ) : playing.url ? (
            <div className="card" style={{ flex: 1, display: "grid", placeItems: "center", textAlign: "center" }}>
              <div><strong>This lecture link isn&apos;t a YouTube or Drive link.</strong><p className="sub" style={{ marginTop: 6 }}>Open it directly:</p><a className="btn" style={{ marginTop: 12, textDecoration: "none" }} href={playing.url} target="_blank" rel="noreferrer">Open lecture link</a></div>
            </div>
          ) : (
            <div className="card" style={{ flex: 1, display: "grid", placeItems: "center", textAlign: "center" }}>
              <div><strong>Lecture not uploaded yet</strong><p className="sub" style={{ marginTop: 6 }}>The admin adds the link for this recording.</p></div>
            </div>
          )}
        </div>,
        document.body,
      ) : null}

      {uploadFor ? (
        <Modal title={uploadFor.id.startsWith("new-") ? "Upload lecture" : "Lecture link"} onClose={() => setUploadFor(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setUploadFor(null)}>Cancel</button><button className="btn" disabled={saving} onClick={() => void saveUpload()}>{saving ? "Saving…" : "Save"}</button></>}>
          <div className="field"><label>Recording</label><div className="input" style={{ background: "var(--card-2)" }}>{uploadFor.title} — Ch. {ch.number} {ch.title}</div></div>
          <div className="field"><label>Video link (YouTube or Google Drive)</label>
            <input className="input" placeholder="https://www.youtube.com/watch?v=… or Drive share link" value={uploadUrl} onChange={(e) => setUploadUrl(e.target.value)} />
            <span className="hint">Paste a YouTube or Drive link. No file storage on this plan — links only.</span>
          </div>
          <div className="field"><label>Duration (e.g. 1 h 40 min)</label>
            <input className="input" placeholder="58 min" value={uploadDur} onChange={(e) => setUploadDur(e.target.value)} />
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
