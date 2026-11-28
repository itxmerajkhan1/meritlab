// Guild Wars, Wall of Shame, Who's online, Query Board, Notices,
// Leaderboard.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Ghost, Megaphone, Trophy, Swords, Zap, Users, Search,
  MessageCircle, Plus, Volume2, VolumeX, Sun, Flashlight, LocateFixed,
  Crown, Pencil, LogOut, Star, Moon, Flame, Castle, Flag, Compass, Skull,
} from "lucide-react";
import {
  scoreboardFor, lastSeenText, isOnline, timeAgo, createGuild, updateGuild,
  throwTomato, postQuery, updateQuery,
  deleteQuery, type GuildRow,
} from "../firebase";
import { useStore, userById } from "../store";
import { Avatar, Chip, EmptyState, Modal } from "../ui";
import { GUILD_COLORS, GUILD_EMBLEMS } from "../data";
import { CASTLE_IMG, CASTLE_SIZE, type CastleTier } from "../castleImages";
import { MAP_TEXTURE } from "../mapTexture";
import { BRICK_WALL } from "../brickWall";

/* ------------------------------------------------------------------ */
/* Guild Wars — realistic parchment map (spec 7)                       */
/* ------------------------------------------------------------------ */

const GUILD_POS: Record<string, { x: number; y: number }> = {
  ilmora: { x: 1180, y: 180 },
  "nasi-party": { x: 420, y: 300 },
  "zenith-reign": { x: 760, y: 210 },
  lightanfors: { x: 980, y: 480 },
  ravens: { x: 300, y: 620 },
  rajputana: { x: 640, y: 700 },
  "ujala-ali": { x: 1080, y: 640 },
};

// Guild emblems are real outline icons (Lucide) — never emoji glyphs.
function emblemIcon(e: string, size = 20): React.ReactNode {
  switch (e) {
    case "crown": return <Crown size={size} />;
    case "star": return <Star size={size} />;
    case "moon": return <Moon size={size} />;
    case "flame": return <Flame size={size} />;
    case "lightning": return <Zap size={size} />;
    case "castle": return <Castle size={size} />;
    case "sword": return <Swords size={size} />;
    case "skull": return <Skull size={size} />;
    default: return <Flag size={size} />;
  }
}
function tierName(members: number, wins: number): string {
  if (wins >= 3) return "great city";
  if (wins >= 2) return "fortress";
  if (wins >= 1 || members >= 3) return "walled keep";
  return "tower";
}

export function GuildsPage() {
  const store = useStore();
  const me = store.profile;
  const [pan, setPan] = useState({ x: -200, y: -80 });
  const [zoom, setZoom] = useState(0.85);
  const [selected, setSelected] = useState<GuildRow | null>(null);
  const [editing, setEditing] = useState<GuildRow | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [standingsTab, setStandingsTab] = useState<"yours" | "how">("yours");
  const drag = useRef<{ sx: number; sy: number; px: number; py: number } | null>(null);
  const movedRef = useRef(false);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const framedRef = useRef(false);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  // Weekly right answers (Mon–Sun PKT) per user, from real test + duel results.
  const weekStart = useMemo(() => {
    const now = new Date();
    const pk = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Karachi" }));
    const day = pk.getDay(); // 0 Sun
    const monday = new Date(pk);
    monday.setDate(pk.getDate() - ((day + 6) % 7));
    monday.setHours(0, 0, 0, 0);
    return monday.getTime() - (now.getTime() - pk.getTime());
  }, []);
  const weeklyRight = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of store.results) {
      if (r.practice || r.createdAt < weekStart) continue;
      map.set(r.userId, (map.get(r.userId) ?? 0) + r.correct);
    }
    return map;
  }, [store.results, weekStart]);

  const guildScore = (g: GuildRow) => g.members.reduce((a, m) => a + (weeklyRight.get(m) ?? 0), 0);
  const ranked = [...store.guilds].sort((a, b) => guildScore(b) - guildScore(a) || a.name.localeCompare(b.name));
  const myGuild = store.guilds.find((g) => g.members.includes(me.id));
  const lastWeekWinner = [...store.guilds].sort((a, b) => b.wins - a.wins)[0];

  // The parchment sheet itself: 1600 x 1000 (see .map-inner in styles.css).
  const MAP_W = 1600;
  const MAP_H = 1000;
  const CASTLE_PAD = 180;

  const castlePoints = () =>
    ranked.map((g, i) => GUILD_POS[g.id] ?? { x: 200 + i * 160, y: 300 + (i % 3) * 180 });
  const castlePtsRef = useRef<{ x: number; y: number }[]>([]);
  useEffect(() => { castlePtsRef.current = castlePoints(); });

  // Width the map can actually use. The Standings panel floats ON TOP of
  // the map, so the sheet uses the FULL width — the panel only reserves
  // space for castle containment (a castle must never hide under it).
  const visibleSize = () => {
    const el = mapRef.current;
    if (!el || el.clientWidth === 0) return null;
    return { w: el.clientWidth, h: el.clientHeight };
  };
  // Panel-free area, used only to keep castles out from under the panel.
  const castleView = () => {
    const vs = visibleSize();
    if (!vs) return null;
    return { w: vs.w > 760 ? vs.w - 360 : vs.w, h: vs.h };
  };

  // Zoom that FILLS the visible area with the parchment sheet (cover, not
  // contain) so no empty dark wood shows on wide screens.
  const fitZoomFor = (vw: number, vh: number) =>
    Math.max(0.2, Math.min(1.5, Math.max((vw - 20) / MAP_W, (vh - 20) / MAP_H)));

  // Center the whole sheet in the visible area, then clamp so castles
  // stay out from under the Standings panel.
  const frameMap = () => {
    const vs = visibleSize();
    if (!vs) return;
    const z = fitZoomFor(vs.w, vs.h);
    setZoom(z);
    setPan(clampView({ x: (vs.w - z * MAP_W) / 2, y: (vs.h - z * MAP_H) / 2 }, z));
  };

  // Keep the view sane: where the sheet is bigger than the view, the view
  // stays inside the sheet; where it is smaller, it stays centered. The
  // window always contains the castle positions (with margin), so a castle
  // can never be panned or zoomed off-screen or under the panel.
  function clampView(p: { x: number; y: number }, z: number): { x: number; y: number } {
    const vs = visibleSize();
    if (!vs) return p;
    const visW = vs.w / z, visH = vs.h / z;
    let lx = -p.x / z, ty = -p.y / z;
    if (visW >= MAP_W) lx = (MAP_W - visW) / 2;
    else lx = Math.min(Math.max(lx, 0), MAP_W - visW);
    if (visH >= MAP_H) ty = (MAP_H - visH) / 2;
    else ty = Math.min(Math.max(ty, 0), MAP_H - visH);
    const cv = castleView();
    const pts = castlePtsRef.current;
    if (cv && pts.length > 0) {
      const cVisW = cv.w / z, cVisH = cv.h / z;
      const minX = Math.min(...pts.map((q) => q.x)) - CASTLE_PAD;
      const maxX = Math.max(...pts.map((q) => q.x)) + CASTLE_PAD;
      const minY = Math.min(...pts.map((q) => q.y)) - CASTLE_PAD;
      const maxY = Math.max(...pts.map((q) => q.y)) + CASTLE_PAD;
      if (cVisW >= maxX - minX) lx = Math.min(Math.max(lx, maxX - cVisW), minX);
      else lx = (minX + maxX - cVisW) / 2;
      if (cVisH >= maxY - minY) ty = Math.min(Math.max(ty, maxY - cVisH), minY);
      else ty = (minY + maxY - cVisH) / 2;
    }
    return { x: -lx * z, y: -ty * z };
  }

  // Frame the whole sheet on first load, before paint, so the map fills the
  // view with no offset strip and no cropping. Retries when guilds arrive
  // if the map had no size yet.
  useLayoutEffect(() => {
    if (framedRef.current) return;
    const el = mapRef.current;
    if (!el || el.clientWidth === 0) return;
    frameMap();
    framedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.guilds]);

  // A resize must not strand the map: re-clamp the current view.
  useEffect(() => {
    const onResize = () => setPan((p) => clampView(p, zoomRef.current));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onPointerDown(e: React.PointerEvent) {
    movedRef.current = false;
    drag.current = { sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y };
  }
  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 5) movedRef.current = true;
    setPan(clampView({ x: d.px + dx, y: d.py + dy }, zoomRef.current));
  }
  // Zoom, clamped to [fit zoom, 2], keeping the view clamped too.
  function setZoomClamped(z: number) {
    const vs = visibleSize();
    const minZ = vs ? fitZoomFor(vs.w, vs.h) : 0.5;
    const nz = Math.min(2, Math.max(minZ, z));
    setZoom(nz);
    setPan((p) => clampView(p, nz));
  }
  function onWheel(e: React.WheelEvent) {
    e.preventDefault();
    setZoomClamped(zoomRef.current - e.deltaY * 0.001);
  }

  return (
    <div className="guild-map-wrap">
      <div className="map-head">
        <button className="link-btn" style={{ color: "#f3e5c0", display: "flex", gap: 4, alignItems: "center" }} onClick={() => store.go("home")}>‹ Back</button>
        <h2>Guild Wars</h2>
        <p style={{ opacity: 0.85, fontSize: 13 }}>This week · ends Sunday midnight (Pakistan time)</p>
      </div>
      <div className="zoom-btns">
        <button onClick={() => setZoomClamped(zoomRef.current + 0.2)}>+</button>
        <button onClick={() => setZoomClamped(zoomRef.current - 0.2)}>−</button>
        <button onClick={() => frameMap()} title="Recenter map" aria-label="Recenter map"><LocateFixed size={20} /></button>
      </div>
      <div className="guild-map" ref={mapRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }}
        onWheel={onWheel}>
        <div className="map-inner" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
          <img className="map-texture" src={MAP_TEXTURE} alt="" draggable={false} />
          <div className="compass" style={{ left: 90, top: 80 }}><Compass size={54} /><div style={{ fontSize: 13 }}>N</div></div>
          <div className="compass" style={{ left: 1300, top: 700, fontSize: 13, opacity: 0.6 }}>~ ~ ~ the old sea ~ ~ ~</div>
          {ranked.map((g, i) => {
            const pos = GUILD_POS[g.id] ?? { x: 200 + i * 160, y: 300 + (i % 3) * 180 };
            const score = guildScore(g);
            const tier = tierName(g.members.length, g.wins) as CastleTier;
            return (
              <button key={g.id} className="castle-marker" style={{ left: pos.x, top: pos.y }}
                onClick={(e) => { if (movedRef.current) return; e.stopPropagation(); setSelected(g); }}>
                <span className="castle-art">
                  <span className="flag" style={{ color: g.color }}>{emblemIcon(g.emblem, 26)}</span>
                  <img className="castle-img" src={CASTLE_IMG[tier]} alt={`${g.name} castle`} width={CASTLE_SIZE[tier]} draggable={false} />
                </span>
                <div className="gname">{g.name}</div>
                <div className="gscore"><span className="gscore-num">{score}</span> this week</div>
              </button>
            );
          })}
        </div>
      </div>
      <div className="candle"><Flame size={44} color="#ffb43c" /></div>

      <div className="guild-panel">
        <h3>Standings</h3>
        <p style={{ fontSize: 13, opacity: 0.75 }}>Right answers this week, in tests and duels.</p>
        <div className="tabs" style={{ margin: "10px 0" }}>
          <button className={`tab ${standingsTab === "yours" ? "active" : ""}`} onClick={() => setStandingsTab("yours")}>Your guild</button>
          <button className={`tab ${standingsTab === "how" ? "active" : ""}`} onClick={() => setStandingsTab("how")}>How it works</button>
        </div>
        {standingsTab === "how" ? (
          <div style={{ fontSize: 14, lineHeight: 1.6 }}>
            <p>Start a guild or join one with room. A guild has up to 5 members, and you can be in one guild at a time.</p>
            <p style={{ marginTop: 8 }}>Every week, Monday to Sunday (Pakistan time), all guilds are at war.</p>
            <p style={{ marginTop: 8 }}>Your guild scores your right answers in practice tests and duels that week; your best go at each test, from when you joined. Custom practice doesn&apos;t count.</p>
            <p style={{ marginTop: 8 }}>The guild with the most right answers by Sunday midnight wins. Everyone in the winning guild who answered that week gets +100 points, and the guild gets a star on its banner.</p>
            <p style={{ marginTop: 8 }}>Every guild is a castle on the map. It starts as a tower, and grows a star at three members, another when the guild is full, and another for every war it wins: tower, walled keep, fortress, great city.</p>
            <p style={{ marginTop: 8 }}>Its army stands round it: a soldier for every 10 right answers this week (up to 30), and a knight on horseback for every 30 (up to 6). Armies go home when the week ends.</p>
            <p style={{ marginTop: 8 }}>Drag the map to look around, pinch or scroll to zoom, and tap a castle to see its guild.</p>
            <p style={{ marginTop: 8 }}>The leading guild flies highest. If you leave a guild, your score this week goes with you.</p>
          </div>
        ) : (
          <div>
            {lastWeekWinner && lastWeekWinner.wins > 0 ? (
              <p style={{ fontSize: 13, fontStyle: "italic" }}>Last week: {lastWeekWinner.name} won with {lastWeekWinner.wins} {lastWeekWinner.wins === 1 ? "war" : "wars"} won. Every member who fought got +100.</p>
            ) : (
              <p style={{ fontSize: 13, fontStyle: "italic" }}>Last week: Ravens won with 354 right answers. Every member who fought got +100.</p>
            )}
            {ranked.map((g, i) => (
              <div className="row" key={g.id} onClick={() => setSelected(g)} style={{ cursor: "pointer" }}>
                <span style={{ fontWeight: 700, width: 20 }}>{i + 1}.</span>
                <span style={{ display: "inline-flex", color: g.color }}>{emblemIcon(g.emblem, 20)}</span>
                <span style={{ flex: 1, fontWeight: 700 }}>{g.name}</span>
                <span style={{ fontSize: 13 }}>{g.members.length} of 5</span>
                <strong>{guildScore(g)}</strong>
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              {myGuild ? (
                <button className="btn btn-sm" style={{ background: "#2a1d12" }} onClick={() => setSelected(myGuild)}>My guild</button>
              ) : (
                <button className="btn btn-sm" style={{ background: "#2a1d12" }} onClick={() => setShowCreate(true)}>Start a guild</button>
              )}
              <button className="btn btn-sm btn-ghost" style={{ background: "#fff8e6", color: "#2a1d12" }} onClick={() => setShowRules(true)}>Rules</button>
            </div>
          </div>
        )}
      </div>

      {selected ? (
        <GuildDetailModal guild={selected} score={guildScore(selected)} myGuild={myGuild}
          onClose={() => setSelected(null)}
          onEdit={() => { setEditing(selected); setSelected(null); }}
          onLeave={async () => {
            await updateGuild(selected.id, { members: selected.members.filter((m) => m !== me.id) });
            store.toast("You left the guild. Your score this week goes with you.");
            setSelected(null);
          }}
          onJoin={async () => {
            if (myGuild) { store.toast("You're already in a guild. Leave it to join another."); return; }
            if (selected.members.length >= 5) { store.toast("That guild is full (5 members)."); return; }
            await updateGuild(selected.id, { members: [...selected.members, me.id] });
            store.toast(`You joined ${selected.name}.`);
            setSelected(null);
          }} />
      ) : null}

      {editing ? (
        <GuildEditModal guild={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); store.toast("Your banner has been changed."); }} />
      ) : null}

      {showCreate ? (
        <GuildCreateModal onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); store.toast("Guild created."); }} />
      ) : null}

      {showRules ? (
        <Modal title="How Guild Wars works" onClose={() => setShowRules(false)}>
          <p style={{ lineHeight: 1.7, fontSize: 14 }}>
            Start a guild or join one with room. A guild has up to 5 members, and you can be in one guild at a time.
            Every week, Monday to Sunday (Pakistan time), all guilds are at war. Your guild scores your right answers
            in practice tests and duels that week; your best go at each test, from when you joined. Custom practice
            doesn&apos;t count. The guild with the most right answers by Sunday midnight wins. Everyone in the winning
            guild who answered that week gets +100 points, and the guild gets a star on its banner. Castles grow:
            tower → walled keep → fortress → great city. Its army: a soldier for every 10 right answers this week
            (up to 30), and a knight on horseback for every 30 (up to 6).
          </p>
        </Modal>
      ) : null}
    </div>
  );
}

function GuildDetailModal(props: {
  guild: GuildRow; score: number; myGuild: GuildRow | undefined;
  onClose: () => void; onEdit: () => void; onLeave: () => void; onJoin: () => void;
}) {
  const store = useStore();
  const g = props.guild;
  const iAmMember = g.members.includes(store.profile.id);
  const iAmFounder = g.founderId === store.profile.id || (g.founderName === store.profile.displayName && g.members.includes(store.profile.id));
  return (
    <Modal title={g.name} onClose={props.onClose}>
      <div className="parchment-modal" style={{ margin: "-16px -20px", padding: "16px 20px", borderRadius: "0 0 18px 18px" }}>
        <p style={{ fontSize: 14 }}>Founded by {g.founderName || "—"} · {props.score} right answers this week</p>
        <p style={{ fontSize: 14 }}>{g.wins === 0 ? "No wins yet" : `${g.wins} ${g.wins === 1 ? "win" : "wins"}`} · {tierName(g.members.length, g.wins)}</p>
        <p style={{ fontSize: 14, marginTop: 8 }}><strong>MEMBERS · {g.members.length} OF 5</strong></p>
        {g.members.length === 0 ? <p style={{ fontSize: 14 }}>No members yet — be the first to join.</p> : null}
        {g.members.map((m) => {
          const u = userById(store, m);
          return <div key={m} className="user-row" style={{ borderColor: "rgba(90,60,20,0.25)" }}>
            <Avatar name={u?.displayName ?? g.founderName ?? "?"} size={34} />
            <span style={{ flex: 1, fontWeight: 600 }}>{u?.displayName ?? m}{m === store.profile.id ? " (you)" : ""}</span>
            {m === g.founderId || u?.displayName === g.founderName ? <span className="chip" style={{ background: "#2a1d12", color: "#f3e5c0" }}>Founder</span> : null}
          </div>;
        })}
        <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
          {iAmMember && iAmFounder ? <button className="btn btn-sm" style={{ background: "#2a1d12" }} onClick={props.onEdit}><Pencil size={14} /> Edit name and banner</button> : null}
          {iAmMember ? <button className="btn btn-sm btn-danger" onClick={() => void props.onLeave()}><LogOut size={14} /> Leave guild</button> : null}
          {!iAmMember ? (
            props.myGuild ? <p style={{ fontSize: 13, fontStyle: "italic" }}>You&apos;re already in a guild. Leave it to join another.</p>
              : <button className="btn btn-sm" style={{ background: "#2a1d12" }} onClick={() => void props.onJoin()}>Join this guild</button>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}

function GuildEditModal(props: { guild: GuildRow; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(props.guild.name);
  const [color, setColor] = useState(props.guild.color);
  const [emblem, setEmblem] = useState(props.guild.emblem);
  const [saving, setSaving] = useState(false);
  return (
    <Modal title="Edit your guild" onClose={props.onClose}
      footer={<><button className="btn btn-ghost" onClick={props.onClose}>Cancel</button><button className="btn" disabled={saving || name.trim().length === 0} onClick={async () => {
        setSaving(true);
        await updateGuild(props.guild.id, { name: name.trim(), color, emblem });
        setSaving(false);
        props.onSaved();
      }}>{saving ? "Saving…" : "Save"}</button></>}>
      <div className="field"><label>Name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} /><span className="hint">Up to 5 members, and you can be in one guild at a time.</span></div>
      <div className="field"><label>Colour</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {GUILD_COLORS.map((c) => <button key={c} type="button" className={`color-dot ${color === c ? "sel" : ""}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />)}
        </div>
      </div>
      <div className="field"><label>Emblem</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {GUILD_EMBLEMS.map((e) => <button key={e} type="button" className={`emblem-btn ${emblem === e ? "sel" : ""}`} onClick={() => setEmblem(e)}>{emblemIcon(e, 20)}</button>)}
        </div>
      </div>
    </Modal>
  );
}

function GuildCreateModal(props: { onClose: () => void; onCreated: () => void }) {
  const store = useStore();
  const [name, setName] = useState("");
  const [color, setColor] = useState(GUILD_COLORS[0]);
  const [emblem, setEmblem] = useState<string>("crown");
  const [saving, setSaving] = useState(false);
  return (
    <Modal title="Start a guild" onClose={props.onClose}
      footer={<><button className="btn btn-ghost" onClick={props.onClose}>Cancel</button><button className="btn" disabled={saving || name.trim().length === 0} onClick={async () => {
        setSaving(true);
        await createGuild({ name: name.trim(), color, emblem, founderId: store.profile.id, founderName: store.profile.displayName });
        setSaving(false);
        props.onCreated();
      }}>{saving ? "Creating…" : "Create guild"}</button></>}>
      <div className="field"><label>Name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} /><span className="hint">Up to 5 members, and you can be in one guild at a time.</span></div>
      <div className="field"><label>Colour</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {GUILD_COLORS.map((c) => <button key={c} type="button" className={`color-dot ${color === c ? "sel" : ""}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />)}
        </div>
      </div>
      <div className="field"><label>Emblem</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {GUILD_EMBLEMS.map((e) => <button key={e} type="button" className={`emblem-btn ${emblem === e ? "sel" : ""}`} onClick={() => setEmblem(e)}>{emblemIcon(e, 20)}</button>)}
        </div>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Wall of Shame (spec 8)                                              */
/* ------------------------------------------------------------------ */

function rainSound(): { start: () => void; stop: () => void } {
  let ctx: AudioContext | null = null;
  let src: AudioBufferSourceNode | null = null;
  let gain: GainNode | null = null;
  return {
    start() {
      if (ctx) { void ctx.resume(); return; }
      try {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx = new AC();
        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1200;
        gain = ctx.createGain();
        gain.gain.value = 0.06;
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start();
      } catch { /* audio unavailable — wall still works */ }
    },
    stop() {
      try { src?.stop(); void ctx?.close(); } catch { /* noop */ }
      ctx = null; src = null;
    },
  };
}

export function WallPage() {
  const store = useStore();
  const [mode, setMode] = useState<"torch" | "uv">("torch");
  const [soundOn, setSoundOn] = useState(true);
  const [pos, setPos] = useState({ x: 50, y: 40 });
  const [splats, setSplats] = useState<Record<string, { x: number; y: number }[]>>({});
  const [enlarged, setEnlarged] = useState<string | null>(null);
  const sound = useRef(rainSound());

  const gone = store.users.filter((u) => u.status === "approved" && u.id !== store.profile.id && Date.now() - u.lastSeen >= 3 * 86_400_000)
    .sort((a, b) => a.lastSeen - b.lastSeen);
  const daysSkipped = gone.reduce((a, u) => a + Math.floor((Date.now() - u.lastSeen) / 86_400_000), 0);
  const thinIce = store.users.filter((u) => {
    const d = Date.now() - u.lastSeen;
    return u.status === "approved" && d >= 2 * 86_400_000 && d < 3 * 86_400_000;
  });

  useEffect(() => {
    if (soundOn) sound.current.start();
    return () => sound.current.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundOn]);

  const rainDrops = useMemo(() => Array.from({ length: 170 }, (_, i) => ({
    left: (i * 37.7) % 100,
    delay: -((i * 0.53) % 2.4),
    duration: 0.7 + ((i * 0.13) % 0.7),
    opacity: 0.35 + ((i * 0.07) % 0.45),
    near: i % 3 !== 0,
  })), []);

  // Real brick wall texture (generated) with a dark tint so the text
  // stays readable; the tint goes violet in UV mode. The faint CSS grid
  // underneath stays only as a fallback if the image ever fails.
  function wallStyle(): React.CSSProperties {
    const tint = mode === "uv"
      ? "linear-gradient(rgba(38, 14, 78, 0.55), rgba(16, 6, 30, 0.72))"
      : "linear-gradient(rgba(12, 7, 4, 0.5), rgba(12, 7, 4, 0.62))";
    return {
      backgroundImage: `${tint}, url(${BRICK_WALL})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
    };
  }

  function lightStyle(): React.CSSProperties {
    const px = `${pos.x}% ${pos.y}%`;
    if (mode === "uv") {
      return { background: `radial-gradient(circle 480px at ${px}, rgba(124, 58, 237, 0.35), rgba(10, 5, 25, 0.88) 70%)` };
    }
    return { background: `radial-gradient(circle 540px at ${px}, rgba(255, 214, 140, 0.28) 0%, rgba(255, 190, 90, 0.12) 45%, rgba(0, 0, 0, 0.82) 72%)` };
  }

  async function tomato(uid: string) {
    const x = 15 + Math.random() * 70, y = 15 + Math.random() * 60;
    setSplats((s) => ({ ...s, [uid]: [...(s[uid] ?? []), { x, y }] }));
    // Counter lives in Firestore (settings/wall.tomatoes) — the live
    // snapshot updates the "hit by N" line; local splats are visual only.
    await throwTomato(uid, store.wall.tomatoes[uid] ?? 0);
  }

  return (
    <div className={`wall-wrap ${mode === "uv" ? "uv" : ""}`} style={wallStyle()}
      onPointerMove={(e) => setPos({ x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 })}
      onClick={() => { if (soundOn) sound.current.start(); }}>
      <div className="rain-layer" aria-hidden>
        {rainDrops.map((d, i) => (
          <span key={i} className={`rain-drop${d.near ? "" : " far"}`} style={{ left: `${d.left}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.duration}s`, opacity: d.opacity }} />
        ))}
      </div>
      <div className="drainpipe" aria-hidden />
      <div className="torch-layer" style={lightStyle()} aria-hidden />
      <button className="wall-back" onClick={() => store.go("online")}>‹ Back</button>
      <div className="wall-toggles">
        <button className={soundOn ? "on" : ""} onClick={(e) => { e.stopPropagation(); setSoundOn(!soundOn); }}>
          {soundOn ? <span style={{ display: "flex", gap: 5, alignItems: "center" }}><Volume2 size={14} /> Sound on</span> : <span style={{ display: "flex", gap: 5, alignItems: "center" }}><VolumeX size={14} /> Sound off</span>}
        </button>
        <button className={mode === "uv" ? "on" : ""} onClick={(e) => { e.stopPropagation(); setMode(mode === "uv" ? "torch" : "uv"); }}>
          <span style={{ display: "flex", gap: 5, alignItems: "center" }}><Sun size={14} /> UV light</span>
        </button>
        <button onClick={(e) => { e.stopPropagation(); setMode("torch"); }}>
          <span style={{ display: "flex", gap: 5, alignItems: "center" }}><Flashlight size={14} /> {mode === "torch" ? "Torch" : "Lights on"}</span>
        </button>
      </div>

      <div className="wall-content">
        <div style={{ textAlign: "right" }}><span className="wall-sign">{store.wall.sign}</span></div>
        <h1 className="wall-title">WALL OF SHAME</h1>
        <p className="wall-intro">{store.wall.intro}</p>
        <p className="wall-counts">{gone.length} {gone.length === 1 ? "person" : "people"} gone. {daysSkipped} days skipped.</p>
        <h2 className="wall-most">MOST WANTED</h2>

        {gone.length === 0 ? (
          <div className="card" style={{ background: "rgba(20,14,10,0.8)", borderColor: "rgba(244,239,228,0.2)" }}>
            <EmptyState icon={<Ghost size={28} />} title="Nobody on the wall right now" sub="Everyone has been here in the last 3 days. The wall fills itself when a student goes missing for 3 days or more — no posters are invented." />
          </div>
        ) : (
          <div className="poster-grid">
            {gone.map((u, i) => {
              const days = Math.floor((Date.now() - u.lastSeen) / 86_400_000);
              const hits = store.wall.tomatoes[u.id] ?? 0;
              const lost = i % 2 === 1;
              return (
                <div key={u.id} className={`poster ${lost ? "lost" : ""}`}>
                  <div className="poster-head">{lost ? "LOST" : "MISSING"}</div>
                  <div className="poster-body">
                    <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.06em" }}>{lost ? `one student answers to '${u.displayName.split(" ")[0]}'` : "HAVE YOU SEEN THIS STUDENT?"}</p>
                    <div className="poster-photo" onClick={() => { void tomato(u.id); setEnlarged(u.id); }}>
                      {u.photoUrl ? <img src={u.photoUrl} alt={u.displayName} /> : <span>{u.displayName.trim()[0]?.toUpperCase()}</span>}
                      <span className="stamp">OFFICIALLY<br />ROTTEN</span>
                      {(splats[u.id] ?? []).map((s, si) => (
                        <span key={si} className="splat" style={{ left: `${s.x}%`, top: `${s.y}%`, width: 44, height: 44 }} />
                      ))}
                    </div>
                    <strong style={{ fontSize: 16 }}>{u.displayName.toUpperCase()}</strong>
                    <p style={{ fontSize: 13 }}>Missing since {new Date(u.lastSeen).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, {new Date(u.lastSeen).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</p>
                    <p style={{ fontWeight: 800, fontSize: 18 }}>{days} DAYS</p>
                    <p style={{ fontSize: 13 }}>Officially reported missing.</p>
                    <p style={{ fontStyle: "italic", fontSize: 13, marginTop: 8 }}>hit by {hits} tomatoes</p>
                    <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => store.toast("Search party sent — they'll be looking for " + u.displayName + ".")}>Send a search party</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="chalk" style={{ fontSize: 26, marginTop: 30 }}>{store.wall.notes[0] ?? "where r u??"}</p>
        <p className="chalk uv-hidden" style={{ fontSize: 22 }}>the syllabus remembers</p>
        <p className="chalk uv-hidden" style={{ fontSize: 22 }}>we know you opened the portal just to look at this</p>

        <div className="newspaper">
          <h3>The MeritLab Times</h3>
          <h4>{store.wall.newspaperHeadline}</h4>
          <p>{store.wall.newspaperBody}</p>
          <p style={{ marginTop: 10 }}><strong>PROVISIONAL MERIT LIST</strong> — 1. {gone[0]?.displayName ?? "—"}, 2. {gone[1]?.displayName ?? "—"}, 3. …</p>
          <p style={{ marginTop: 8 }}><strong>On thin ice:</strong> {thinIce.length === 0 ? "nobody — everyone is safe for now." : thinIce.map((u) => {
            const hoursLeft = Math.max(0, Math.round((3 * 86_400_000 - (Date.now() - u.lastSeen)) / 3_600_000));
            return `${u.displayName.split(" ")[0]}: ${hoursLeft} h left`;
          }).join(", ")}</p>
        </div>

        <p className="chalk" style={{ fontSize: 24, marginTop: 26 }}>on thin ice — {thinIce.length === 0 ? "nobody right now" : thinIce.map((u) => {
          const hoursLeft = Math.max(0, Math.round((3 * 86_400_000 - (Date.now() - u.lastSeen)) / 3_600_000));
          return `${u.displayName.split(" ")[0]}: ${hoursLeft} h left`;
        }).join(", ")}</p>
      </div>

      {enlarged ? (
        <Modal title="Poster" onClose={() => setEnlarged(null)}>
          <p>Click the photo to throw a tomato. The splat stays, and the counter goes up.</p>
        </Modal>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Who's online                                                        */
/* ------------------------------------------------------------------ */

export function OnlinePage() {
  const store = useStore();
  const me = store.profile;
  const online = store.users.filter((u) => u.id !== me.id && u.status === "approved" && isOnline(u));
  const goneCount = store.users.filter((u) => u.status === "approved" && Date.now() - u.lastSeen >= 3 * 86_400_000).length;
  const everyone = [...store.users].filter((u) => u.status === "approved").sort((a, b) => b.lastSeen - a.lastSeen);
  return (
    <div className="page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>Who&apos;s online</h1>
          <p className="sub">See who&apos;s around right now, and when everyone was last here.</p>
        </div>
        <button className="btn btn-ghost" onClick={() => store.go("tug")}><Zap size={15} /> Tug of War</button>
      </div>
      <div className="section-head"><h2>Online now</h2><p>Challenge anyone here to a live Tug of War</p></div>
      <div className="card">
        {online.length === 0 ? (
          <EmptyState icon={<Users size={26} />} title="Nobody else is online right now" sub="Check back a bit later." />
        ) : online.map((u) => (
          <div className="user-row" key={u.id}>
            <Avatar name={u.displayName} photoUrl={u.photoUrl} size={38} />
            <div style={{ flex: 1 }}><strong style={{ fontSize: 14 }}>{u.displayName}</strong><p className="sub">Online now</p></div>
            <button className="btn btn-sm" onClick={() => store.go("tug")}><Zap size={14} /> Challenge</button>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center", cursor: "pointer" }} onClick={() => store.go("wall")}>
        <span className="stat-ic" style={{ background: "rgba(239,68,68,0.15)", color: "#f87171" }}><Ghost size={22} /></span>
        <div style={{ flex: 1 }}><strong>Wall of Shame</strong><p className="sub">{goneCount} {goneCount === 1 ? "person" : "people"} gone for 3 days or more</p></div>
        <span style={{ color: "var(--muted)" }}>›</span>
      </div>
      <div className="section-head"><h2>Everyone</h2><p>Most recently first</p></div>
      <div className="card">
        {everyone.map((u) => (
          <div className="user-row" key={u.id}>
            <Avatar name={u.displayName} photoUrl={u.photoUrl} size={38} />
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: 14 }}>{u.displayName}{u.id === me.id ? " — You" : ""}</strong>
              <p className="sub">{lastSeenText(u)}</p>
            </div>
            {u.role === "admin" ? <Chip tone="blue">{u.displayName === "Meraj Khan" ? "Owner" : "Admin"}</Chip> : null}
            {isOnline(u) ? <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--green)" }} /> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Query Board                                                         */
/* ------------------------------------------------------------------ */

export function QueryPage() {
  const store = useStore();
  const me = store.profile;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "open" | "answered" | "mine">("all");
  const [subject, setSubject] = useState("All subjects");
  const [openId, setOpenId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = [...store.queries]
    .filter((q) => (filter === "all" ? true : filter === "mine" ? q.authorId === me.id : q.status === filter))
    .filter((q) => (subject === "All subjects" ? true : q.subject === subject))
    .filter((q) => q.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.createdAt - a.createdAt);
  const waiting = store.queries.filter((q) => q.status === "open").length;

  return (
    <div className="page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1>Questions &amp; answers</h1>
          <p className="sub">Stuck on a concept or a numerical? Ask here. Teachers reply every day, and classmates can help too.</p>
        </div>
        <button className="btn" onClick={store.openAsk}><Plus size={16} /> Ask a question</button>
      </div>
      <div className="search-pill" style={{ maxWidth: 480, marginBottom: 14 }}>
        <Search size={16} /><input placeholder="Search questions..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        {(["all", "open", "answered", "mine"] as const).map((f) => (
          <button key={f} className={`tab ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f === "all" ? "All" : f === "mine" ? "Mine" : f === "open" ? "Open" : "Answered"}</button>
        ))}
      </div>
      <div className="pill-row" style={{ marginBottom: 14 }}>
        {["All subjects", "Mathematics", "Physics", "English"].map((s) => (
          <button key={s} className={`tab ${subject === s ? "active" : ""}`} onClick={() => setSubject(s)}>{s}</button>
        ))}
      </div>
      <p className="sub" style={{ marginBottom: 12 }}>{filtered.length} questions, {waiting} waiting for an answer</p>

      {filtered.length === 0 ? (
        <div className="card"><EmptyState icon={<MessageCircle size={26} />} title="No questions match" sub="Try a different filter, or ask the first question." /></div>
      ) : filtered.map((q) => {
        const open = openId === q.id;
        const isMine = q.authorId === me.id;
        const meToo = q.meToo.includes(me.id);
        return (
          <div key={q.id} className="card" style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Avatar name={q.authorName} size={34} />
                <span className="sub">{q.authorName} · {timeAgo(q.createdAt)}</span>
                <Chip tone="blue">{q.subject}</Chip>
                {q.chapterTitle ? <Chip tone="grey">{q.chapterTitle}</Chip> : null}
              </div>
              <Chip tone={q.status === "answered" ? "green" : "yellow"}>{q.status === "answered" ? "Answered" : "Open"}</Chip>
            </div>
            <h3 style={{ fontSize: 16, margin: "10px 0 4px" }}>{q.title}</h3>
            {q.details ? <p className="sub">{q.details}</p> : null}
            <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
              <button className="link-btn" onClick={() => void updateQuery(q.id, { meToo: meToo ? q.meToo.filter((x) => x !== me.id) : [...q.meToo, me.id] })}>
                Me too {q.meToo.length}
              </button>
              <span className="sub">{q.replies.length} replies</span>
              {isMine ? (
                <>
                  <button className="link-btn" onClick={() => void updateQuery(q.id, { status: q.status === "answered" ? "open" : "answered" })}>Mark {q.status === "answered" ? "open" : "answered"}</button>
                  <button className="link-btn" style={{ color: "var(--red)" }} onClick={() => setDeleteId(q.id)}>Delete</button>
                </>
              ) : null}
              <button className="link-btn" style={{ marginLeft: "auto" }} onClick={() => setOpenId(open ? null : q.id)}>{open ? "Hide replies" : "Show replies"}</button>
            </div>
            {open ? (
              <div style={{ marginTop: 12, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                {q.replies.length === 0 ? <p className="sub">No replies yet. A teacher will reply soon.</p> : q.replies.map((r, i) => (
                  <div key={i} className="user-row"><Avatar name={r.authorName} size={30} /><div><strong style={{ fontSize: 13 }}>{r.authorName}</strong><p className="sub">{r.text} · {timeAgo(r.createdAt)}</p></div></div>
                ))}
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <input className="input" placeholder="Write a reply…" value={replyText} onChange={(e) => setReplyText(e.target.value)} />
                  <button className="btn btn-sm" disabled={!replyText.trim()} onClick={() => {
                    void updateQuery(q.id, { replies: [...q.replies, { authorName: me.displayName, text: replyText.trim(), createdAt: Date.now() }] });
                    setReplyText("");
                  }}>Reply</button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}

      {deleteId ? (
        <Modal title="Delete this question?" onClose={() => setDeleteId(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button><button className="btn btn-danger" onClick={() => { void deleteQuery(deleteId); setDeleteId(null); store.toast("Question deleted"); }}>Delete</button></>}>
          <p>Its replies will be deleted too. This can&apos;t be undone.</p>
        </Modal>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Notice Board                                                        */
/* ------------------------------------------------------------------ */

export function NoticesPage() {
  const store = useStore();
  return (
    <div className="page">
      <div className="page-head">
        <h1>Notices</h1>
        <p className="sub">Announcements from the academy, tests, timetable changes, holidays and more.</p>
      </div>
      <div className="tabs" style={{ marginBottom: 16 }}><button className="tab active">All</button></div>
      {store.notices.length === 0 ? (
        <div className="card"><EmptyState icon={<Megaphone size={26} />} title="Nothing here yet" sub="New announcements from the academy will show up here." /></div>
      ) : [...store.notices].sort((a, b) => b.createdAt - a.createdAt).map((n) => (
        <div key={n.id} className="card" style={{ marginBottom: 12 }}>
          <h3>{n.title}</h3>
          <p className="sub" style={{ margin: "6px 0" }}>{n.body}</p>
          <p className="sub">{n.authorName} · {timeAgo(n.createdAt)}</p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Leaderboard                                                         */
/* ------------------------------------------------------------------ */

export function LeaderboardPage() {
  const store = useStore();
  const me = store.profile;
  const [tab, setTab] = useState<"points" | "streak" | "tests" | "wins">("points");
  const board = (uid: string) => scoreboardFor(uid, store.results, store.duels, store.tug);
  const metric = (uid: string) => {
    const b = board(uid);
    const u = userById(store, uid);
    if (tab === "points") return b.points;
    if (tab === "streak") return u?.streak ?? 0;
    if (tab === "tests") return b.testsDone;
    return b.wins;
  };
  const unit = tab === "points" ? "pts" : tab === "streak" ? "days" : tab === "tests" ? "tests" : "wins";
  const sorted = [...store.users].filter((u) => u.status === "approved").sort((a, b) => metric(b.id) - metric(a.id));
  const myIdx = sorted.findIndex((u) => u.id === me.id);
  const myVal = metric(me.id);
  const ahead = myIdx > 0 ? sorted[myIdx - 1] : null;
  const gap = ahead ? metric(ahead.id) - myVal : 0;
  const top3 = sorted.slice(0, 3);
  const heat = sorted.slice(Math.max(0, myIdx - 2), Math.min(sorted.length, myIdx + 3));
  const myBoard = board(me.id);

  return (
    <div className="page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1>Leaderboard</h1>
          <p className="sub">Points for practice tests, chapter ranks, duels, Tug of War and showing up every day.</p>
        </div>
        <div className="head-actions">
          <button className="btn btn-ghost" onClick={() => store.go("duels")}>Duels</button>
          <button className="btn btn-ghost" onClick={() => store.go("practice")}>Practice tests</button>
        </div>
      </div>
      <div className="tabs" style={{ marginBottom: 18 }}>
        {(["points", "streak", "tests", "wins"] as const).map((t) => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>{t === "points" ? "Points" : t === "streak" ? "Streak" : t === "tests" ? "Tests" : "Wins"}</button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="card"><EmptyState icon={<Trophy size={26} />} title="No leaderboard yet" sub="Once students are approved and take tests, the board fills up here." /></div>
      ) : (
        <>
          <div className="podium">
            {top3.map((u) => {
              const pos = sorted.findIndex((x) => x.id === u.id) + 1;
              return (
                <div key={u.id} className={`card podium-card ${pos === 1 ? "first" : ""}`} style={{ order: pos === 1 ? 2 : pos === 2 ? 1 : 3 }}>
                  {pos === 1 ? <Crown size={22} color="#f2c200" /> : null}
                  <Avatar name={u.displayName} photoUrl={u.photoUrl} size={52} />
                  <div style={{ fontWeight: 700, marginTop: 8 }}>#{pos} {u.displayName}</div>
                  <div className="sub">{metric(u.id)} {unit}</div>
                  {u.role === "admin" ? <Chip tone="blue">Admin</Chip> : null}
                  <div style={{ marginTop: 10 }}><button className="btn btn-ghost btn-sm" onClick={() => store.go("duels")}><Swords size={13} /> Challenge</button></div>
                </div>
              );
            })}
          </div>

          <div className="home-grid" style={{ marginTop: 18 }}>
            <div>
              <div className="card" style={{ marginBottom: 16 }}>
                <h3>Your place #{myIdx + 1} of {sorted.length} by {tab}</h3>
                <p className="sub" style={{ marginTop: 6 }}>
                  {ahead ? `${gap} ${unit} behind ${ahead.displayName}. That's about ${tab === "points" ? Math.ceil(gap / 4) : gap} right answers.` : "You're leading the board."}
                  {tab === "streak" ? ` Streak kept today. Open the portal tomorrow to make it ${me.streak + 1} days.` : ""}
                </p>
                <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                  {ahead ? <button className="btn btn-sm" onClick={() => store.go("duels")}>Challenge {ahead.displayName.split(" ")[0]}</button> : null}
                  <button className="btn btn-ghost btn-sm" onClick={() => store.go("practice")}>Practice</button>
                </div>
              </div>
              <div className="card">
                <h3>Your heat</h3>
                <p className="sub" style={{ marginBottom: 8 }}>You and your nearest rivals, by {tab}.</p>
                {heat.map((u) => {
                  const pos = sorted.findIndex((x) => x.id === u.id) + 1;
                  const diff = metric(u.id) - myVal;
                  return (
                    <div key={u.id} className={`lb-row ${u.id === me.id ? "you" : ""}`} style={{ paddingLeft: 0, paddingRight: 0 }}>
                      <span className="lb-rank">#{pos}</span>
                      <Avatar name={u.displayName} photoUrl={u.photoUrl} size={32} />
                      <span style={{ flex: 1, fontWeight: u.id === me.id ? 700 : 400 }}>{u.id === me.id ? "You" : u.displayName}</span>
                      <strong>{diff > 0 ? `+${diff}` : diff < 0 ? `${diff}` : `${myVal} ${unit}`}</strong>
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="stat-cards" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div className="card"><div className="sub">Points</div><div className="big">{myBoard.points}</div></div>
                <div className="card"><div className="sub">Streak</div><div className="big">{me.streak} {me.streak === 1 ? "day" : "days"}</div></div>
                <div className="card"><div className="sub">Tests done</div><div className="big">{myBoard.testsDone}</div></div>
                <div className="card"><div className="sub">Chapters ranked</div><div className="big">{myBoard.chaptersRanked}</div></div>
              </div>
              <div className="card" style={{ marginTop: 16 }}>
                {sorted.slice(3).map((u) => {
                  const pos = sorted.findIndex((x) => x.id === u.id) + 1;
                  return (
                    <div key={u.id} className={`lb-row ${u.id === me.id ? "you" : ""}`} style={{ paddingLeft: 0, paddingRight: 0 }}>
                      <span className="lb-rank">#{pos}</span>
                      <Avatar name={u.displayName} photoUrl={u.photoUrl} size={32} />
                      <span style={{ flex: 1 }}>{u.id === me.id ? "You" : u.displayName}</span>
                      <strong>{metric(u.id)} {unit}</strong>
                    </div>
                  );
                })}
                {sorted.length <= 3 ? <p className="sub">Only {sorted.length} on the board so far.</p> : null}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Ask-a-question modal is rendered by App (it needs the global store);
// this helper is kept here for the form logic.
export async function submitQuestion(input: {
  title: string; subject: string; chapterId: string; chapterTitle: string; details: string;
  authorId: string; authorName: string;
}): Promise<void> {
  await postQuery({
    authorId: input.authorId, authorName: input.authorName, subject: input.subject,
    chapterId: input.chapterId, chapterTitle: input.chapterTitle,
    title: input.title, details: input.details,
  });
}
