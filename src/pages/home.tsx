// Home + Courses + chapter detail + lecture player.

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Flame, Trophy, Swords, Play, Megaphone, ChevronRight, BookOpen,
  FileText, Video, ArrowLeft, ArrowRight, Upload, Clock, Search,
  MessageSquare, Sigma, Atom, CircleHelp,
} from "lucide-react";
import {
  greeting, firstName, scoreboardFor, timeAgo, drivePreview,
  adminAdd, adminUpdate,
  type RecordingRow,
} from "../firebase";
import { useStore, chaptersOfClass, recordingsOfChapter, filesOfChapter, testsOfChapter, classOf, chapterOf } from "../store";
import { Avatar, Chip, EmptyState, Modal, Ring, SubjectIcon } from "../ui";

// Real outline subject icon (Lucide) for the blue class cards.
function subjectIconEl(subjectId: string, size = 24) {
  if (subjectId === "physics") return <Atom size={size} />;
  if (subjectId === "english") return <BookOpen size={size} />;
  return <Sigma size={size} />;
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
    const t = testsOfChapter(store, aftabCh4.id)[0];
    return t ? { test: t, chapter: aftabCh4 } : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.chapters, store.tests]);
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
              <p className="sub">{nextTest.test.questionCount} questions · {nextTest.test.minutes} minutes</p>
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
  const subjectParam = store.params.subject;
  const [subjectFilter, setSubjectFilter] = useState(subjectParam ?? "all");
  const [classId, setClassId] = useState<string | null>(null);

  // Deep link: open a chapter directly.
  if (chapterParam) {
    const ch = chapterOf(store, chapterParam);
    if (ch) return <ChapterDetail chapterId={ch.id} onBack={() => store.go("courses")} playRecId={playParam ?? undefined} />;
  }
  if (playParam) {
    const rec = store.recordings.find((r) => r.id === playParam);
    if (rec) return <ChapterDetail chapterId={rec.chapterId} onBack={() => store.go("courses")} playRecId={rec.id} />;
  }
  if (classId) {
    const cls = classOf(store, classId);
    if (cls) return <ClassDetail clsId={cls.id} onBack={() => setClassId(null)} onOpenChapter={(cid) => store.go("courses", { chapter: cid })} />;
  }

  const subjects = store.subjects;
  return (
    <div className="page">
      <div className="page-head">
        <h1>Courses</h1>
        <p className="sub">Pick a subject to find its classes, chapters, recordings and practice material.</p>
      </div>
      <div className="tabs" style={{ marginBottom: 18 }}>
        <button className={`tab ${subjectFilter === "all" ? "active" : ""}`} onClick={() => setSubjectFilter("all")}>All subjects</button>
        {subjects.map((s) => (
          <button key={s.id} className={`tab ${subjectFilter === s.id ? "active" : ""}`} onClick={() => setSubjectFilter(s.id)}>{s.name}</button>
        ))}
      </div>
      {subjects.filter((s) => subjectFilter === "all" || subjectFilter === s.id).map((s) => {
        const cls = store.classes.filter((c) => c.subjectId === s.id);
        const chCount = store.chapters.filter((c) => c.subjectId === s.id).length;
        const recCount = store.recordings.filter((r) => store.chapters.find((c) => c.id === r.chapterId)?.subjectId === s.id).length;
        return (
          <div key={s.id} style={{ marginBottom: 26 }}>
            <div className="section-head">
              <h2 style={{ display: "flex", gap: 10, alignItems: "center" }}><SubjectIcon icon={s.icon} color={s.color} size={20} /> {s.name}</h2>
              <p>{cls.length} {cls.length === 1 ? "class" : "classes"} · {chCount} chapters · {recCount} recordings</p>
            </div>
            {cls.length === 0 ? (
              <div className="card"><EmptyState icon={<BookOpen size={26} />} title={`No ${s.name} classes yet`} sub="The academy hasn't added a class for this subject yet." /></div>
            ) : cls.map((c) => {
              const chs = chaptersOfClass(store, c.id);
              const recs = store.recordings.filter((r) => r.classId === c.id).length;
              return (
                <div key={c.id} className="card class-row" onClick={() => setClassId(c.id)}>
                  <SubjectIcon icon={s.icon} color={s.color} size={20} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong>{c.name}</strong>
                    <p className="sub">{s.name} · {chs.length} chapters · {recs} recordings · {c.addedLabel}</p>
                  </div>
                  <ChevronRight size={18} color="var(--muted)" />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function ClassDetail(props: { clsId: string; onBack: () => void; onOpenChapter: (id: string) => void }) {
  const store = useStore();
  const cls = classOf(store, props.clsId);
  const chs = chaptersOfClass(store, props.clsId);
  if (!cls) return null;
  const subject = store.subjects.find((s) => s.id === cls.subjectId);
  const recs = store.recordings.filter((r) => r.classId === cls.id).length;
  return (
    <div className="page">
      <button className="link-btn" onClick={props.onBack} style={{ display: "flex", gap: 6, alignItems: "center", margin: "14px 0" }}><ArrowLeft size={15} /> All courses</button>
      <div className="page-head">
        <h1>{cls.name}</h1>
        <p className="sub">{subject?.name} · {chs.length} chapters · {recs} recordings · {cls.addedLabel}</p>
      </div>
      <div className="card" style={{ padding: "6px 0" }}>
        {chs.map((ch) => {
          const r = recordingsOfChapter(store, ch.id);
          const f = filesOfChapter(store, ch.id);
          const done = store.results.some((x) => x.userId === store.profile.id && x.chapterId === ch.id && !x.practice);
          return (
            <div className="chapter-row" key={ch.id} onClick={() => props.onOpenChapter(ch.id)}>
              <span className="chapter-num">{ch.number}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ fontSize: 14 }}>{ch.title}</strong>
                <p className="sub">{r.length} recording{r.length === 1 ? "" : "s"} · {f.length} practice file{f.length === 1 ? "" : "s"}</p>
              </div>
              {done ? <Chip tone="green">Completed</Chip> : null}
              <ChevronRight size={16} color="var(--muted)" />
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
  const [search, setSearch] = useState("");
  if (!ch) return null;
  const cls = classOf(store, ch.classId);
  const recs = recordingsOfChapter(store, ch.id).filter((r) => r.title.toLowerCase().includes(search.toLowerCase()));
  const files = filesOfChapter(store, ch.id);
  const siblings = chaptersOfClass(store, ch.classId);
  const prev = siblings.find((s) => s.number === ch.number - 1);
  const next = siblings.find((s) => s.number === ch.number + 1);
  const done = store.results.some((x) => x.userId === store.profile.id && x.chapterId === ch.id && !x.practice);
  const subject = store.subjects.find((s) => s.id === ch.subjectId);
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
      <button className="link-btn" onClick={props.onBack} style={{ display: "flex", gap: 6, alignItems: "center", margin: "14px 0" }}><ArrowLeft size={15} /> Back to {cls?.name ?? "courses"}</button>
      <div className="page-head">
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <h1>Chapter {ch.number} · {ch.title}</h1>
          {done ? <Chip tone="green">Completed</Chip> : null}
        </div>
        <p className="sub">{cls?.name} · {subject?.name}</p>
      </div>
      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={`tab ${tab === "rec" ? "active" : ""}`} onClick={() => setTab("rec")}>Recordings {recordingsOfChapter(store, ch.id).length}</button>
        <button className={`tab ${tab === "practice" ? "active" : ""}`} onClick={() => setTab("practice")}>Practice {files.length}</button>
      </div>
      {tab === "rec" ? (
        <div>
          <div className="search-pill" style={{ maxWidth: 360, marginBottom: 12 }}>
            <Search size={16} /><input placeholder="Search recordings..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {store.isAdmin ? (
            <button className="btn btn-ghost btn-sm" style={{ marginBottom: 12 }} onClick={() => {
              const n = recordingsOfChapter(store, ch.id).length + 1;
              setUploadFor({ id: `new-${Date.now()}`, classId: ch.classId, chapterId: ch.id, number: n, title: `Lecture ${n}`, duration: "", url: null, teacher: cls?.teacher ?? "", addedLabel: "new" });
              setUploadUrl(""); setUploadDur("");
            }}>
              <Upload size={14} /> Upload lecture
            </button>
          ) : null}
          {recs.length === 0 ? (
            <div className="card"><EmptyState icon={<Video size={26} />} title="No recordings yet" sub="The admin hasn't uploaded a lecture for this chapter yet." /></div>
          ) : recs.map((r) => (
            <div key={r.id} className="card rec-card" style={{ marginBottom: 10 }}>
              <span className="rec-num">{String(r.number).padStart(2, "0")}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{r.title}</strong>
                <p className="sub">{cls?.name} · added {r.addedLabel}</p>
                <p className="sub" style={{ marginTop: 2 }}>{r.url ? "Lecture uploaded" : "Not uploaded yet"}</p>
              </div>
              <span className="chip chip-grey"><Clock size={12} /> {r.duration}</span>
              {store.isAdmin ? (
                <button className="btn btn-ghost btn-sm" onClick={() => { setUploadFor(r); setUploadUrl(r.url ?? ""); setUploadDur(r.duration); }}>
                  <Upload size={14} /> {r.url ? "Edit link" : "Upload lecture"}
                </button>
              ) : null}
              <button className="btn btn-sm" onClick={() => openLecture(r)}><Play size={14} /> Watch</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card" style={{ padding: "6px 0" }}>
          {files.length === 0 ? (
            <EmptyState icon={<FileText size={26} />} title="No practice files yet" sub="Practice sheets and solution videos will appear here once the admin adds them." />
          ) : files.map((f) => (
            <div className="practice-row" key={f.id}>
              {f.kind === "video" ? <Video size={18} color="var(--accent-2)" /> : <FileText size={18} color="#f87171" />}
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 14 }}>{f.title}</strong>
                <p className="sub">{f.kind === "video" ? "Video" : "PDF"} · {f.url ? "Available" : "Not uploaded yet"}</p>
              </div>
              {f.url ? (
                <a className="btn btn-ghost btn-sm" href={f.url} target="_blank" rel="noreferrer">{f.kind === "video" ? "Watch" : "Open"}</a>
              ) : (
                <span className="chip chip-grey">Not uploaded yet</span>
              )}
            </div>
          ))}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22, flexWrap: "wrap", gap: 10 }}>
        {prev ? <button className="btn btn-ghost btn-sm" onClick={() => store.go("courses", { chapter: prev.id })}><ArrowLeft size={14} /> Previous chapter: {prev.number}. {prev.title}</button> : <span />}
        {next ? <button className="btn btn-ghost btn-sm" onClick={() => store.go("courses", { chapter: next.id })}>Next chapter: {next.number}. {next.title} <ArrowRight size={14} /></button> : <span />}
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
