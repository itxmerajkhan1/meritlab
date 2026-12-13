// Profile + Admin panel.

import { useEffect, useState } from "react";
import {
  User, Sun, Moon, Monitor, Trash2, Plus, Pencil, Megaphone, Ghost,
  BookOpen, Users, ClipboardList, Database, Check, ChevronDown, ChevronRight,
  Video, FileText, BarChart3, Sparkles, ShieldCheck, Trophy, Flame, Award, Lock,
} from "lucide-react";
import {
  updateProfileDoc, setUserStatus, deleteUserDoc, saveNotice, deleteNotice,
  saveWallSettings, seedFirestore, scoreboardFor, rankName, attachCh1Questions, attachStarterPackQuestions, attachPhysicsMarathonQuestions, attachMathsBookQuestions, attachEcatPastPapersQuestions, attachAthensPaperQuestions, attachDerivativesSheetQuestions, attachDerivativesSheets2Questions, recountTestQuestions, adminAdd, adminUpdate, adminDelete,
  type UserProfile,
} from "../firebase";
import { useStore, chaptersOfClass } from "../store";
import { Avatar, Chip, EmptyState, Modal, RoleBadge, TitleBadge, Toggle } from "../ui";

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export function ProfilePage(props: { theme: "light" | "dark"; onTheme: (t: "light" | "dark" | "auto") => void }) {
  const store = useStore();
  const me = store.profile;
  const [name, setName] = useState(me.displayName);
  const [photoUrl, setPhotoUrl] = useState(me.photoUrl);
  const [saving, setSaving] = useState(false);
  const memberSince = new Date(me.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  // Real stats, computed the same way as Home and the Leaderboard.
  const board = scoreboardFor(me.id, store.results, store.duels, store.tug, store.guildWar.awards[me.id] ?? 0);
  const myResults = store.results.filter((r) => r.userId === me.id);
  const avg = myResults.length
    ? Math.round(myResults.reduce((a, r) => a + r.score, 0) / myResults.length)
    : 0;
  const ranked = [...store.users].filter((u) => u.status === "approved")
    .sort((a, b) => scoreboardFor(b.id, store.results, store.duels, store.tug, store.guildWar.awards[b.id] ?? 0).points - scoreboardFor(a.id, store.results, store.duels, store.tug, store.guildWar.awards[a.id] ?? 0).points);
  const myRank = ranked.findIndex((u) => u.id === me.id) + 1;
  const bestPct = myResults.filter((r) => !r.practice).length
    ? Math.max(...myResults.filter((r) => !r.practice).map((r) => r.score)) : null;
  // Earned badges — every one derived from real activity, locked ones
  // show what is still needed. Nothing is granted by hand.
  const badges = [
    { label: "First test", earned: board.testsDone >= 1, need: "Take 1 test" },
    { label: "10 tests", earned: board.testsDone >= 10, need: "Take 10 tests" },
    { label: "25 tests", earned: board.testsDone >= 25, need: "Take 25 tests" },
    { label: "7-day streak", earned: me.streak >= 7, need: "7 days in a row" },
    { label: "30-day streak", earned: me.streak >= 30, need: "30 days in a row" },
    { label: "First win", earned: board.wins >= 1, need: "Win a duel or match" },
    { label: "5 wins", earned: board.wins >= 5, need: "Win 5 duels/matches" },
    { label: "500 points", earned: board.points >= 500, need: "Reach 500 points" },
    { label: "Master", earned: (bestPct ?? 0) >= 90, need: "Score 90%+ in a chapter test" },
  ];

  async function save() {
    setSaving(true);
    try {
      await updateProfileDoc(me.id, { displayName: name.trim() || me.displayName, photoUrl: photoUrl.trim() });
      store.toast("Profile saved.");
    } catch {
      store.toast("Could not save — check your connection.");
    }
    setSaving(false);
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>Profile</h1>
        <p>Change how you appear on PrepLab, and how the portal looks for you.</p>
      </div>
      <div className="card" style={{ marginBottom: 16, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <Avatar name={me.displayName} photoUrl={me.photoUrl} size={64} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <strong style={{ fontSize: 19 }}>{me.displayName}</strong>
            <RoleBadge user={me} />
            <TitleBadge title={bestPct != null ? rankName(bestPct) : null} />
          </div>
          <p className="sub">{me.email} · member since {memberSince}</p>
        </div>
        <div style={{ display: "flex", gap: 22, textAlign: "center" }}>
          <div><div style={{ fontSize: 26, fontWeight: 700 }}>{board.points}</div><div className="sub">Points</div></div>
          <div><div style={{ fontSize: 26, fontWeight: 700 }}>{myRank > 0 ? `#${myRank}` : "—"}</div><div className="sub">Rank</div></div>
          <div><div style={{ fontSize: 26, fontWeight: 700, display: "flex", gap: 4, alignItems: "center" }}><Flame size={20} color="#ff9500" />{me.streak}</div><div className="sub">Day streak</div></div>
        </div>
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}><User size={18} /> Photo and name</h3>
        <p className="sub" style={{ margin: "4px 0 16px" }}>This is how your teachers and classmates see you on the portal.</p>
        <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <Avatar name={name || me.displayName} photoUrl={photoUrl} size={72} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="field"><label>Display name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field"><label>Photo link (paste an image URL)</label>
              <input className="input" placeholder="https://…/photo.jpg" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-sm" disabled={saving} onClick={() => void save()}>{saving ? "Saving…" : "Save"}</button>
              {photoUrl ? <button className="btn btn-ghost btn-sm" onClick={() => setPhotoUrl("")}>Remove photo</button> : null}
            </div>
            <p className="sub" style={{ marginTop: 8 }}>Email: {me.email} — your email can&apos;t be changed here.</p>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}><BarChart3 size={18} /> Your stats</h3>
        <p className="sub" style={{ margin: "4px 0 14px" }}>From your real tests, duels and Tug of War matches — the same figures as Home and the Leaderboard.</p>
        <div className="stat-cards" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="card"><div className="sub">Points</div><div className="big">{board.points}</div></div>
          <div className="card"><div className="sub">Daily streak</div><div className="big">{me.streak} {me.streak === 1 ? "day" : "days"}</div></div>
          <div className="card"><div className="sub">Tests done</div><div className="big">{board.testsDone}</div></div>
          <div className="card"><div className="sub">Chapters ranked</div><div className="big">{board.chaptersRanked}</div></div>
          <div className="card"><div className="sub">Average score</div><div className="big">{avg}%</div></div>
          <div className="card"><div className="sub">Wins</div><div className="big">{board.wins}</div></div>
          <div className="card"><div className="sub">Leaderboard rank</div><div className="big">{myRank > 0 ? `#${myRank}` : "—"}</div></div>
        </div>
        <h4 style={{ margin: "18px 0 10px", fontSize: 15, display: "flex", gap: 8, alignItems: "center" }}><Award size={16} /> Badges</h4>
        <div className="badge-grid">
          {badges.map((b) => (
            <span key={b.label} className={`earned-badge ${b.earned ? "" : "locked"}`} title={b.earned ? "Earned" : b.need}>
              {b.earned ? <Trophy size={13} /> : <Lock size={12} />} {b.label}{b.earned ? "" : ` · ${b.need}`}
            </span>
          ))}
        </div>
        {board.testsDone === 0 ? <p className="sub" style={{ marginTop: 10 }}>No tests taken yet — take your first test and your stats will appear here.</p> : null}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}><Sun size={18} /> Appearance</h3>
        <p className="sub" style={{ margin: "4px 0 14px" }}>Choose light, dark, or follow your device&apos;s setting.</p>
        <div className="theme-cards">
          {([
            { id: "light", label: "Light", icon: <Sun size={20} /> },
            { id: "dark", label: "Dark", icon: <Moon size={20} /> },
            { id: "auto", label: "Auto", icon: <Monitor size={20} /> },
          ] as const).map((t) => (
            <button key={t.id} className={`theme-card ${me.theme === t.id ? "sel" : ""}`} onClick={() => props.onTheme(t.id)}>
              {t.icon}<div style={{ marginTop: 6 }}>{t.label}</div>
            </button>
          ))}
        </div>
        <p className="sub" style={{ marginTop: 10 }}>Current: {props.theme === "light" ? "Light" : "Dark"} theme.</p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}><Sparkles size={18} /> Welcome animation</h3>
        <p className="sub" style={{ margin: "4px 0 12px" }}>Plays when you open the portal in a new tab or reload. Tap anywhere to skip it.</p>
        <label style={{ display: "flex", gap: 12, alignItems: "center", fontWeight: 600 }}>
          <Toggle on={me.showSplash} onChange={(v) => void updateProfileDoc(me.id, { showSplash: v })} label="Play the welcome animation" />
          Play the welcome animation
        </label>
      </div>

      <div className="card">
        <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}><ShieldCheck size={18} /> Account</h3>
        <div className="user-row"><span style={{ flex: 1 }}>Role</span><Chip tone={me.role === "admin" ? "blue" : "grey"}>{me.role === "admin" ? "Admin" : "Student"}</Chip></div>
        <div className="user-row"><span style={{ flex: 1 }}>Sign in with</span><strong>Email</strong></div>
        <div className="user-row"><span style={{ flex: 1 }}>Member since</span><strong>{memberSince}</strong></div>
        <div className="user-row"><span style={{ flex: 1 }}>Status</span><Chip tone={me.status === "approved" ? "green" : "yellow"}>{me.status}</Chip></div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

type AdminTab = "overview" | "students" | "content" | "wall" | "notices";

export function AdminPage() {
  const store = useStore();
  const [tab, setTab] = useState<AdminTab>("overview");
  if (!store.isAdmin) {
    return (
      <div className="page">
        <div className="card"><EmptyState icon={<User size={26} />} title="Admin only" sub="This page is only for the portal admin." /></div>
      </div>
    );
  }
  return (
    <div className="page">
      <div className="page-head">
        <h1>Admin</h1>
        <p className="sub">Manage students, content, the Wall of Shame and notices.</p>
      </div>
      <div className="admin-tabs">
        {(["overview", "students", "content", "wall", "notices"] as const).map((t) => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t === "overview" ? "Overview" : t === "students" ? "Students" : t === "content" ? "Content" : t === "wall" ? "Wall of Shame" : "Notices"}
          </button>
        ))}
      </div>
      {tab === "overview" ? <AdminOverview /> : null}
      {tab === "students" ? <AdminStudents /> : null}
      {tab === "content" ? <AdminContent /> : null}
      {tab === "wall" ? <AdminWall /> : null}
      {tab === "notices" ? <AdminNotices /> : null}
    </div>
  );
}

function AdminOverview() {
  const store = useStore();
  const pending = store.users.filter((u) => u.status === "pending").length;
  return (
    <div className="stat-cards">
      <div className="card"><div className="sub">Students</div><div className="big">{store.users.length}</div><div className="sub">{pending} waiting for approval</div></div>
      <div className="card"><div className="sub">Classes</div><div className="big">{store.classes.length}</div><div className="sub">{store.chapters.length} chapters · {store.recordings.length} recordings</div></div>
      <div className="card"><div className="sub">Tests taken</div><div className="big">{store.results.filter((r) => !r.practice).length}</div><div className="sub">{store.results.filter((r) => r.practice).length} custom practice runs</div></div>
      <div className="card"><div className="sub">Questions</div><div className="big">{store.queries.length}</div><div className="sub">{store.queries.filter((q) => q.status === "open").length} open</div></div>
      <div className="card"><div className="sub">Guilds</div><div className="big">{store.guilds.length}</div><div className="sub">{store.guilds.reduce((a, g) => a + g.members.length, 0)} members in guilds</div></div>
      <div className="card"><div className="sub">Notices</div><div className="big">{store.notices.length}</div><div className="sub">{store.duels.length} duels · {store.tug.length} tug matches</div></div>
    </div>
  );
}

function AdminStudents() {
  const store = useStore();
  const [confirmDelete, setConfirmDelete] = useState<UserProfile | null>(null);
  const pending = store.users.filter((u) => u.status === "pending");
  const rest = store.users.filter((u) => u.status !== "pending").sort((a, b) => b.createdAt - a.createdAt);
  return (
    <div>
      <div className="section-head"><h2>Waiting for approval ({pending.length})</h2></div>
      <div className="card">
        {pending.length === 0 ? <EmptyState icon={<Users size={26} />} title="Nobody waiting" sub="New signups will appear here for approval." /> : pending.map((u) => (
          <UserRowAdmin key={u.id} u={u} onDelete={() => setConfirmDelete(u)} />
        ))}
      </div>
      <div className="section-head"><h2>All students</h2></div>
      <div className="card">
        {rest.map((u) => <UserRowAdmin key={u.id} u={u} onDelete={() => setConfirmDelete(u)} />)}
      </div>
      {confirmDelete ? (
        <Modal title={`Remove ${confirmDelete.displayName}?`} onClose={() => setConfirmDelete(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancel</button><button className="btn btn-danger" onClick={() => { void deleteUserDoc(confirmDelete.id); setConfirmDelete(null); store.toast("Student removed."); }}>Remove</button></>}>
          <p>This deletes their profile. Their test results stay on the leaderboard.</p>
        </Modal>
      ) : null}
    </div>
  );
}

function UserRowAdmin(props: { u: UserProfile; onDelete: () => void }) {
  const u = props.u;
  return (
    <div className="user-row">
      <Avatar name={u.displayName} photoUrl={u.photoUrl} size={38} />
      <div style={{ flex: 1 }}>
        <strong style={{ fontSize: 14 }}>{u.displayName}</strong>
        <p className="sub">{u.email} · {u.role} · joined {new Date(u.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
      </div>
      <Chip tone={u.status === "approved" ? "green" : u.status === "rejected" ? "red" : "yellow"}>{u.status}</Chip>
      {u.status === "pending" ? (
        <>
          <button className="btn btn-sm" onClick={() => void setUserStatus(u.id, "approved")}>Approve</button>
          <button className="btn btn-ghost btn-sm" onClick={() => void setUserStatus(u.id, "rejected")}>Reject</button>
        </>
      ) : null}
      <button className="icon-btn" onClick={props.onDelete} aria-label="Remove student"><Trash2 size={15} /></button>
    </div>
  );
}

function AdminContent() {
  const store = useStore();
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");
  const [classForm, setClassForm] = useState<null | { id?: string; subjectId: string; name: string; teacher: string; addedLabel: string }>(null);
  const [chapterForm, setChapterForm] = useState<null | { id?: string; classId: string; number: number; title: string }>(null);
  const [saving, setSaving] = useState(false);
  const [editRec, setEditRec] = useState<null | { id: string; title: string; duration: string; url: string }>(null);
  const [editFile, setEditFile] = useState<null | { id: string; title: string; kind: "video" | "pdf"; url: string }>(null);
  const [editTest, setEditTest] = useState<null | { id: string; questionCount: number }>(null);
  const [expandedClass, setExpandedClass] = useState<string | null>(null);
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);

  const [repairing, setRepairing] = useState(false);
  const [repairMsg, setRepairMsg] = useState("");

  async function doRepairCh1() {
    setRepairing(true);
    setRepairMsg("");
    try {
      const r = await attachCh1Questions();
      setRepairMsg(r.map((x) => x.detail).join(" "));
      store.toast("Ch.1 questions checked.");
    } catch (e) {
      setRepairMsg(e instanceof Error ? `Repair failed: ${e.message}` : "Repair failed.");
    }
    setRepairing(false);
  }

  async function doRepairPack() {
    setRepairing(true);
    setRepairMsg("");
    try {
      const r = await attachStarterPackQuestions();
      setRepairMsg(r.map((x) => x.detail).join(" "));
      store.toast("Starter-pack questions checked.");
    } catch (e) {
      setRepairMsg(e instanceof Error ? `Repair failed: ${e.message}` : "Repair failed.");
    }
    setRepairing(false);
  }

  async function doRepairMarathon() {
    setRepairing(true);
    setRepairMsg("");
    try {
      const r = await attachPhysicsMarathonQuestions();
      setRepairMsg(r.map((x) => x.detail).join(" "));
      store.toast("Marathon questions checked.");
    } catch (e) {
      setRepairMsg(e instanceof Error ? `Repair failed: ${e.message}` : "Repair failed.");
    }
    setRepairing(false);
  }

  async function doRepairMathsBook() {
    setRepairing(true);
    setRepairMsg("");
    try {
      const r = await attachMathsBookQuestions();
      setRepairMsg(r.map((x) => x.detail).join(" "));
      store.toast("Maths book questions checked.");
    } catch (e) {
      setRepairMsg(e instanceof Error ? `Repair failed: ${e.message}` : "Repair failed.");
    }
    setRepairing(false);
  }

  async function doRepairEcat() {
    setRepairing(true);
    setRepairMsg("");
    try {
      const r = await attachEcatPastPapersQuestions();
      setRepairMsg(r.map((x) => x.detail).join(" "));
      store.toast("ECAT past-paper questions checked.");
    } catch (e) {
      setRepairMsg(e instanceof Error ? `Repair failed: ${e.message}` : "Repair failed.");
    }
    setRepairing(false);
  }

  async function doRepairAthens() {
    setRepairing(true);
    setRepairMsg("");
    try {
      const r = await attachAthensPaperQuestions();
      setRepairMsg(r.map((x) => x.detail).join(" "));
      store.toast("Athens paper questions checked.");
    } catch (e) {
      setRepairMsg(e instanceof Error ? `Repair failed: ${e.message}` : "Repair failed.");
    }
    setRepairing(false);
  }

  async function doRepairDerivSheet() {
    setRepairing(true);
    setRepairMsg("");
    try {
      const r = await attachDerivativesSheetQuestions();
      setRepairMsg(r.map((x) => x.detail).join(" "));
      store.toast("Derivatives sheet questions checked.");
    } catch (e) {
      setRepairMsg(e instanceof Error ? `Repair failed: ${e.message}` : "Repair failed.");
    }
    setRepairing(false);
  }

  async function doRepairDerivSheets2() {
    setRepairing(true);
    setRepairMsg("");
    try {
      const r = await attachDerivativesSheets2Questions();
      setRepairMsg(r.map((x) => x.detail).join(" "));
      store.toast("Derivatives sheets 01/03/04/05/06 questions checked.");
    } catch (e) {
      setRepairMsg(e instanceof Error ? `Repair failed: ${e.message}` : "Repair failed.");
    }
    setRepairing(false);
  }

  async function doRecount() {
    setRepairing(true);
    setRepairMsg("");
    try {
      const r = await recountTestQuestions();
      const corrected = r.details.filter((d) => d.includes("->")).join(" ");
      const errs = r.errors.length ? ` Errors: ${r.errors.join(" ")}` : "";
      setRepairMsg(`Recount: ${r.total} tests checked, ${r.corrected} corrected, ${r.alreadyCorrect} already correct.${corrected ? ` ${corrected}` : ""}${errs}`);
      store.toast("Test question counts recounted.");
    } catch (e) {
      setRepairMsg(e instanceof Error ? `Recount failed: ${e.message}` : "Recount failed.");
    }
    setRepairing(false);
  }

  async function doSeed() {
    setSeeding(true);
    setSeedMsg("");
    try {
      const r = await seedFirestore();
      const total = r.subjects + r.classes + r.chapters + r.recordings + r.practiceFiles + r.tests + r.questions + r.guilds + r.queries;
      const ch1Note = r.ch1Notes.length ? ` ${r.ch1Notes.join(" ")}` : "";
      const packNote = r.packNotes.length ? ` ${r.packNotes.join(" ")}` : "";
      const marathonNote = r.marathonNotes.length ? ` ${r.marathonNotes.join(" ")}` : "";
      const mathsBookNote = r.mathsBookNotes.length ? ` ${r.mathsBookNotes.join(" ")}` : "";
      const ecatNote = r.ecatNotes.length ? ` ${r.ecatNotes.join(" ")}` : "";
      const athensNote = r.athensNotes.length ? ` ${r.athensNotes.join(" ")}` : "";
      setSeedMsg(total === 0 ? `Everything is already seeded — nothing was written.${ch1Note}${packNote}${marathonNote}${mathsBookNote}${ecatNote}${athensNote}` : `Seeded: ${r.subjects} subjects, ${r.classes} classes, ${r.chapters} chapters, ${r.recordings} recordings, ${r.practiceFiles} practice files, ${r.tests} tests, ${r.questions} questions, ${r.guilds} guilds, ${r.queries} questions.${ch1Note}${packNote}${marathonNote}${mathsBookNote}${ecatNote}${athensNote}`);
    } catch (e) {
      setSeedMsg(e instanceof Error ? `Seeding failed: ${e.message}` : "Seeding failed.");
    }
    setSeeding(false);
  }

  async function saveClass() {
    if (!classForm) return;
    setSaving(true);
    try {
      if (classForm.id) await adminUpdate("classes", classForm.id, { subjectId: classForm.subjectId, name: classForm.name, teacher: classForm.teacher, addedLabel: classForm.addedLabel });
      else await adminAdd("classes", { subjectId: classForm.subjectId, name: classForm.name, teacher: classForm.teacher, addedLabel: classForm.addedLabel });
      store.toast("Class saved.");
      setClassForm(null);
    } catch { store.toast("Could not save."); }
    setSaving(false);
  }

  async function saveChapter() {
    if (!chapterForm) return;
    setSaving(true);
    try {
      const cls = store.classes.find((c) => c.id === chapterForm.classId);
      if (chapterForm.id) await adminUpdate("chapters", chapterForm.id, { number: chapterForm.number, title: chapterForm.title });
      else {
        const newChapterId = await adminAdd("chapters", { classId: chapterForm.classId, subjectId: cls?.subjectId ?? "", number: chapterForm.number, title: chapterForm.title });
        await adminAdd("tests", { chapterId: newChapterId, classId: chapterForm.classId, subjectId: cls?.subjectId ?? "", number: 1, questionCount: 0, minutes: 0 });
      }
      store.toast("Chapter saved.");
      setChapterForm(null);
    } catch { store.toast("Could not save."); }
    setSaving(false);
  }

  return (
    <div>
      <div className="admin-panel">
        <h4><Database size={15} style={{ verticalAlign: "-2px" }} /> Seed initial data</h4>
        <p className="hint">Writes the curriculum (6 classes, 116 chapters, recordings, practice files, tests, the 11 real Ch.1 questions, Starter Pack 1 — 36 MegaLecture MCQs, Physics Marathon — 262 Bilal Zia MCQs, Maths Book — 2,252 solved Hashim Zia MCQs, 7 guilds, 3 Query Board posts) — only into collections that are empty, so it never overwrites anything. “Fix Ch.1 questions” attaches the 11 real Ch.1 questions to both Maths classes’ Ch.1 Test 1 (Aftab + Hashim) and tells you exactly what it did. “Fix starter-pack questions” attaches the 36 pack questions to Maths (Aftab) Ch.19, Physics (Bilal) Ch.26 and English Ch.1 Test 1. “Fix marathon questions” attaches the 262 Physics Marathon questions to Test 1 of each Physics chapter in all three Physics classes. “Fix maths book questions” attaches the 2,252 solved Maths Book questions to Test 1 of each Maths chapter in both Maths classes (Ch.1 goes to a new Test 2, since Test 1 already holds the 11 real Ch.1 questions; Ch.18 Aftab only). “Fix ECAT past-paper questions” attaches 910 real ECAT MCQs — GIKI official sample (19), MegaLecture NET-style (90), NUST recall papers (531), STARS academy tests (182), FAST practice (88) — one labelled test per source per chapter (only the GIKI sample is official; each test is labelled with its source). “Fix Athens paper questions” attaches the 60 Athens Academy ECAT Practice Paper 1 MCQs (30 Maths + 30 Physics, published key) — one labelled test per chapter; Athens material, not MeritLab content. “Fix Derivatives sheet questions” attaches the 139 Derivatives Practice Sheet 07 (MathsFlix) MCQs — 138 into Maths Ch.17 Derivatives + 1 into Ch.15 Conic Section — one labelled test per chapter; MathsFlix material, not MeritLab content (40 published-key answers were corrected by verified re-solving; 4 questions skipped, 3 duplicates excluded). “Fix Derivatives sheets 01/03/04/05/06 questions” attaches the 121 Derivatives Practice Sheets 01, 03, 04, 05, 06 (MathsFlix) MCQs — all into Maths Ch.17 Derivatives, one labelled test per sheet per class; MathsFlix material, not MeritLab content (11 published-key answers corrected by verified re-solving — 10 in Sheet 03, 1 in Sheet 01; 8 questions skipped, 56 duplicates excluded; Sheet 03 was supplied twice and wired once). “Recount test questions” is a one-time fix that writes each test’s true attached-question count onto the test doc; run it once after the quota reset, before Seed.</p>
        <button className="btn" disabled={seeding} onClick={() => void doSeed()}>{seeding ? "Seeding…" : "Seed initial data"}</button>
        <button className="btn btn-ghost" disabled={repairing} onClick={() => void doRepairCh1()} style={{ marginLeft: 8 }}>{repairing ? "Repairing…" : "Fix Ch.1 questions (Hashim)"}</button>
        <button className="btn btn-ghost" disabled={repairing} onClick={() => void doRepairPack()} style={{ marginLeft: 8 }}>{repairing ? "Repairing…" : "Fix starter-pack questions"}</button>
        <button className="btn btn-ghost" disabled={repairing} onClick={() => void doRepairMarathon()} style={{ marginLeft: 8 }}>{repairing ? "Repairing…" : "Fix marathon questions"}</button>
        <button className="btn btn-ghost" disabled={repairing} onClick={() => void doRepairMathsBook()} style={{ marginLeft: 8 }}>{repairing ? "Repairing…" : "Fix maths book questions"}</button>
        <button className="btn btn-ghost" disabled={repairing} onClick={() => void doRepairEcat()} style={{ marginLeft: 8 }}>{repairing ? "Repairing…" : "Fix ECAT past-paper questions"}</button>
        <button className="btn btn-ghost" disabled={repairing} onClick={() => void doRepairAthens()} style={{ marginLeft: 8 }}>{repairing ? "Repairing…" : "Fix Athens paper questions"}</button>
        <button className="btn btn-ghost" disabled={repairing} onClick={() => void doRepairDerivSheet()} style={{ marginLeft: 8 }}>{repairing ? "Repairing…" : "Fix Derivatives sheet questions"}</button>
        <button className="btn btn-ghost" disabled={repairing} onClick={() => void doRepairDerivSheets2()} style={{ marginLeft: 8 }}>{repairing ? "Repairing…" : "Fix Derivatives sheets 01/03/04/05/06 questions"}</button>
        <button className="btn btn-ghost" disabled={repairing} onClick={() => void doRecount()} style={{ marginLeft: 8 }}>{repairing ? "Recounting…" : "Recount test questions"}</button>
        {seedMsg ? <p className="sub" style={{ marginTop: 10 }}>{seedMsg}</p> : null}
        {repairMsg ? <p className="sub" style={{ marginTop: 10 }}>{repairMsg}</p> : null}
      </div>

      <div className="admin-panel">
        <h4><BookOpen size={15} style={{ verticalAlign: "-2px" }} /> Classes &amp; chapters</h4>
        <p className="hint">+Class opens a blank “Add class” form. +Chapter opens a blank “Add chapter” form starting at the next free chapter number in that class — never the Edit form.</p>
        <button className="btn btn-sm" onClick={() => setClassForm({ subjectId: "maths", name: "", teacher: "", addedLabel: "new" })}><Plus size={14} /> Class</button>
        <div style={{ marginTop: 12 }}>
          {store.classes.map((cls) => {
            const chs = chaptersOfClass(store, cls.id);
            const nextNo = chs.length ? Math.max(...chs.map((c) => c.number)) + 1 : 1;
            const open = expandedClass === cls.id;
            return (
              <div key={cls.id} style={{ borderTop: "1px solid var(--border)", padding: "10px 0" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <button className="link-btn" style={{ color: "var(--text)", fontSize: 14, display: "inline-flex", gap: 4, alignItems: "center" }} onClick={() => setExpandedClass(open ? null : cls.id)}>
                    {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />} {cls.name}
                  </button>
                  <span className="sub">{chs.length} chapters · {store.recordings.filter((r) => r.classId === cls.id).length} recordings</span>
                  <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setChapterForm({ classId: cls.id, number: nextNo, title: "" })}><Plus size={13} /> Chapter</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setClassForm({ id: cls.id, subjectId: cls.subjectId, name: cls.name, teacher: cls.teacher, addedLabel: cls.addedLabel })}><Pencil size={13} /> Edit</button>
                    <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => { if (window.confirm(`Delete class "${cls.name}"? Its chapters stay but lose their class.`)) void adminDelete("classes", cls.id); }} aria-label="Delete class"><Trash2 size={14} /></button>
                  </span>
                </div>
                {open ? chs.map((ch) => {
                  const recs = store.recordings.filter((r) => r.chapterId === ch.id);
                  const files = store.files.filter((f) => f.chapterId === ch.id);
                  const tests = store.tests.filter((t) => t.chapterId === ch.id);
                  const chOpen = expandedChapter === ch.id;
                  return (
                    <div key={ch.id} style={{ marginLeft: 18, borderTop: "1px solid var(--border)", padding: "8px 0" }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        <button className="link-btn" style={{ color: "var(--text)", display: "inline-flex", gap: 4, alignItems: "center" }} onClick={() => setExpandedChapter(chOpen ? null : ch.id)}>
                          {chOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />} Ch. {ch.number} — {ch.title}
                        </button>
                        <span className="sub">{recs.length} rec · {files.length} files · {tests.length} tests</span>
                        <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => setChapterForm({ id: ch.id, classId: ch.classId, number: ch.number, title: ch.title })}><Pencil size={13} /> Rename</button>
                        </span>
                      </div>
                      {chOpen ? (
                        <div style={{ marginTop: 8 }}>
                          <p className="hint">Recordings — paste a YouTube or Drive link per lecture.</p>
                          {recs.map((r) => (
                            <div key={r.id} className="user-row">
                              <span style={{ flex: 1, fontSize: 13 }}>#{r.number} {r.title} · {r.duration} · {r.url ? "link set" : "not uploaded"}</span>
                              <button className="btn btn-ghost btn-sm" onClick={() => setEditRec({ id: r.id, title: r.title, duration: r.duration, url: r.url ?? "" })}>Edit link</button>
                              <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => void adminDelete("recordings", r.id)} aria-label="Delete recording"><Trash2 size={14} /></button>
                            </div>
                          ))}
                          <p className="hint" style={{ marginTop: 10 }}>Practice files</p>
                          {files.map((f) => (
                            <div key={f.id} className="user-row">
                              <span style={{ flex: 1, fontSize: 13 }}>{f.kind === "video" ? <Video size={15} style={{ verticalAlign: "-2px" }} /> : <FileText size={15} style={{ verticalAlign: "-2px" }} />} {f.title} · {f.url ? "link set" : "not uploaded"}</span>
                              <button className="btn btn-ghost btn-sm" onClick={() => setEditFile({ id: f.id, title: f.title, kind: f.kind, url: f.url ?? "" })}>Edit link</button>
                              <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => void adminDelete("practiceFiles", f.id)} aria-label="Delete file"><Trash2 size={14} /></button>
                            </div>
                          ))}
                          <p className="hint" style={{ marginTop: 10 }}>Tests</p>
                          {tests.map((t) => (
                            <div key={t.id} className="user-row">
                              <span style={{ flex: 1, fontSize: 13 }}>Test {t.number} · {t.questionCount} questions</span>
                              <button className="btn btn-ghost btn-sm" onClick={() => setEditTest({ id: t.id, questionCount: t.questionCount })}>Edit count</button>
                            </div>
                          ))}
                          <p className="sub" style={{ marginTop: 8 }}>Questions are added from the test editor in a future step — for now the 11 real Ch.1 questions, the 36 Starter Pack 1 questions (Maths Ch.19, Physics Ch.26, English Ch.1) and the 262 Physics Marathon questions (every Physics chapter except Measurements, Optics, Solids and Revision) are seeded; other chapters show “questions coming soon”.</p>
                        </div>
                      ) : null}
                    </div>
                  );
                }) : null}
              </div>
            );
          })}
        </div>
      </div>

      {classForm ? (
        <Modal title={classForm.id ? "Edit class" : "Add class"} onClose={() => setClassForm(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setClassForm(null)}>Cancel</button><button className="btn" disabled={saving || !classForm.name.trim()} onClick={() => void saveClass()}>{saving ? "Saving…" : classForm.id ? "Save" : "Add class"}</button></>}>
          <div className="field"><label>Subject</label>
            <select className="select" value={classForm.subjectId} onChange={(e) => setClassForm({ ...classForm, subjectId: e.target.value })}>
              {store.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="field"><label>Class name</label><input className="input" placeholder="e.g. Maths by Sir Hashim (Recordings 25-26)" value={classForm.name} onChange={(e) => setClassForm({ ...classForm, name: e.target.value })} /></div>
          <div className="field"><label>Teacher</label><input className="input" placeholder="Sir Hashim" value={classForm.teacher} onChange={(e) => setClassForm({ ...classForm, teacher: e.target.value })} /></div>
          <div className="field"><label>Added label</label><input className="input" placeholder="new 27 Oct" value={classForm.addedLabel} onChange={(e) => setClassForm({ ...classForm, addedLabel: e.target.value })} /></div>
        </Modal>
      ) : null}

      {chapterForm ? (
        <Modal title={chapterForm.id ? "Rename chapter" : "Add chapter"} onClose={() => setChapterForm(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setChapterForm(null)}>Cancel</button><button className="btn" disabled={saving || !chapterForm.title.trim()} onClick={() => void saveChapter()}>{saving ? "Saving…" : chapterForm.id ? "Save" : "Add chapter"}</button></>}>
          <div className="field"><label>Chapter number</label><input className="input" type="number" value={chapterForm.number} onChange={(e) => setChapterForm({ ...chapterForm, number: Number(e.target.value) })} /></div>
          <div className="field"><label>Chapter title</label><input className="input" placeholder="e.g. Vectors" value={chapterForm.title} onChange={(e) => setChapterForm({ ...chapterForm, title: e.target.value })} /></div>
          {!chapterForm.id ? <p className="hint">A blank Test 1 is created for the new chapter — add its questions next.</p> : null}
        </Modal>
      ) : null}

      {editRec ? (
        <Modal title="Lecture link" onClose={() => setEditRec(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setEditRec(null)}>Cancel</button><button className="btn" onClick={async () => { await adminUpdate("recordings", editRec.id, { url: editRec.url.trim() || null, duration: editRec.duration }); setEditRec(null); store.toast("Lecture link saved."); }}>Save</button></>}>
          <div className="field"><label>{editRec.title}</label><input className="input" placeholder="YouTube or Drive link" value={editRec.url} onChange={(e) => setEditRec({ ...editRec, url: e.target.value })} /></div>
          <div className="field"><label>Duration</label><input className="input" value={editRec.duration} onChange={(e) => setEditRec({ ...editRec, duration: e.target.value })} /></div>
        </Modal>
      ) : null}

      {editFile ? (
        <Modal title="Practice file link" onClose={() => setEditFile(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setEditFile(null)}>Cancel</button><button className="btn" onClick={async () => { await adminUpdate("practiceFiles", editFile.id, { url: editFile.url.trim() || null, title: editFile.title }); setEditFile(null); store.toast("File link saved."); }}>Save</button></>}>
          <div className="field"><label>Title</label><input className="input" value={editFile.title} onChange={(e) => setEditFile({ ...editFile, title: e.target.value })} /></div>
          <div className="field"><label>Link (YouTube/Drive/PDF URL)</label><input className="input" placeholder="https://…" value={editFile.url} onChange={(e) => setEditFile({ ...editFile, url: e.target.value })} /></div>
        </Modal>
      ) : null}

      {editTest ? (
        <Modal title="Test question count" onClose={() => setEditTest(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setEditTest(null)}>Cancel</button><button className="btn" onClick={async () => { await adminUpdate("tests", editTest.id, { questionCount: editTest.questionCount, minutes: editTest.questionCount }); setEditTest(null); store.toast("Test updated."); }}>Save</button></>}>
          <div className="field"><label>Questions in this test</label><input className="input" type="number" min={0} value={editTest.questionCount} onChange={(e) => setEditTest({ ...editTest, questionCount: Number(e.target.value) })} /></div>
        </Modal>
      ) : null}
    </div>
  );
}

function AdminWall() {
  const store = useStore();
  const [sign, setSign] = useState(store.wall.sign);
  const [intro, setIntro] = useState(store.wall.intro);
  const [notes, setNotes] = useState(store.wall.notes.join("\n"));
  const [headline, setHeadline] = useState(store.wall.newspaperHeadline);
  const [body, setBody] = useState(store.wall.newspaperBody);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedTick, setSavedTick] = useState(false);
  useEffect(() => {
    setSign(store.wall.sign); setIntro(store.wall.intro);
    setNotes(store.wall.notes.join("\n"));
    setHeadline(store.wall.newspaperHeadline); setBody(store.wall.newspaperBody);
  }, [store.wall.sign, store.wall.intro, store.wall.notes, store.wall.newspaperHeadline, store.wall.newspaperBody]);

  function mark() { setDirty(true); setSavedTick(false); }
  return (
    <div>
      <div className="admin-panel">
        <h4><Ghost size={15} style={{ verticalAlign: "-2px" }} /> Wall of Shame content</h4>
        <p className="hint">Posters are automatic — any approved student offline 3+ days appears with their photo and name. Edit the sign, intro, pinned notes and newspaper here.</p>
        <div className="field"><label>“NO SKIPPING CLASS” sign</label><input className="input" value={sign} onChange={(e) => { setSign(e.target.value); mark(); }} /></div>
        <div className="field"><label>Intro line</label><input className="input" value={intro} onChange={(e) => { setIntro(e.target.value); mark(); }} /></div>
        <div className="field"><label>Pinned chalk notes (one per line)</label><textarea className="textarea" value={notes} onChange={(e) => { setNotes(e.target.value); mark(); }} /></div>
        <div className="field"><label>Newspaper headline</label><input className="input" value={headline} onChange={(e) => { setHeadline(e.target.value); mark(); }} /></div>
        <div className="field"><label>Newspaper body</label><textarea className="textarea" value={body} onChange={(e) => { setBody(e.target.value); mark(); }} /></div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button className="btn" disabled={!dirty || saving} onClick={async () => {
            setSaving(true);
            await saveWallSettings({ sign, intro, notes: notes.split("\n").map((n) => n.trim()).filter(Boolean), newspaperHeadline: headline, newspaperBody: body });
            setSaving(false); setDirty(false); setSavedTick(true); store.toast("Wall content saved.");
          }}>{saving ? "Saving…" : "Save wall content"}</button>
          {dirty ? <span className="chip chip-yellow">Unsaved changes</span> : savedTick ? <span className="chip chip-green"><Check size={13} /> Saved</span> : <span className="chip chip-grey">Saved</span>}
        </div>
      </div>
    </div>
  );
}

function AdminNotices() {
  const store = useStore();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("General");
  const [saving, setSaving] = useState(false);
  return (
    <div>
      <div className="admin-panel">
        <h4><Megaphone size={15} style={{ verticalAlign: "-2px" }} /> New notice</h4>
        <div className="field"><label>Title</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Test on Sunday — timings" /></div>
        <div className="field"><label>Body</label><textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)} placeholder="What should students know?" /></div>
        <div className="field"><label>Category</label>
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {["General", "Tests", "Timetable", "Holiday", "Announcement"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button className="btn" disabled={saving || !title.trim()} onClick={async () => {
          setSaving(true);
          await saveNotice({ title: title.trim(), body: body.trim(), authorName: store.profile.displayName, category });
          setSaving(false); setTitle(""); setBody(""); store.toast("Notice posted.");
        }}>{saving ? "Posting…" : "Post notice"}</button>
      </div>
      <div className="card">
        {store.notices.length === 0 ? <EmptyState icon={<Megaphone size={26} />} title="No notices yet" sub="Post the first one above." /> : [...store.notices].sort((a, b) => b.createdAt - a.createdAt).map((n) => (
          <div key={n.id} className="user-row">
            <div style={{ flex: 1 }}><strong style={{ fontSize: 14 }}>{n.title}</strong> <Chip tone="blue">{n.category || "General"}</Chip><p className="sub">{n.body}</p></div>
            <button className="icon-btn" onClick={() => void deleteNotice(n.id)} aria-label="Delete notice"><Trash2 size={15} /></button>
          </div>
        ))}
      </div>
      <div className="admin-panel" style={{ marginTop: 16 }}>
        <h4><ClipboardList size={15} style={{ verticalAlign: "-2px" }} /> Query Board moderation</h4>
        <p className="hint">Delete any question from the Query Board page (admin can delete any question; students can only delete their own).</p>
        <p className="sub">{store.queries.length} questions · {store.queries.filter((q) => q.status === "open").length} open</p>
      </div>
    </div>
  );
}
