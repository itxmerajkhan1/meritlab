// MeritLab — app shell: auth gate (email/password only), splash,
// sidebar + top bar, search, Ask-a-question modal, theme, presence
// heartbeat, and the Store provider for all pages.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Home, BookOpen, ClipboardList, Trophy, Swords, Zap, Castle, Users,
  Ghost, MessageCircle, Megaphone, User, Flame, Bell, Search, ChevronDown,
  LogOut, ShieldCheck, Clock, Sun, Moon,
} from "lucide-react";
import {
  useAuth, useProfile, useUsers, useSubjects, useClasses, useChapters,
  useRecordings, usePracticeFiles, useTests, useQuestions, useResults,
  useQueries, useNotices, useGuilds, useDuels, useTugMatches, useWallSettings,
  fbSignIn, fbSignUp, fbResetPassword, fbSignOut, touchPresence, isAdminUser,
  updateProfileDoc, postQuery, type PageId,
} from "./firebase";
import { routeFor, parseRoute } from "./routes";
import { StoreContext, useStore, type Store, type NavParams } from "./store";
import { Avatar, Modal, SubjectIcon } from "./ui";
import { HomePage, CoursesPage } from "./pages/home";
import { PracticePage, DuelsPage, TugPage } from "./pages/practice";
import { GuildsPage, WallPage, OnlinePage, QueryPage, NoticesPage, LeaderboardPage } from "./pages/social";
import { ProfilePage, AdminPage } from "./pages/admin";

const NAV: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: "home", label: "Home", icon: <Home size={19} /> },
  { id: "courses", label: "Courses", icon: <BookOpen size={19} /> },
  { id: "practice", label: "Practice tests", icon: <ClipboardList size={19} /> },
  { id: "leaderboard", label: "Leaderboard", icon: <Trophy size={19} /> },
  { id: "duels", label: "Duels", icon: <Swords size={19} /> },
  { id: "tug", label: "Tug of War", icon: <Zap size={19} /> },
  { id: "guilds", label: "Guild Wars", icon: <Castle size={19} /> },
  { id: "online", label: "Who's online", icon: <Users size={19} /> },
  { id: "wall", label: "Wall of Shame", icon: <Ghost size={19} /> },
  { id: "query", label: "Query Board", icon: <MessageCircle size={19} /> },
  { id: "notices", label: "Notice Board", icon: <Megaphone size={19} /> },
  { id: "profile", label: "Profile", icon: <User size={19} /> },
];

/* PrepLab logo — bold P lettermark on the app's blue gradient, with a
   small check tucked under the bowl (prep / progress). Inline SVG so it
   stays crisp at any size; used in the sidebar, login, splash and favicon. */
function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg className="logo-svg" width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="PrepLab logo">
      <defs>
        <linearGradient id="plGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1d4ed8" />
          <stop offset="0.6" stopColor="#2f7bff" />
          <stop offset="1" stopColor="#60a5fa" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="url(#plGrad)" />
      <path fill="#fff" fillRule="evenodd" d="M15 9h12a10 10 0 0 1 0 20H21v10h-6zM21 15h7a4 4 0 0 1 0 8h-7z" />
      <path d="M29 31l4 4 8-9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function effectiveTheme(pref: "light" | "dark" | "auto"): "light" | "dark" {
  if (pref === "auto") return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  return pref;
}

export default function App() {
  const authState = useAuth();
  return authState.status === "loading" ? (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#0a1128", color: "#fff" }}>
      <div style={{ textAlign: "center" }}><div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}><LogoMark /></div>Loading PrepLab…</div>
    </div>
  ) : authState.status === "out" || !authState.user ? (
    <LoginPage />
  ) : (
    <AuthedApp uid={authState.user.uid} isAdmin={isAdminUser(authState.user)} email={authState.user.email ?? ""} />
  );
}

function AuthedApp(props: { uid: string; isAdmin: boolean; email: string }) {
  const gate = useProfile(props.uid);
  const profile = gate.profile;
  // URL routing: the initial view comes from the current URL, so a refresh
  // or a pasted deep link lands on the same page after the login gate
  // (the login page never changes the URL, so the deep link survives it).
  const [initialRoute] = useState(() => parseRoute(window.location.pathname));
  const [page, setPage] = useState<PageId>(initialRoute.page);
  const [params, setParams] = useState<NavParams>(initialRoute.params);
  const [toastMsg, setToastMsg] = useState("");
  const [askOpen, setAskOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [themePref, setThemePref] = useState<"light" | "dark" | "auto">("dark");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const users = useUsers();
  const subjects = useSubjects();
  const classes = useClasses();
  const chapters = useChapters();
  const recordings = useRecordings();
  const files = usePracticeFiles();
  const tests = useTests();
  const questions = useQuestions();
  const results = useResults();
  const queries = useQueries();
  const notices = useNotices();
  const guilds = useGuilds();
  const duels = useDuels();
  const tug = useTugMatches();
  const wall = useWallSettings();

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 3500);
  }, []);

  const go = useCallback((p: PageId, p2: NavParams = {}) => {
    setPage(p);
    setParams(p2);
    // Keep the URL in sync with the view (skip a duplicate entry when
    // navigating to the URL we are already on).
    const path = routeFor(p, p2);
    if (window.location.pathname !== path) {
      window.history.pushState(null, "", path);
    }
    window.scrollTo(0, 0);
  }, []);

  // Browser back / forward restores the exact view from the URL.
  useEffect(() => {
    const onPop = () => {
      const r = parseRoute(window.location.pathname);
      setPage(r.page);
      setParams(r.params);
      window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Cursor-following blue glow (real site): a soft radial glow tracks the
  // mouse over the main content. Positions live on :root as --mx / --my.
  useEffect(() => {
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--mx", `${(e.clientX / window.innerWidth) * 100}%`);
        document.documentElement.style.setProperty("--my", `${(e.clientY / window.innerHeight) * 100}%`);
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  // Presence: heartbeat every 60s while the app is open.
  useEffect(() => {
    if (!profile) return;
    void touchPresence(props.uid, profile);
    const t = setInterval(() => { void touchPresence(props.uid, profile); }, 60_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.uid, profile?.lastActiveDay]);

  // Splash on new tab / reload when the toggle is on.
  useEffect(() => {
    if (profile?.showSplash) setShowSplash(true);
  }, [profile?.showSplash]);

  // Theme from the profile.
  useEffect(() => {
    if (profile) setThemePref(profile.theme);
  }, [profile?.theme]);
  const theme = effectiveTheme(themePref);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const store: Store | null = useMemo(() => {
    if (!profile) return null;
    return {
      user: { uid: props.uid, email: props.email } as Store["user"],
      profile, isAdmin: props.isAdmin,
      users, subjects, classes, chapters, recordings, files, tests, questions,
      results, queries, notices, guilds, duels, tug, wall,
      page, params, go, toast,
      openAsk: () => setAskOpen(true),
      theme,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, props.uid, props.isAdmin, users, subjects, classes, chapters, recordings, files, tests, questions, results, queries, notices, guilds, duels, tug, wall, page, params, go, toast, theme]);

  if (!profile) {
    // Still waiting (under the 15s timeout): a calm loading animation,
    // not a dead text screen. After the timeout, or on a real failure,
    // say honestly what happened and offer a way out. (The old screen
    // claimed "your account record wasn't created" even when the record
    // existed and the read was just slow.)
    if (gate.status === "loading" && !gate.timedOut) {
      return (
        <div className="profile-loading">
          <div className="profile-loading-inner">
            <span className="logo-pulse"><LogoMark size={52} /></span>
            <div className="skeleton-bar" style={{ width: 180 }} />
            <div className="skeleton-bar" style={{ width: 120 }} />
            <p style={{ color: "#93a1c7", fontSize: 13, marginTop: 16 }}>Setting up your profile…</p>
          </div>
        </div>
      );
    }
    const title = gate.status === "missing" ? "Account record not found"
      : gate.status === "error" ? "Couldn't load your profile" : "Still loading…";
    const msg = gate.status === "missing"
      ? "Your account record wasn't created. Sign out and sign up again."
      : gate.status === "error"
        ? gate.errorCode === "permission-denied"
          ? "PrepLab couldn't read your profile (permission denied). Try again — if it keeps happening, ask the admin to check your account."
          : "PrepLab couldn't load your profile — check your connection and try again."
        : "This is taking longer than usual. Your account is fine; the connection is just slow. You can wait, or try loading it again.";
    const canRetry = gate.status === "error" || gate.timedOut;
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#0a1128", color: "#fff" }}>
        <div style={{ textAlign: "center", maxWidth: 420, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}><LogoMark /></div>
          <h2>{title}</h2>
          <p style={{ color: "#93a1c7", marginTop: 8 }}>{msg}</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18 }}>
            {canRetry ? <button className="btn" onClick={gate.retry}>Try again</button> : null}
            <button className="btn btn-ghost" onClick={() => void fbSignOut()}>Sign out</button>
          </div>
        </div>
      </div>
    );
  }

  if (profile.status === "pending") {
    return (
      <div className="login-wrap">
        <div className="login-card" style={{ textAlign: "center" }}>
          <Clock size={34} color="#2f7bff" />
          <h1 style={{ marginTop: 12 }}>Waiting for approval</h1>
          <p className="sub">Hi {profile.displayName} — your account is created, but the academy hasn&apos;t approved it yet. One visit to the portal after approval and you&apos;re in.</p>
          <button className="btn" style={{ marginTop: 18 }} onClick={() => void fbSignOut()}>Sign out</button>
        </div>
      </div>
    );
  }
  if (profile.status === "rejected") {
    return (
      <div className="login-wrap">
        <div className="login-card" style={{ textAlign: "center" }}>
          <h1>Account not approved</h1>
          <p className="sub">This account was not approved by the academy. Please contact the academy if you think this is a mistake.</p>
          <button className="btn" style={{ marginTop: 18 }} onClick={() => void fbSignOut()}>Sign out</button>
        </div>
      </div>
    );
  }

  if (!store) return null;

  // Full-screen pages render without the sidebar shell.
  if (page === "guilds") {
    return (
      <StoreContext.Provider value={store}>
        <GuildsPage />
        {toastMsg ? <div className="toast">✓ {toastMsg}</div> : null}
      </StoreContext.Provider>
    );
  }
  if (page === "wall") {
    return (
      <StoreContext.Provider value={store}>
        <WallPage />
        {toastMsg ? <div className="toast">✓ {toastMsg}</div> : null}
      </StoreContext.Provider>
    );
  }

  return (
    <StoreContext.Provider value={store}>
      <div className="app">
        <div className="wave-bg" />
        <div className="cursor-glow" aria-hidden />
        <aside className="sidebar">
          <div className="logo-row"><LogoMark /><span>PrepLab</span></div>
          <nav className="nav">
            {NAV.map((n) => (
              <button key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => go(n.id)}>
                {n.icon}<span>{n.label}</span>
              </button>
            ))}
            {props.isAdmin ? (
              <button className={`nav-item ${page === "admin" ? "active" : ""}`} onClick={() => go("admin")}>
                <ShieldCheck size={19} /><span>Admin</span>
              </button>
            ) : null}
          </nav>
          <div className="nav-section">Subjects</div>
          {subjects.map((s) => (
            <button key={s.id} className="subject-row" onClick={() => go("courses", { subject: s.id })}>
              <SubjectIcon icon={s.icon} color={s.color} /><span>{s.name}</span>
            </button>
          ))}
          <button className="sidebar-user" onClick={() => go("profile")}>
            <Avatar name={profile.displayName} photoUrl={profile.photoUrl} size={36} />
            <span className="uinfo">{profile.displayName}<small>{profile.role === "admin" ? "Admin" : "Student"}</small></span>
            <ChevronDown size={16} className="chev" />
          </button>
        </aside>

        <main className="main">
          <TopBar onSignOut={() => void fbSignOut()} theme={theme} onToggleTheme={() => setThemePref(theme === "dark" ? "light" : "dark")} />
          {/* Page-enter animation (real site: new page fades up on every
              navigation). The key remounts the page per navigation so the
              animation replays; CreditFooter stays outside it. */}
          <div className="page-enter" key={`${page}:${JSON.stringify(params)}`}>
            {page === "home" ? <HomePage /> : null}
            {page === "courses" ? <CoursesPage /> : null}
            {page === "practice" ? <PracticePage /> : null}
            {page === "leaderboard" ? <LeaderboardPage /> : null}
            {page === "duels" ? <DuelsPage /> : null}
            {page === "tug" ? <TugPage /> : null}
            {page === "online" ? <OnlinePage /> : null}
            {page === "query" ? <QueryPage /> : null}
            {page === "notices" ? <NoticesPage /> : null}
            {page === "profile" ? <ProfilePage theme={theme} onTheme={(t) => {
              setThemePref(t);
              void updateProfileDoc(profile.id, { theme: t });
            }} /> : null}
            {page === "admin" ? <AdminPage /> : null}
          </div>
          <CreditFooter />
        </main>
      </div>

      {showSplash ? (
        <div className="splash" onClick={() => setShowSplash(false)}>
          <div>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}><LogoMark size={56} /></div>
            <div className="splash-script">welcome</div>
            <div className="splash-sub">to PrepLab</div>
          </div>
          <div className="splash-hint">Tap anywhere to skip</div>
        </div>
      ) : null}

      {askOpen ? <AskModal onClose={() => setAskOpen(false)} onPosted={() => { setAskOpen(false); toast("Question posted. You'll see replies right here."); go("query"); }} /> : null}
      {toastMsg ? <div className="toast">✓ {toastMsg}</div> : null}
    </StoreContext.Provider>
  );
}

function TopBar(props: { onSignOut: () => void; theme: "light" | "dark"; onToggleTheme: () => void }) {
  const store = useStore();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  // Real site: once you scroll a class/chapter page, the search pill
  // swaps to the current page title (video frames 009/023/053).
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const detailTitle = useMemo(() => {
    if (store.page !== "courses") return null;
    if (store.params.chapter) {
      const ch = store.chapters.find((c) => c.id === store.params.chapter);
      return ch ? ch.title : null;
    }
    if (store.params.play) {
      const rec = store.recordings.find((r) => r.id === store.params.play);
      const ch = rec ? store.chapters.find((c) => c.id === rec.chapterId) : undefined;
      return ch ? ch.title : null;
    }
    if (store.params.class) {
      const cls = store.classes.find((c) => c.id === store.params.class);
      return cls ? cls.name : null;
    }
    return null;
  }, [store.page, store.params, store.chapters, store.recordings, store.classes]);
  const results = useMemo(() => {
    if (q.trim().length < 2) return [];
    const needle = q.toLowerCase();
    return store.chapters
      .filter((c) => c.title.toLowerCase().includes(needle) || (store.classes.find((x) => x.id === c.classId)?.teacher ?? "").toLowerCase().includes(needle))
      .slice(0, 6);
  }, [q, store.chapters, store.classes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("top-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="topbar">
      <div className="search-pill" style={{ position: "relative" }}>
        {scrolled && detailTitle && !q ? (
          <span className="topbar-title"><Search size={16} /> {detailTitle}</span>
        ) : (
          <>
            <Search size={16} />
            <input id="top-search" placeholder="Search chapters, teachers... Ctrl K" value={q}
              onChange={(e) => setQ(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 150)} />
            <kbd>Ctrl K</kbd>
            {focused && results.length > 0 ? (
              <div className="search-results">
                {results.map((c) => {
                  const cls = store.classes.find((x) => x.id === c.classId);
                  return (
                    <button key={c.id} onClick={() => { setQ(""); store.go("courses", { chapter: c.id }); }}>
                      Ch. {c.number} — {c.title} · {cls?.teacher ?? ""}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </>
        )}
      </div>
      <div className="top-right">
        <span className="streak-pill"><Flame size={16} /> {store.profile.streak}</span>
        <button className="icon-btn" onClick={props.onToggleTheme} aria-label="Toggle theme">{props.theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}</button>
        <button className="icon-btn" onClick={() => store.go("notices")} aria-label="Notices"><Bell size={18} /></button>
        <button className="icon-btn" onClick={props.onSignOut} aria-label="Sign out"><LogOut size={18} /></button>
        <Avatar name={store.profile.displayName} photoUrl={store.profile.photoUrl} size={38} />
      </div>
    </div>
  );
}

function AskModal(props: { onClose: () => void; onPosted: () => void }) {
  const store = useStore();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [posting, setPosting] = useState(false);
  const chapters = subject ? store.chapters.filter((c) => {
    const subjId = store.subjects.find((s) => s.name === subject)?.id;
    return c.subjectId === subjId;
  }) : [];
  const chapter = chapters.find((c) => c.id === chapterId);

  async function post() {
    if (title.trim().length < 10) {
      setError("Write your question in a full sentence (at least 10 characters).");
      return;
    }
    setPosting(true);
    try {
      await postQuery({
        authorId: store.profile.id, authorName: store.profile.displayName,
        subject: subject || "Mathematics", chapterId: chapterId || "",
        chapterTitle: chapter ? `Ch. ${chapter.number} — ${chapter.title}` : "",
        title: title.trim(), details: details.trim(),
      });
      props.onPosted();
    } catch {
      setError("Could not post — check your connection.");
      setPosting(false);
    }
  }

  return (
    <Modal title="Ask a question" onClose={props.onClose}
      footer={<><button className="btn btn-ghost" onClick={props.onClose}>Cancel</button><button className="btn" disabled={posting} onClick={() => void post()}>{posting ? "Posting…" : "Post question"}</button></>}>
      <p className="sub" style={{ marginBottom: 14 }}>Teachers and classmates can see it and reply.</p>
      <div className="field"><label>Your question</label>
        <input className="input" placeholder="e.g. Why is the field inside a conductor zero?" value={title} onChange={(e) => { setTitle(e.target.value); setError(""); }} />
        {error ? <span className="error-text">{error}</span> : null}
      </div>
      <div className="field"><label>Subject</label>
        <div className="pill-row">
          {["Mathematics", "Physics", "English"].map((s) => (
            <button key={s} type="button" className={`tab ${subject === s ? "active" : ""}`} onClick={() => { setSubject(s); setChapterId(""); }}>{s}</button>
          ))}
        </div>
      </div>
      <div className="field"><label>Chapter (optional)</label>
        <select className="select" disabled={!subject} value={chapterId} onChange={(e) => setChapterId(e.target.value)}>
          <option value="">{subject ? "Choose a chapter…" : "Choose a subject first"}</option>
          {chapters.map((c) => {
            const cls = store.classes.find((x) => x.id === c.classId);
            return <option key={c.id} value={c.id}>Ch. {c.number} — {c.title} ({cls?.name ?? ""})</option>;
          })}
        </select>
      </div>
      <div className="field"><label>Details (optional)</label>
        <textarea className="textarea" placeholder="What have you tried? Which lecture or worksheet question is it from?" value={details} onChange={(e) => setDetails(e.target.value)} />
      </div>
    </Modal>
  );
}

function CreditFooter() {
  return (
    <p style={{ textAlign: "center", color: "var(--muted)", fontSize: 12, lineHeight: 1.6, padding: "18px 12px 4px", margin: 0 }}>
      PrepLab is a student practice project. All course material, lectures and questions are from MeritLab (
      <a href="https://physikomatics.com/" target="_blank" rel="noreferrer">physikomatics.com</a>
      ), shared with thanks to the academy and its teachers.
    </p>
  );
}

function LoginPage() {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(""); setInfo("");
    if (!email.trim() || !password) { setError("Enter your email and password."); return; }
    setBusy(true);
    try {
      if (mode === "in") await fbSignIn(email, password);
      else if (mode === "up") {
        if (name.trim().length < 2) { setError("Enter your display name."); setBusy(false); return; }
        await fbSignUp(name, email, password);
        setInfo("Account created. If this is your first time, the admin approves new students before they can enter.");
      } else {
        await fbResetPassword(email);
        setInfo("Password reset email sent — check your inbox.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
    setBusy(false);
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="logo-row" style={{ padding: "0 0 14px" }}><LogoMark /><span style={{ fontSize: 22 }}>PrepLab</span></div>
        <h1>Every class. Every test. One place.</h1>
        <p className="sub">The PrepLab student portal for HSSC Physics, Mathematics, English and General Maths.</p>
        {mode === "up" ? (
          <div className="field"><label>Display name</label><input className="input" placeholder="e.g. Meraj Khan" value={name} onChange={(e) => setName(e.target.value)} /></div>
        ) : null}
        <div className="field"><label>Email</label><input className="input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        {mode !== "reset" ? (
          <div className="field"><label>Password</label><input className="input" type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} /></div>
        ) : null}
        {error ? <p className="error-text" style={{ marginBottom: 10 }}>{error}</p> : null}
        {info ? <p style={{ color: "var(--green)", fontSize: 13, marginBottom: 10 }}>{info}</p> : null}
        <button className="btn" style={{ width: "100%" }} disabled={busy} onClick={() => void submit()}>
          {busy ? "Please wait…" : mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset email"}
        </button>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
          {mode === "in" ? (
            <>
              <button className="link-btn" onClick={() => setMode("up")}>Create an account</button>
              <button className="link-btn" onClick={() => setMode("reset")}>Forgot password?</button>
            </>
          ) : (
            <button className="link-btn" onClick={() => setMode("in")}>Back to sign in</button>
          )}
        </div>
        <p className="sub" style={{ marginTop: 16, fontSize: 12 }}>Sign in with email and password. New students wait for admin approval before they can enter.</p>
      </div>
      <div style={{ maxWidth: 420, margin: "14px auto 0" }}><CreditFooter /></div>
    </div>
  );
}
