// Home + Courses + subject/class/chapter detail + lecture player modal.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Flame, Trophy, Swords, Play, Megaphone, ChevronRight, BookOpen,
  FileText, Video, ArrowLeft, ArrowRight, Upload, MessageSquare, Sigma, Atom, CircleHelp,
  CheckCircle2, ExternalLink, Search, Maximize, X, Star, ClipboardList, Layers,
} from "lucide-react";
import {
  greeting, firstName, scoreboardFor, timeAgo, drivePreview,
  adminAdd, adminUpdate,
  type RecordingRow,
} from "../firebase";
import { useStore, chaptersOfClass, recordingsOfChapter, filesOfChapter, testsOfChapter, classOf, chapterOf, type Store } from "../store";
import { Avatar, Chip, EmptyState, Modal, Ring, SubjectIcon, subjectTileColor } from "../ui";

// Real outline subject icon (Lucide) for the blue class cards.
function subjectIconEl(subjectId: string, size = 24) {
  if (subjectId === "physics") return <Atom size={size} />;
  if (subjectId === "english") return <BookOpen size={size} />;
  return <Sigma size={size} />;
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

// Sum recording durations ("1 h 40 min", "58 min") for chapter cards.
// Unparseable placeholders ("—") are skipped; returns "" when unknown.
function totalDuration(recs: RecordingRow[]): string {
  let mins = 0;
  for (const r of recs) {
    const h = r.duration.match(/(\d+)\s*h/);
    const m = r.duration.match(/(\d+)\s*min/);
    if (h) mins += Number(h[1]) * 60;
    if (m) mins += Number(m[1]);
  }
  if (mins === 0) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? (m > 0 ? `${h} h ${m} min` : `${h} h`) : `${m} min`;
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
  const board = scoreboardFor(me.id, store.results, store.duels, store.tug, store.guildWar.awards[me.id] ?? 0);
  const usersSorted = [...store.users].filter((u) => u.status === "approved")
    .sort((a, b) => scoreboardFor(b.id, store.results, store.duels, store.tug, store.guildWar.awards[b.id] ?? 0).points - scoreboardFor(a.id, store.results, store.duels, store.tug, store.guildWar.awards[a.id] ?? 0).points);
  const myPlace = usersSorted.findIndex((u) => u.id === me.id) + 1;
  const latestRec = [...store.recordings].sort((a, b) => b.number - a.number)[0];
  const latestChapter = latestRec ? chapterOf(store, latestRec.chapterId) : undefined;
  const latestClass = latestRec ? classOf(store, latestRec.classId) : undefined;
  const dateLine = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Karachi" });
  const nextTest = useMemo(() => {
    const aftabCh4 = store.chapters.find((c) => c.classId === "maths-aftab" && c.number === 4);
    if (!aftabCh4) return null;
    // First test with real attached questions, from the stored
    // questionCount — kept true by the attach functions and the Admin
    // "Recount test questions" fix, so it can be trusted here.
    const t = testsOfChapter(store, aftabCh4.id).find((x) => x.questionCount > 0);
    return t ? { test: t, chapter: aftabCh4, realQ: t.questionCount } : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.chapters, store.tests]);
  const takenTestIds = new Set(myResults.filter((r) => !r.practice).map((r) => r.testId));
  const newClasses = [...store.recordings].slice(0, 4);

  // Resume card: the chapter of the student's most recent real test
  // result; before any result, the newest lecture's chapter. Progress
  // shown is the real best score in that chapter — never invented.
  const resume = useMemo(() => {
    const last = [...myResults].filter((r) => !r.practice).sort((a, b) => b.createdAt - a.createdAt)[0];
    const chapterId = last?.chapterId ?? latestRec?.chapterId;
    if (!chapterId) return null;
    const ch = chapterOf(store, chapterId);
    if (!ch) return null;
    const cls = classOf(store, ch.classId);
    const best = myResults.filter((r) => r.chapterId === ch.id && !r.practice);
    return {
      chapter: ch, cls,
      bestPct: best.length ? Math.max(...best.map((r) => r.score)) : null,
      recs: recordingsOfChapter(store, ch.id).length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.results, store.chapters, store.classes, store.recordings]);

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
          <button className="btn" onClick={() => resume ? store.go("courses", { chapter: resume.chapter.id }) : store.go("courses")}>
            Continue learning <ArrowRight size={16} />
          </button>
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
              <div style={{ display: "flex", gap: 10, marginTop: 18, position: "relative", zIndex: 1, flexWrap: "wrap" }}>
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
              <div><div className="big">Tests this week</div><div className="sub">Goal: 5 tests a week</div></div>
            </div>
            <div className="card stat-card">
              <Ring pct={avg} size={76} label={`${avg}%`} sub="average" color="var(--green)" />
              <div><div className="big">Average score</div><div className="sub">Across every test</div></div>
            </div>
          </div>

          {resume ? (
            <>
              <div className="section-head"><h2>Continue learning</h2><button className="link-btn" onClick={() => store.go("courses")}>All courses ›</button></div>
              <div className="card" style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <span className="chapter-num" style={{ width: 48, height: 48, borderRadius: 14, fontSize: 18, background: subjectTileColor(store.subjects.find((s) => s.id === resume.chapter.subjectId)?.color ?? "blue"), color: "#fff" }}>
                  {resume.chapter.number}
                </span>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong style={{ fontSize: 17, fontWeight: 600 }}>Ch. {resume.chapter.number} — {resume.chapter.title}</strong>
                  <p className="sub">{resume.cls?.name} · {resume.recs} recordings{resume.bestPct != null ? ` · best score ${resume.bestPct}%` : " · not started yet"}</p>
                  <div className="progress" style={{ marginTop: 10 }}>
                    <div style={{ width: `${resume.bestPct ?? 0}%` }} />
                  </div>
                </div>
                <button className="btn btn-sm" onClick={() => store.go("courses", { chapter: resume.chapter.id })}>Resume <ArrowRight size={14} /></button>
              </div>
            </>
          ) : null}

          <div className="section-head"><h2>Keep practising</h2><button className="link-btn" onClick={() => store.go("practice")}>All tests ›</button></div>
          {nextTest ? (
            <div className="card">
              <Chip tone="blue">Up next · Ch. {nextTest.chapter.number} · {takenTestIds.has(nextTest.test.id) ? "Taken" : "Not started"}</Chip>
              <h3 style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.01em", margin: "10px 0 6px" }}>{nextTest.chapter.title} — Test {nextTest.test.number}</h3>
              <p className="sub">{nextTest.realQ} questions · {nextTest.test.minutes} minutes · {nextTest.realQ * 4} points</p>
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
                  <div style={{ fontWeight: 600, fontSize: 17, marginTop: 12 }}>{s.name}</div>
                  <div className="sub">{cls.length === 0 ? "No classes yet" : `${cls.length} ${cls.length === 1 ? "class" : "classes"} · ${chCount} chapters`}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <div className="card stat-card-v">
              <div className="top-row"><Star size={26} color="#0071e3" /></div>
              <div className="big">{board.points}</div>
              <div className="lbl">Points</div>
            </div>
            <div className="card stat-card-v">
              <div className="top-row"><Flame size={26} color="#ff9500" /><Ring pct={Math.min(100, (me.streak / 7) * 100)} size={56} label={`${me.streak}d`} color="#ff9500" /></div>
              <div className="big">{me.streak}<small> days</small></div>
              <div className="lbl">Daily streak</div>
            </div>
          </div>
          <div className="card" style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center", cursor: "pointer" }} onClick={() => store.go("leaderboard")}>
            <span className="stat-ic" style={{ background: "rgba(255,149,0,0.16)", color: "#ff9500" }}><Trophy size={22} /></span>
            <div style={{ flex: 1 }}>
              <strong>{myPlace > 0 ? `#${myPlace} on the leaderboard` : "Leaderboard"}</strong>
              <p className="sub">{usersSorted.length} students ranked by points</p>
            </div>
            <ChevronRight size={18} style={{ color: "var(--muted)" }} />
          </div>
          <div className="card" style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center", cursor: "pointer" }} onClick={() => store.go("duels")}>
            <span className="stat-ic" style={{ background: "rgba(255,59,48,0.14)", color: "#ff3b30" }}><Swords size={22} /></span>
            <div><strong>Challenge a classmate to a duel</strong><p className="sub">Same test, higher score wins. +50 points.</p></div>
            <ChevronRight size={18} style={{ marginLeft: "auto", color: "var(--muted)" }} />
          </div>

          <div className="section-head"><h2>Leaderboard</h2><button className="link-btn" onClick={() => store.go("leaderboard")}>Full board ›</button></div>
          <div className="card">
            {usersSorted.length === 0 ? (
              <EmptyState icon={<Trophy size={26} />} title="No leaderboard yet" sub="Once students are approved and take tests, the board fills up here." />
            ) : (
              <>
                {usersSorted.slice(0, 3).map((u, i) => (
                  <div key={u.id} className={`lb-row ${u.id === me.id ? "you" : ""}`} style={{ paddingLeft: 6, paddingRight: 6 }}>
                    <span className="lb-rank">#{i + 1}</span>
                    <Avatar name={u.displayName} photoUrl={u.photoUrl} size={32} />
                    <span style={{ flex: 1, fontWeight: u.id === me.id ? 700 : 550, fontSize: 14 }}>{u.id === me.id ? "You" : u.displayName}</span>
                    <strong style={{ fontSize: 14 }}>{scoreboardFor(u.id, store.results, store.duels, store.tug, store.guildWar.awards[u.id] ?? 0).points} pts</strong>
                  </div>
                ))}
                {myPlace > 3 ? (
                  <div className="lb-row you" style={{ paddingLeft: 6, paddingRight: 6 }}>
                    <span className="lb-rank">#{myPlace}</span>
                    <Avatar name={me.displayName} photoUrl={me.photoUrl} size={32} />
                    <span style={{ flex: 1, fontWeight: 700, fontSize: 14 }}>You</span>
                    <strong style={{ fontSize: 14 }}>{board.points} pts</strong>
                  </div>
                ) : null}
              </>
            )}
          </div>

          <div className="section-head"><h2>Notices</h2><button className="link-btn" onClick={() => store.go("notices")}>All ›</button></div>
          <div className="card">
            {store.notices.length === 0 ? (
              <EmptyState icon={<Megaphone size={26} />} title="No notices" sub="New announcements from the academy will show up here." />
            ) : [...store.notices].sort((a, b) => b.createdAt - a.createdAt).slice(0, 3).map((n) => (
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

function classCounts(store: Store, classId: string) {
  return {
    chapters: store.chapters.filter((c) => c.classId === classId).length,
    recordings: store.recordings.filter((r) => r.classId === classId).length,
    tests: store.tests.filter((t) => t.classId === classId && t.questionCount > 0).length,
  };
}

export function CoursesPage() {
  const store = useStore();
  const chapterParam = store.params.chapter;
  const playParam = store.params.play;
  const classParam = store.params.class;
  const subjectParam = store.params.subject;
  const [search, setSearch] = useState("");

  // Deep link: open a chapter directly.
  if (chapterParam) {
    const ch = chapterOf(store, chapterParam);
    if (ch) return <ChapterDetail chapterId={ch.id} playRecId={playParam ?? undefined} />;
  }
  if (playParam) {
    const rec = store.recordings.find((r) => r.id === playParam);
    if (rec) return <ChapterDetail chapterId={rec.chapterId} playRecId={rec.id} />;
  }
  if (classParam) {
    const cls = classOf(store, classParam);
    if (cls) return <ClassDetail clsId={cls.id} onOpenChapter={(cid) => store.go("courses", { chapter: cid })} />;
  }
  if (subjectParam) {
    const subject = store.subjects.find((s) => s.id === subjectParam);
    if (subject) return <SubjectDetail subjectId={subject.id} />;
  }

  const needle = search.trim().toLowerCase();
  const totalTests = store.tests.filter((t) => t.questionCount > 0).length;
  const visibleSubjects = store.subjects
    .map((s) => ({
      subject: s,
      classes: store.classes.filter((c) => c.subjectId === s.id)
        .filter((c) => !needle || c.name.toLowerCase().includes(needle) || c.teacher.toLowerCase().includes(needle) || s.name.toLowerCase().includes(needle)),
    }))
    .filter(({ subject, classes }) => !needle || classes.length > 0 || subject.name.toLowerCase().includes(needle));

  return (
    <div className="page">
      <div className="page-head">
        <h1>Courses</h1>
        <p>Pick a subject to find its classes, chapters, recordings and practice material.</p>
        <div className="stat-pills">
          <span className="stat-pill"><Layers size={15} /> <strong>{store.chapters.length}</strong> chapters</span>
          <span className="stat-pill"><Video size={15} /> <strong>{store.recordings.length}</strong> recordings</span>
          <span className="stat-pill"><ClipboardList size={15} /> <strong>{totalTests}</strong> tests</span>
        </div>
      </div>
      <div className="search-pill" style={{ width: "min(520px, 100%)", gridColumn: "auto", justifySelf: "start", marginBottom: 20, cursor: "text" }}>
        <Search size={16} />
        <input
          placeholder="Search subjects, teachers, classes…"
          value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, background: "none", border: 0, outline: 0, color: "var(--text)", fontSize: 14.5 }}
        />
      </div>
      {visibleSubjects.length === 0 ? (
        <div className="card"><EmptyState icon={<Search size={26} />} title="No matches" sub="Try a subject, teacher or class name." /></div>
      ) : (
        <div className="subject-cards">
          {visibleSubjects.map(({ subject: s, classes: cls }) => {
            const chCount = store.chapters.filter((c) => c.subjectId === s.id).length;
            const recCount = store.recordings.filter((r) => store.chapters.find((c) => c.id === r.chapterId)?.subjectId === s.id).length;
            const allClasses = store.classes.filter((c) => c.subjectId === s.id);
            return (
              <div key={s.id} className="subject-card">
                <div className="subject-card-head">
                  <SubjectIcon icon={s.icon} color={s.color} size={20} />
                  <div style={{ flex: 1 }}>
                    <div className="sc-name">{s.name}</div>
                    <div className="sc-meta">{allClasses.length} {allClasses.length === 1 ? "class" : "classes"} · {chCount} chapters · {recCount} recordings</div>
                  </div>
                  <button className="link-btn" onClick={() => store.go("courses", { subject: s.id })}>View</button>
                </div>
                {allClasses.length === 0 ? (
                  <p className="sub" style={{ padding: "6px 10px" }}>No classes yet — they will appear here once the admin adds them.</p>
                ) : cls.map((c) => {
                  const counts = classCounts(store, c.id);
                  return (
                    <button key={c.id} className="subject-class-row" onClick={() => store.go("courses", { class: c.id })}>
                      <span className="class-avatar" style={{ width: 34, height: 34, background: subjectTileColor(s.color), fontSize: 12 }}>
                        {classInitials(c.name)}
                      </span>
                      <span className="sc-label">
                        <span className="sc-name-line">{c.name}</span>
                        <span className="sc-counts">{counts.chapters} chapters · {counts.recordings} recordings · {counts.tests} tests</span>
                      </span>
                      <span className="chip chip-blue">Open</span>
                      <ChevronRight size={16} className="chev" />
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SubjectDetail(props: { subjectId: string }) {
  const store = useStore();
  const subject = store.subjects.find((s) => s.id === props.subjectId);
  if (!subject) return null;
  const cls = store.classes.filter((c) => c.subjectId === subject.id);
  const chCount = store.chapters.filter((c) => c.subjectId === subject.id).length;
  const recCount = store.recordings.filter((r) => store.chapters.find((c) => c.id === r.chapterId)?.subjectId === subject.id).length;
  const testCount = store.tests.filter((t) => t.subjectId === subject.id && t.questionCount > 0).length;
  return (
    <div className="page">
      <div className="crumb">
        <button onClick={() => store.go("courses")}>Courses</button>
        <span className="sep">›</span>
        <span className="here">{subject.name}</span>
      </div>
      <div className="page-head" style={{ marginTop: 0 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <SubjectIcon icon={subject.icon} color={subject.color} size={30} />
          <h1>{subject.name}</h1>
        </div>
        <div className="stat-pills">
          <span className="stat-pill"><BookOpen size={15} /> <strong>{cls.length}</strong> {cls.length === 1 ? "class" : "classes"}</span>
          <span className="stat-pill"><Layers size={15} /> <strong>{chCount}</strong> chapters</span>
          <span className="stat-pill"><Video size={15} /> <strong>{recCount}</strong> recordings</span>
          <span className="stat-pill"><ClipboardList size={15} /> <strong>{testCount}</strong> tests</span>
        </div>
      </div>
      {cls.length === 0 ? (
        <div className="card"><EmptyState icon={<BookOpen size={26} />} title="No classes yet" sub="Classes for this subject will appear here once the admin adds them." /></div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))" }}>
          {cls.map((c) => {
            const counts = classCounts(store, c.id);
            const chs = chaptersOfClass(store, c.id);
            const done = chs.filter((ch) => chapterCompleted(store, ch.id)).length;
            const pct = chs.length ? Math.round((done / chs.length) * 100) : 0;
            return (
              <div key={c.id} className="card">
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <span className="class-avatar" style={{ width: 52, height: 52, background: subjectTileColor(subject.color), fontSize: 18 }}>
                    {classInitials(c.name)}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ fontSize: 16 }}>{c.name}</strong>
                    <p className="sub">{c.teacher} · {subject.name}</p>
                  </div>
                  {c.addedLabel ? <Chip tone="yellow">{c.addedLabel}</Chip> : null}
                </div>
                <p className="sub" style={{ marginTop: 14 }}>{counts.chapters} chapters · {counts.recordings} recordings · {counts.tests} tests</p>
                <div className="progress" style={{ marginTop: 10 }}>
                  <div style={{ width: `${pct}%`, background: subjectTileColor(subject.color) }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
                  <span className="sub">{done} of {chs.length} chapters done</span>
                  <button className="btn btn-sm" onClick={() => store.go("courses", { class: c.id })}>Open class</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ClassDetail(props: { clsId: string; onOpenChapter: (id: string) => void }) {
  const store = useStore();
  const cls = classOf(store, props.clsId);
  const chs = chaptersOfClass(store, props.clsId);
  // Progress bar grows from 0 on mount (the bar fills in).
  const [barOn, setBarOn] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setBarOn(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  if (!cls) return null;
  const subject = store.subjects.find((s) => s.id === cls.subjectId);
  const counts = classCounts(store, cls.id);
  const hex = subjectTileColor(subject?.color ?? "blue");
  // Honest progress: chapters the student actually completed (see
  // chapterCompleted) over the class's real chapter total.
  const doneCount = chs.filter((ch) => chapterCompleted(store, ch.id)).length;
  const pct = chs.length ? Math.round((doneCount / chs.length) * 100) : 0;
  const nextUp = chs.find((ch) => !chapterCompleted(store, ch.id));
  return (
    <div className="page">
      <div className="crumb">
        <button onClick={() => store.go("courses")}>Courses</button>
        <span className="sep">›</span>
        <button onClick={() => store.go("courses", { subject: cls.subjectId })}>{subject?.name ?? ""}</button>
        <span className="sep">›</span>
        <span className="here">{cls.name}</span>
      </div>
      <div className="class-hero">
        <span className="class-avatar" style={{ width: 64, height: 64, background: hex, fontSize: 22 }}>
          {classInitials(cls.name)}
        </span>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="ch-eyebrow">
            <Chip tone="blue">{subject?.name ?? ""}</Chip>
            {cls.addedLabel ? <Chip tone="yellow">{cls.addedLabel}</Chip> : null}
          </div>
          <h1>{cls.name}</h1>
          <div className="ch-sub">{cls.teacher} · {subject?.name}</div>
          <div className="stat-pills" style={{ marginTop: 14 }}>
            <span className="stat-pill"><Layers size={14} /> <strong>{counts.chapters}</strong> chapters</span>
            <span className="stat-pill"><Video size={14} /> <strong>{counts.recordings}</strong> recordings</span>
            <span className="stat-pill"><ClipboardList size={14} /> <strong>{counts.tests}</strong> tests</span>
          </div>
        </div>
        <div className="ch-progress">
          <div className="row"><span>{doneCount} of {chs.length} chapters done</span><strong>{pct}%</strong></div>
          <div className="progress"><div className="progress-fill" style={{ width: barOn ? `${pct}%` : "0%", background: hex }} /></div>
        </div>
      </div>
      <div className="section-head"><h2>Chapters</h2><p>{doneCount} of {chs.length} completed</p></div>
      <div className="card chapter-list">
        {chs.map((ch) => {
          const r = recordingsOfChapter(store, ch.id);
          const f = filesOfChapter(store, ch.id);
          const done = chapterCompleted(store, ch.id);
          const dur = totalDuration(r);
          return (
            <button className="chapter-list-row" key={ch.id} onClick={() => props.onOpenChapter(ch.id)}>
              <span className="chapter-num">{ch.number}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span className="cc-title" style={{ display: "block" }}>{ch.title}</span>
                <span className="cc-meta" style={{ display: "block" }}>
                  {r.length} recording{r.length === 1 ? "" : "s"}{dur ? ` · ${dur}` : ""} · {f.length} practice file{f.length === 1 ? "" : "s"}
                </span>
                {done || (nextUp && nextUp.id === ch.id) ? (
                  <span style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                    {done ? <span className="chip chip-green"><CheckCircle2 size={11} /> Completed</span> : null}
                    {nextUp && nextUp.id === ch.id ? <span className="chip chip-blue">Next up</span> : null}
                  </span>
                ) : null}
              </span>
              <ChevronRight size={18} color="var(--muted)" style={{ flex: "0 0 auto" }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ChapterDetail(props: { chapterId: string; playRecId?: string }) {
  const store = useStore();
  const ch = chapterOf(store, props.chapterId);
  const [tab, setTab] = useState<"rec" | "practice">("rec");
  const [playing, setPlaying] = useState<RecordingRow | null>(() => {
    if (!props.playRecId) return null;
    return store.recordings.find((r) => r.id === props.playRecId) ?? null;
  });
  const [uploadFor, setUploadFor] = useState<RecordingRow | null>(null);
  const [uploadUrl, setUploadUrl] = useState("");
  const [uploadDur, setUploadDur] = useState("");
  const [saving, setSaving] = useState(false);
  const playerRef = useRef<HTMLDivElement | null>(null);
  // Sliding tab indicator: measures the active pill and glides to it.
  // Measured synchronously in useLayoutEffect (before paint, so the
  // position is correct in the same commit as the tab switch), the
  // transition lives inline and is UNCONDITIONAL, and the indicator
  // starts invisible (opacity 0) until the first measurement lands.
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
  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPlaying(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing]);
  if (!ch) return null;
  const cls = classOf(store, ch.classId);
  const recs = recordingsOfChapter(store, ch.id);
  const files = filesOfChapter(store, ch.id);
  const siblings = chaptersOfClass(store, ch.classId);
  const prev = siblings.find((s) => s.number === ch.number - 1);
  const next = siblings.find((s) => s.number === ch.number + 1);
  const done = chapterCompleted(store, ch.id);
  const subject = store.subjects.find((s) => s.id === ch.subjectId);
  const hex = subjectTileColor(subject?.color ?? "blue");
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

  function toggleFullscreen() {
    const el = playerRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  }

  return (
    <div className="page">
      <div className="crumb">
        <button onClick={() => store.go("courses")}>Courses</button>
        <span className="sep">›</span>
        <button onClick={() => store.go("courses", { subject: ch.subjectId })}>{subject?.name ?? ""}</button>
        <span className="sep">›</span>
        <button onClick={() => store.go("courses", { class: cls?.id ?? "" })}>{cls?.name ?? ""}</button>
      </div>
      <div className="chapter-hero">
        <div className="ch-eyebrow">
          Chapter {ch.number}
          {done ? <span className="chip chip-green"><CheckCircle2 size={11} /> Completed</span> : <span className="chip chip-grey">Not completed yet</span>}
        </div>
        <h1>{ch.title}</h1>
        <div className="ch-sub">{cls?.name} · {subject?.name}</div>
        <div className="stat-pills" style={{ marginTop: 14 }}>
          <span className="stat-pill"><Video size={14} /> <strong>{recs.length}</strong> recordings</span>
          <span className="stat-pill"><FileText size={14} /> <strong>{files.length}</strong> practice files</span>
          {totalDuration(recs) ? <span className="stat-pill"><Play size={14} /> <strong>{totalDuration(recs)}</strong> total</span> : null}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginTop: 18, marginBottom: 16 }}>
        <div className="seg-tabs">
          <span className="seg-indicator" style={{
            transform: `translateX(${indicator.left - 4}px)`, width: indicator.width,
            opacity: indicator.ready ? 1 : 0,
            transition: "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease",
            willChange: "transform, width",
          }} />
          <button ref={(el) => { tabRefs.current[0] = el; }} className={`seg-tab ${tab === "rec" ? "active" : ""}`} onClick={() => setTab("rec")}><Video size={15} /> Recordings <span className="cnt">{recs.length}</span></button>
          <button ref={(el) => { tabRefs.current[1] = el; }} className={`seg-tab ${tab === "practice" ? "active" : ""}`} onClick={() => setTab("practice")}><FileText size={15} /> Practice <span className="cnt">{files.length}</span></button>
        </div>
        {store.isAdmin ? (
          <button className="btn btn-ghost btn-sm" onClick={() => {
            const n = recs.length + 1;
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
            <div className="card rec-list">
              {recs.map((r) => (
                <div key={r.id} className="rec-row">
                  <span className="rec-num-tile" style={{ background: hex, color: "#fff" }}>{r.number}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="rec-title">{r.title}</div>
                    <div className="rec-meta">
                      Part {r.number}{r.duration && r.duration !== "—" ? ` · ${r.duration}` : ""}{addedText(r.addedLabel) ? ` · ${addedText(r.addedLabel)}` : ""} · {cls?.name}
                    </div>
                    {r.url ? (
                      <a className="lec-yt" href={r.url} target="_blank" rel="noreferrer" style={{ marginTop: 4 }}>
                        <YouTubeBadge /> Watch on YouTube <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span className="lec-yt muted" style={{ marginTop: 4, display: "inline-block" }}>Not uploaded yet</span>
                    )}
                  </div>
                  <span style={{ display: "flex", gap: 6, flex: "0 0 auto" }}>
                    {store.isAdmin ? (
                      <button className="lec-watch ghost" onClick={() => { setUploadFor(r); setUploadUrl(r.url ?? ""); setUploadDur(r.duration); }}>
                        <Upload size={12} /> {r.url ? "Edit link" : "Upload"}
                      </button>
                    ) : null}
                    <button className="lec-watch" onClick={() => setPlaying(r)}><Play size={12} /> Watch</button>
                  </span>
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
                <span className="file-ic" style={{ background: f.kind === "video" ? "#ff375f" : "#0071e3" }}>
                  {f.kind === "video" ? <Video size={18} /> : <FileText size={18} />}
                </span>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 14 }}>{f.title}</strong>
                  <p className="sub">{f.kind === "video" ? "Video solution" : "PDF worksheet"}</p>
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
        <div className="player-overlay" onClick={() => setPlaying(null)}>
          <div className="player-modal" ref={playerRef} role="dialog" aria-label={playing.title} onClick={(e) => e.stopPropagation()}>
            <div className="player-head">
              <div className="ph-title">
                <strong>{playing.title}</strong>
                <span>{subject?.name} · Ch. {ch.number} {ch.title}{playing.duration && playing.duration !== "—" ? ` · ${playing.duration}` : ""}</span>
              </div>
              <button className="player-icon-btn" onClick={toggleFullscreen} aria-label="Full screen"><Maximize size={17} /></button>
              <button className="player-icon-btn" onClick={() => setPlaying(null)} aria-label="Close player"><X size={17} /></button>
            </div>
            {ytEmbed ? (
              <div className="player-frame">
                <iframe src={ytEmbed} title={playing.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
            ) : driveEmbed ? (
              <div className="player-frame">
                <iframe src={driveEmbed} title={playing.title} allow="autoplay" allowFullScreen />
              </div>
            ) : playing.url ? (
              <div className="player-fallback">
                <strong>This lecture link isn&apos;t a YouTube or Drive link.</strong>
                <p style={{ color: "rgba(255,255,255,0.65)", marginTop: 6, fontSize: 14 }}>Open it directly:</p>
                <a className="btn" style={{ marginTop: 14, textDecoration: "none" }} href={playing.url} target="_blank" rel="noreferrer">Open lecture link</a>
              </div>
            ) : (
              <div className="player-fallback">
                <strong>Lecture not uploaded yet</strong>
                <p style={{ color: "rgba(255,255,255,0.65)", marginTop: 6, fontSize: 14 }}>The admin adds the link for this recording.</p>
              </div>
            )}
          </div>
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
