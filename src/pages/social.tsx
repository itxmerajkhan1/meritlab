// Guild Wars, Wall of Shame, Who's online, Query Board, Notices,
// Leaderboard.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Ghost, Megaphone, Trophy, Swords, Zap, Users, Search,
  MessageCircle, Plus, Volume2, VolumeX, Sun, Flashlight,
  Crown, Pencil, LogOut, Star, Moon, Flame, Castle, Flag, Skull,
  ClipboardList, Award, ChevronLeft, ChevronUp, ChevronDown, Minus, X,
} from "lucide-react";
import {
  scoreboardFor, lastSeenText, isOnline, timeAgo, createGuild, updateGuild,
  guildWeek, weeklyRightAnswers,
  throwTomato, postQuery, updateQuery, rankName,
  deleteQuery, type GuildRow,
} from "../firebase";
import { useStore, userById } from "../store";
import { Avatar, Chip, EmptyState, Modal, RoleBadge, TitleBadge } from "../ui";
import { GUILD_COLORS, GUILD_EMBLEMS, DEFAULT_WALL } from "../data";
import { CASTLE_IMG, CASTLE_SIZE, type CastleTier } from "../castleImages";
import { MAP_TEXTURE } from "../mapTexture";
import { BRICK_WALL } from "../brickWall";

/* ------------------------------------------------------------------ */
/* Guild Wars — full-screen war-room table: parchment map on dark     */
/* wood, castles per guild, standings scroll pinned right. Weekly     */
/* score = right answers Mon–Sun (PKT) in tests + duels (duel goes   */
/* save non-practice results, so results alone count both once).     */
/* Rollover/+100 awards live in firebase.ts (settleGuildWeek).        */
/* ------------------------------------------------------------------ */

const GUILD_POS: Record<string, { x: number; y: number }> = {
  ilmora: { x: 1180, y: 200 },
  "nasi-party": { x: 420, y: 300 },
  "zenith-reign": { x: 760, y: 215 },
  lightanfors: { x: 990, y: 500 },
  ravens: { x: 300, y: 640 },
  rajputana: { x: 640, y: 715 },
  "ujala-ali": { x: 1090, y: 660 },
};
// Deterministic castle slots for guilds without a fixed home.
const CASTLE_SLOTS = [
  { x: 240, y: 240 }, { x: 560, y: 180 }, { x: 900, y: 300 }, { x: 1300, y: 420 },
  { x: 200, y: 470 }, { x: 520, y: 520 }, { x: 820, y: 610 }, { x: 1240, y: 800 },
  { x: 380, y: 850 }, { x: 700, y: 880 }, { x: 1020, y: 860 }, { x: 1400, y: 220 },
  { x: 1400, y: 640 }, { x: 120, y: 800 },
];
function castlePositions(guilds: GuildRow[]): Map<string, { x: number; y: number }> {
  const used = new Set<number>();
  const out = new Map<string, { x: number; y: number }>();
  for (const g of guilds) {
    if (GUILD_POS[g.id]) { out.set(g.id, GUILD_POS[g.id]); continue; }
    let h = 0;
    for (let i = 0; i < g.id.length; i++) h = (h * 31 + g.id.charCodeAt(i)) >>> 0;
    let idx = h % CASTLE_SLOTS.length;
    while (used.has(idx)) idx = (idx + 1) % CASTLE_SLOTS.length;
    used.add(idx);
    out.set(g.id, CASTLE_SLOTS[idx]);
  }
  return out;
}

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
function tierName(members: number, wins: number): CastleTier {
  if (wins >= 3) return "great city";
  if (wins >= 2) return "fortress";
  if (wins >= 1 || members >= 3) return "walled keep";
  return "tower";
}
function GuildShield(props: { guild: GuildRow; size?: number }) {
  const size = props.size ?? 34;
  return (
    <span className="gw-shield" style={{ width: size, height: size * 1.12, background: props.guild.color }}
      aria-hidden>
      {emblemIcon(props.guild.emblem, Math.round(size * 0.58))}
    </span>
  );
}

const MAP_W = 1600;
const MAP_H = 1000;

export function GuildsPage() {
  const store = useStore();
  const me = store.profile;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<GuildRow | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [rolled, setRolled] = useState(false);
  // View: pan offset (px, from centered sheet) + zoom multiplier of fit.
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(0.6);
  const [dragging, setDragging] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragStart = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const pinchStart = useRef<{ dist: number; zoom: number } | null>(null);
  const movedRef = useRef(false);

  const week = useMemo(() => guildWeek(), []);
  const weeklyRight = useMemo(
    () => weeklyRightAnswers(store.results, week.start, week.end),
    [store.results, week],
  );
  const guildScore = (g: GuildRow) => g.members.reduce((a, m) => a + (weeklyRight.get(m) ?? 0), 0);
  const ranked = [...store.guilds].sort((a, b) => guildScore(b) - guildScore(a) || a.name.localeCompare(b.name));
  const myGuild = store.guilds.find((g) => g.members.includes(me.id));
  const selected = store.guilds.find((g) => g.id === selectedId) ?? null;
  const positions = useMemo(() => castlePositions(store.guilds), [store.guilds]);
  const lastWeek = store.guildWar;
  const leaderScore = ranked.length ? guildScore(ranked[0]) : 0;
  const secondScore = ranked.length > 1 ? guildScore(ranked[1]) : 0;

  // Week label + countdown: "14–20 Dec · ends in 3 days"
  const sunday = new Date(week.monday);
  sunday.setDate(week.monday.getDate() + 6);
  const monFmt = (d: Date) => d.toLocaleDateString("en-GB", { month: "short" });
  const weekLabel = week.monday.getMonth() === sunday.getMonth()
    ? `${week.monday.getDate()}–${sunday.getDate()} ${monFmt(sunday)}`
    : `${week.monday.getDate()} ${monFmt(week.monday)} – ${sunday.getDate()} ${monFmt(sunday)}`;
  const daysLeft = Math.ceil((week.end - Date.now()) / 86_400_000);
  const endsText = daysLeft <= 0 ? "ends today" : daysLeft === 1 ? "ends tomorrow" : `ends in ${daysLeft} days`;

  // Fit = whole parchment sheet visible on the table with wood around it.
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (w > 0 && h > 0) {
        if (w > 760) {
          setFit(Math.min((w - 150) / MAP_W, (h - 116) / MAP_H));
        } else {
          // Phones: sheet fills the height and slides sideways —
          // drag to pan, + / − to zoom (contain would shrink it away).
          setFit(Math.max((w - 28) / MAP_W, ((h - 150) / MAP_H) * 0.92));
        }
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const clampPan = (p: { x: number; y: number }, z: number) => {
    const el = wrapRef.current;
    if (!el) return p;
    // Free pan, but keep a good part of the sheet on the table.
    const maxX = Math.max(120, (MAP_W * fit * z) / 2 - 80);
    const maxY = Math.max(120, (MAP_H * fit * z) / 2 - 60);
    return {
      x: Math.min(maxX, Math.max(-maxX, p.x)),
      y: Math.min(maxY, Math.max(-maxY, p.y)),
    };
  };
  const zoomBy = (factor: number) => {
    setZoom((z) => {
      const nz = Math.min(2.8, Math.max(0.5, z * factor));
      setPan((p) => clampPan(p, nz));
      return nz;
    });
  };

  function onPointerDown(e: React.PointerEvent) {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      movedRef.current = false;
      dragStart.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
      setDragging(true);
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchStart.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom };
      dragStart.current = null;
      movedRef.current = true;
    }
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinchStart.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchStart.current.dist > 0) {
        const nz = Math.min(2.8, Math.max(0.5, pinchStart.current.zoom * (dist / pinchStart.current.dist)));
        setZoom(nz);
        setPan((p) => clampPan(p, nz));
      }
      return;
    }
    const d = dragStart.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) movedRef.current = true;
    setPan(clampPan({ x: d.px + dx, y: d.py + dy }, zoom));
  }
  function onPointerUp(e: React.PointerEvent) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
    if (pointers.current.size === 0) { dragStart.current = null; setDragging(false); }
  }
  function onWheel(e: React.WheelEvent) {
    zoomBy(Math.exp(-e.deltaY * 0.0012));
  }

  const scale = fit * zoom;

  return (
    <div className="guild-map-wrap" ref={wrapRef}>
      {/* War-room table props */}
      <div className="gw-inkwell" aria-hidden><span className="gw-inkwell-neck" /></div>
      <div className="gw-candle-glow gw-candle-left" aria-hidden />
      <div className="gw-candle-glow gw-candle-right" aria-hidden />
      <div className="gw-vignette" aria-hidden />

      <div className="guild-map" onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onWheel={onWheel}>
        <div className={`map-sheet ${dragging ? "dragging" : ""}`}
          style={{ transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) rotate(-1.2deg) scale(${scale})` }}>
          <img className="map-texture" src={MAP_TEXTURE} alt="" draggable={false} />
          {/* Printed chart furniture: rhumb lines, compass rose, red territory */}
          <svg className="map-overlay" viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden>
            {[[250, 800], [1390, 790]].map(([cx, cy], i) => (
              <g key={i} stroke="#a52a1a" strokeWidth="1.4" opacity="0.35">
                {Array.from({ length: 16 }, (_, k) => {
                  const a = (k * Math.PI) / 8;
                  return <line key={k} x1={cx} y1={cy} x2={cx + Math.cos(a) * 1500} y2={cy + Math.sin(a) * 1500} />;
                })}
                <circle cx={cx} cy={cy} r="70" fill="none" />
                <circle cx={cx} cy={cy} r="130" fill="none" opacity="0.6" />
              </g>
            ))}
            <path d="M640 380 Q780 320 900 400 Q980 470 920 580 Q840 680 700 640 Q580 600 580 490 Q585 420 640 380 Z"
              fill="rgba(165,42,26,0.22)" stroke="rgba(165,42,26,0.55)" strokeWidth="2.5" strokeDasharray="10 7" />
            <g transform="translate(250 800)" fill="#7a1d10" opacity="0.85">
              <path d="M0 -64 L10 -10 L64 0 L10 10 L0 64 L-10 10 L-64 0 L-10 -10 Z" />
              <path d="M0 -40 L6 -6 L40 0 L6 6 L0 40 L-6 6 L-40 0 L-6 -6 Z" transform="rotate(45)" opacity="0.55" />
              <circle r="7" fill="#f3e5c0" stroke="#7a1d10" strokeWidth="2" />
            </g>
            <text x="250" y="712" textAnchor="middle" className="map-latin">SEPTENTRIO</text>
            <text x="760" y="512" textAnchor="middle" className="map-latin map-latin-red">TERRA · BELLI</text>
            <text x="1300" y="880" textAnchor="middle" className="map-latin">MARE · VETUS</text>
          </svg>
          {ranked.map((g) => {
            const pos = positions.get(g.id) ?? { x: 800, y: 500 };
            const score = guildScore(g);
            const tier = tierName(g.members.length, g.wins);
            const grow = 1 + Math.min(0.35, g.members.length * 0.04 + Math.min(score, 200) / 2000);
            return (
              <button key={g.id} className="castle-marker" style={{ left: pos.x, top: pos.y }}
                aria-label={`${g.name}, ${score} right answers this week`}
                onClick={(e) => { if (movedRef.current) return; e.stopPropagation(); setSelectedId(g.id); }}>
                <span className="castle-art">
                  <span className="castle-flag" style={{ background: g.color }}>{emblemIcon(g.emblem, 22)}</span>
                  <img className="castle-img" src={CASTLE_IMG[tier]} alt="" width={CASTLE_SIZE[tier] * grow} draggable={false} />
                </span>
                <span className="gname">{g.name}</span>
                <span className="gscore">{score} this week</span>
              </button>
            );
          })}
          {store.guilds.length === 0 ? (
            <div className="gw-empty-note">No guilds yet — found the first one and raise your castle.</div>
          ) : null}
        </div>
      </div>

      <header className="map-head">
        <button className="map-back" onClick={() => store.go("home")} aria-label="Back to the portal" title="Back to the portal">
          <ChevronLeft size={22} />
        </button>
        <div>
          <h2>Guild Wars</h2>
          <p>{weekLabel} · {endsText}</p>
        </div>
      </header>
      <div className="zoom-btns">
        <button onClick={() => zoomBy(1.3)} aria-label="Zoom in"><Plus size={20} /></button>
        <button onClick={() => zoomBy(1 / 1.3)} aria-label="Zoom out"><Minus size={20} /></button>
      </div>

      {/* Standings scroll */}
      {rolled ? (
        <button className="gw-rolled" onClick={() => setRolled(false)} aria-label="Unroll the standings">
          <span className="gw-roller gw-roller-v" aria-hidden />
          <span>Standings</span>
          <ChevronDown size={16} />
          <span className="gw-roller gw-roller-v" aria-hidden />
        </button>
      ) : (
        <aside className="guild-panel">
          <span className="gw-roller gw-roller-top" aria-hidden />
          <div className="gw-panel-inner">
            <div className="gw-panel-head">
              <div>
                <h3>Standings</h3>
                <p>Right answers this week, in tests and duels</p>
              </div>
              <button className="gw-rollup" onClick={() => setRolled(true)}
                aria-label="Roll up the standings" title="Roll up the standings">
                <ChevronUp size={18} />
              </button>
            </div>
            <div className="gw-pill-row">
              <button className="gw-pill" onClick={() => (myGuild ? setSelectedId(myGuild.id) : setShowCreate(true))}>
                Your guild
              </button>
              <button className="gw-pill" onClick={() => setShowRules(true)}>How it works</button>
            </div>
            {lastWeek.lastWeekGuildName && lastWeek.lastWeekScore > 0 ? (
              <p className="gw-lastweek">
                Last week {lastWeek.lastWeekGuildName} won with {lastWeek.lastWeekScore} right answers.
                Every member who fought got +100.
              </p>
            ) : null}
            {ranked.length === 0 ? (
              <div className="gw-empty">
                <Castle size={30} />
                <p>No guilds yet — found the first one.</p>
                <button className="gw-btn" onClick={() => setShowCreate(true)}>Found a guild</button>
              </div>
            ) : (
              <div className="gw-rows">
                {ranked.map((g, i) => (
                  <button key={g.id} className={`gw-row ${i === 0 && leaderScore > secondScore && leaderScore > 0 ? "leader" : ""}`}
                    onClick={() => setSelectedId(g.id)}>
                    <span className="gw-rank">{i + 1}</span>
                    <GuildShield guild={g} size={30} />
                    <span className="gw-row-main">
                      <span className="gw-row-name">{g.name}{myGuild?.id === g.id ? " · yours" : ""}</span>
                      <span className="gw-row-meta">{g.members.length} of 5 members · {g.wins} {g.wins === 1 ? "win" : "wins"}</span>
                    </span>
                    <strong className="gw-row-score">{guildScore(g)}</strong>
                  </button>
                ))}
              </div>
            )}
            {ranked.length > 0 && !myGuild ? (
              <button className="gw-btn gw-found" onClick={() => setShowCreate(true)}>Found a guild</button>
            ) : null}
          </div>
          <span className="gw-roller gw-roller-bottom" aria-hidden />
        </aside>
      )}

      {selected ? (
        <GuildDetailDialog guild={selected} score={guildScore(selected)} myGuild={myGuild}
          weeklyRight={weeklyRight}
          onClose={() => setSelectedId(null)}
          onEdit={() => { setEditing(selected); setSelectedId(null); }}
          onLeave={async () => {
            await updateGuild(selected.id, { members: selected.members.filter((m) => m !== me.id) });
            store.toast("You left the guild.");
            setSelectedId(null);
          }}
          onJoin={async () => {
            if (myGuild) { store.toast("You're already in a guild. Leave it to join another."); return; }
            if (selected.members.length >= 5) { store.toast("That guild is full (5 members)."); return; }
            await updateGuild(selected.id, { members: [...selected.members, me.id] });
            store.toast(`You joined ${selected.name}.`);
            setSelectedId(null);
          }} />
      ) : null}

      {editing ? (
        <GuildFormDialog title="Edit your guild" guild={editing} onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); store.toast("Your banner has been changed."); }} />
      ) : null}
      {showCreate ? (
        <GuildFormDialog title="Found a guild" guild={null} onClose={() => setShowCreate(false)}
          onSaved={() => { setShowCreate(false); store.toast("Guild founded. Your castle stands on the map."); }} />
      ) : null}
      {showRules ? <GuildRulesDialog onClose={() => setShowRules(false)} /> : null}
    </div>
  );
}

/* Parchment scroll dialog with wooden rollers. */
function ScrollDialog(props: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") props.onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="gw-overlay" onClick={props.onClose} role="dialog" aria-modal="true" aria-label={props.title}>
      <div className="gw-scroll-dialog" onClick={(e) => e.stopPropagation()}>
        <span className="gw-roller gw-roller-top" aria-hidden />
        <button className="gw-dialog-close" onClick={props.onClose} aria-label="Close"><X size={17} /></button>
        <div className="gw-dialog-inner">{props.children}</div>
        <span className="gw-roller gw-roller-bottom" aria-hidden />
      </div>
    </div>
  );
}

function GuildDetailDialog(props: {
  guild: GuildRow; score: number; myGuild: GuildRow | undefined;
  weeklyRight: Map<string, number>;
  onClose: () => void; onEdit: () => void; onLeave: () => void; onJoin: () => void;
}) {
  const store = useStore();
  const g = props.guild;
  const iAmMember = g.members.includes(store.profile.id);
  const iAmFounder = g.founderId === store.profile.id
    || (g.founderName !== "" && g.founderName === store.profile.displayName && iAmMember);
  const members = [...g.members].sort(
    (a, b) => (props.weeklyRight.get(b) ?? 0) - (props.weeklyRight.get(a) ?? 0),
  );
  return (
    <ScrollDialog title={g.name} onClose={props.onClose}>
      <div className="gw-dialog-banner">
        <GuildShield guild={g} size={52} />
        <div>
          <h3>{g.name}</h3>
          <p>{g.members.length} of 5 members · {g.wins} {g.wins === 1 ? "win" : "wins"} · {props.score} right answers this week</p>
          <p className="gw-dialog-sub">Founded by {g.founderName || "—"} · {tierName(g.members.length, g.wins)}</p>
        </div>
      </div>
      <p className="gw-members-head">Members · {g.members.length} of 5</p>
      {members.length === 0 ? <p className="gw-dialog-sub">No members yet — be the first to join.</p> : null}
      {members.map((m) => {
        const u = userById(store, m);
        const name = u?.displayName ?? m;
        const isFounder = m === g.founderId || (g.founderName !== "" && u?.displayName === g.founderName);
        return (
          <div key={m} className="gw-member-row">
            <Avatar name={name} photoUrl={u?.photoUrl} size={34} />
            <span className="gw-member-name">
              {name}{m === store.profile.id ? " (you)" : ""}
              {isFounder ? <span className="gw-founder-tag">Founder</span> : null}
            </span>
            <span className="gw-member-score">{props.weeklyRight.get(m) ?? 0} this week</span>
          </div>
        );
      })}
      <div className="gw-dialog-actions">
        {iAmMember && iAmFounder ? (
          <button className="gw-btn" onClick={props.onEdit}><Pencil size={14} /> Edit name and banner</button>
        ) : null}
        {iAmMember ? (
          <button className="gw-btn gw-btn-danger" onClick={() => void props.onLeave()}>
            <LogOut size={14} /> Leave guild
          </button>
        ) : props.myGuild ? (
          <p className="gw-dialog-sub">You&apos;re already in {props.myGuild.name}. Leave it to join another guild.</p>
        ) : g.members.length >= 5 ? (
          <p className="gw-dialog-sub">This guild is full (5 members).</p>
        ) : (
          <button className="gw-btn" onClick={() => void props.onJoin()}>Join this guild</button>
        )}
      </div>
    </ScrollDialog>
  );
}

function GuildFormDialog(props: { title: string; guild: GuildRow | null; onClose: () => void; onSaved: () => void }) {
  const store = useStore();
  const [name, setName] = useState(props.guild?.name ?? "");
  const [color, setColor] = useState(props.guild?.color ?? GUILD_COLORS[0]);
  const [emblem, setEmblem] = useState<string>(props.guild?.emblem ?? "crown");
  const [saving, setSaving] = useState(false);
  const preview: GuildRow = {
    id: props.guild?.id ?? "preview", name: name || "Your guild", color, emblem,
    founderId: store.profile.id, founderName: store.profile.displayName,
    members: props.guild?.members ?? [store.profile.id], wins: props.guild?.wins ?? 0,
    createdAt: props.guild?.createdAt ?? Date.now(),
  };
  return (
    <ScrollDialog title={props.title} onClose={props.onClose}>
      <div className="gw-dialog-banner">
        <GuildShield guild={preview} size={52} />
        <div>
          <h3>{props.title}</h3>
          <p>Up to 5 members, and you can be in one guild at a time.</p>
        </div>
      </div>
      <div className="field"><label>Guild name</label>
        <input className="input gw-input" value={name} onChange={(e) => setName(e.target.value)}
          maxLength={30} placeholder="e.g. Night Owls" />
      </div>
      <div className="field"><label>Banner colour</label>
        <div className="gw-pick-row">
          {GUILD_COLORS.map((c) => (
            <button key={c} type="button" className={`color-dot ${color === c ? "sel" : ""}`}
              style={{ background: c }} onClick={() => setColor(c)} aria-label={`Colour ${c}`} />
          ))}
        </div>
      </div>
      <div className="field"><label>Emblem</label>
        <div className="gw-pick-row">
          {GUILD_EMBLEMS.map((e) => (
            <button key={e} type="button" className={`emblem-btn ${emblem === e ? "sel" : ""}`}
              onClick={() => setEmblem(e)} aria-label={`Emblem ${e}`}>{emblemIcon(e, 20)}</button>
          ))}
        </div>
      </div>
      <div className="gw-dialog-actions">
        <button className="gw-btn gw-btn-ghost" onClick={props.onClose}>Cancel</button>
        <button className="gw-btn" disabled={saving || name.trim().length === 0} onClick={async () => {
          setSaving(true);
          try {
            if (props.guild) {
              await updateGuild(props.guild.id, { name: name.trim(), color, emblem });
            } else {
              await createGuild({
                name: name.trim(), color, emblem,
                founderId: store.profile.id, founderName: store.profile.displayName,
              });
            }
            props.onSaved();
          } catch {
            store.toast("Could not save the guild — check your connection.");
          } finally {
            setSaving(false);
          }
        }}>{saving ? "Saving…" : props.guild ? "Save banner" : "Found guild"}</button>
      </div>
    </ScrollDialog>
  );
}

function GuildRulesDialog(props: { onClose: () => void }) {
  return (
    <ScrollDialog title="How Guild Wars works" onClose={props.onClose}>
      <h3 className="gw-rules-title">How Guild Wars works</h3>
      <div className="gw-rules">
        <p>Found a guild or join one with room. A guild holds up to <strong>5 students</strong>, and you can be in one guild at a time.</p>
        <p>Every week, <strong>Monday to Sunday</strong> (Pakistan time), all guilds are at war.</p>
        <p>Every <strong>right answer in practice tests and duels</strong> during the week counts toward your guild&apos;s total. Custom practice doesn&apos;t count.</p>
        <p>When the week ends, the guild with the most right answers wins: <strong>every member who fought gets +100 points</strong>, the guild&apos;s win count goes up by one, and the totals reset for the new week.</p>
        <p>Each guild is a castle on the map. Castles grow with members and wins — tower, walled keep, fortress, great city — and the standings scroll shows who is winning the week.</p>
        <p>Drag the map to look around, pinch or use + / − to zoom, and tap a castle to see its guild.</p>
      </div>
      <div className="gw-dialog-actions">
        <button className="gw-btn" onClick={props.onClose}>To the war table</button>
      </div>
    </ScrollDialog>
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

type WallMode = "torch" | "uv" | "lights";
const WALL_DAY = 86_400_000;
const SPLAT_KEY = "preplab-wall-splats";

function hashOf(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}
/** Deterministic 1–2° tilt per student, either way. */
function tiltFor(id: string): number {
  const t = 1 + (hashOf(id) % 100) / 100; // 1.00–1.99
  return hashOf(id + "tilt") % 2 === 0 ? t : -t;
}
/** Deterministic splat spots so old tomato hits show on load in
 *  proportion to the Firestore count, even on a fresh browser. */
function seededSplats(id: string, count: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  let h = hashOf(id + "splat");
  for (let i = 0; i < count; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const x = 12 + (h % 76);
    h = (h * 1103515245 + 12345) >>> 0;
    const y = 10 + (h % 72);
    out.push({ x, y });
  }
  return out;
}
function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}
function loadSplats(): Record<string, { x: number; y: number }[]> {
  try {
    const raw = localStorage.getItem(SPLAT_KEY);
    return raw ? (JSON.parse(raw) as Record<string, { x: number; y: number }[]>) : {};
  } catch { return {}; }
}

export function WallPage() {
  const store = useStore();
  const [mode, setMode] = useState<WallMode>("torch");
  const [soundOn, setSoundOn] = useState(false);
  const [soundTouched, setSoundTouched] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 30 });
  const [splats, setSplats] = useState<Record<string, { x: number; y: number }[]>>(loadSplats);
  const sound = useRef(rainSound());

  const now = Date.now();
  const gone = store.users
    .filter((u) => u.status === "approved" && u.id !== store.profile.id && now - u.lastSeen >= 3 * WALL_DAY)
    .sort((a, b) => a.lastSeen - b.lastSeen);
  const daysSkipped = gone.reduce((a, u) => a + Math.floor((now - u.lastSeen) / WALL_DAY), 0);
  const thinIce = store.users
    .filter((u) => {
      const d = now - u.lastSeen;
      return u.status === "approved" && u.id !== store.profile.id && d >= 2 * WALL_DAY && d < 3 * WALL_DAY;
    })
    .sort((a, b) => a.lastSeen - b.lastSeen);
  const wanted = gone.slice(0, 3);
  const missing = gone.slice(3, 9);
  const lost = gone.slice(9);
  const totalTomatoes = Object.values(store.wall.tomatoes).reduce((a, n) => a + n, 0);
  const tomatoLeader = [...gone].sort(
    (a, b) => (store.wall.tomatoes[b.id] ?? 0) - (store.wall.tomatoes[a.id] ?? 0),
  )[0];

  useEffect(() => {
    if (soundOn) sound.current.start();
    else sound.current.stop();
    return () => sound.current.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundOn]);

  const rainDrops = useMemo(() => Array.from({ length: 170 }, (_, i) => ({
    left: (i * 37.7) % 100,
    delay: -((i * 0.53) % 2.4),
    duration: 0.7 + ((i * 0.13) % 0.7),
    opacity: 0.3 + ((i * 0.07) % 0.45),
    near: i % 3 !== 0,
  })), []);

  // Real brick wall texture (generated, brickWall.ts) with a mode tint:
  // near-black in torch mode, violet in UV, evenly lit red-brown with
  // the lights on. The CSS brick grid underneath is only a fallback.
  function wallStyle(): React.CSSProperties {
    const tint = mode === "uv"
      ? "linear-gradient(rgba(30, 10, 66, 0.62), rgba(12, 4, 26, 0.78))"
      : mode === "lights"
        ? "linear-gradient(rgba(70, 38, 20, 0.06), rgba(46, 24, 12, 0.18))"
        : "linear-gradient(rgba(12, 7, 4, 0.4), rgba(10, 6, 4, 0.54))";
    return {
      backgroundImage: `${tint}, url(${BRICK_WALL})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
    };
  }

  function lightStyle(): React.CSSProperties {
    const px = `${pos.x}% ${pos.y}%`;
    if (mode === "lights") return { background: "transparent", animation: "none" };
    if (mode === "uv") {
      return { background: `radial-gradient(circle 460px at ${px}, rgba(150, 90, 255, 0.34), rgba(16, 6, 38, 0.9) 68%, rgba(5, 2, 14, 0.96) 100%)` };
    }
    return { background: `radial-gradient(circle 560px at ${px}, rgba(255, 216, 150, 0.3) 0%, rgba(255, 190, 90, 0.13) 42%, rgba(5, 4, 6, 0.74) 72%, rgba(3, 3, 5, 0.86) 100%)` };
  }

  function moveLight(e: React.PointerEvent) {
    setPos({ x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 });
  }

  async function tomato(uid: string, e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(96, Math.max(4, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(96, Math.max(4, ((e.clientY - rect.top) / rect.height) * 100));
    setSplats((prev) => {
      const next = { ...prev, [uid]: [...(prev[uid] ?? []), { x, y }] };
      try { localStorage.setItem(SPLAT_KEY, JSON.stringify(next)); } catch { /* private mode */ }
      return next;
    });
    // Count lives in Firestore (settings/wall.tomatoes) so everyone
    // sees it climb; exact splat spots persist in localStorage, and
    // seeded spots fill in for hits thrown from other browsers.
    try {
      await throwTomato(uid, store.wall.tomatoes[uid] ?? 0);
    } catch {
      store.toast("The tomato landed, but the counter could not be saved.");
    }
  }

  async function searchParty(name: string, days: number) {
    const text = `MISSING: ${name} — not seen on PrepLab for ${days} days. If found, return to the nearest practice test.`;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Wall of Shame — search party", text, url });
        return;
      }
      throw new Error("no share sheet");
    } catch {
      try {
        await navigator.clipboard.writeText(`${text} ${url}`);
        store.toast("Search party notice copied — paste it anywhere.");
      } catch {
        store.toast("Search party sent — they'll be looking for " + name + ".");
      }
    }
  }

  function poster(u: (typeof gone)[number], kind: "wanted" | "missing" | "lost") {
    const days = Math.floor((now - u.lastSeen) / WALL_DAY);
    const hits = store.wall.tomatoes[u.id] ?? 0;
    const mine = splats[u.id] ?? [];
    const shown = [...mine, ...seededSplats(u.id, Math.max(0, Math.min(hits, 14) - mine.length))].slice(0, 16);
    const first = u.displayName.trim().split(" ")[0];
    const lastDate = new Date(u.lastSeen).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const lastTime = new Date(u.lastSeen).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const photo = (
      <div className="poster-photo">
        {u.photoUrl
          ? <img src={u.photoUrl} alt={u.displayName} />
          : kind === "missing"
            ? <span className="photo-missing">?<br />photo also missing</span>
            : <span>{u.displayName.trim()[0]?.toUpperCase()}</span>}
      </div>
    );
    return (
      <div key={u.id} className="poster-cell">
        <div
          className={`poster poster-${kind}`}
          style={{ transform: `rotate(${tiltFor(u.id)}deg)` }}
          onClick={(e) => void tomato(u.id, e)}
          title="Click to throw a tomato"
        >
          {kind !== "wanted" ? <><span className="tape left" /><span className="tape right" /></> : null}
          {hits >= 5 ? <span className="stamp-rotten">Certified<br />Rotten</span> : null}
          {kind === "wanted" ? (
            <div className="wanted-frame">
              <h3>WANTED</h3>
              <p className="crimes">For crimes against the syllabus</p>
              {photo}
              <p className="p-name">{u.displayName}</p>
              <p className="p-days">{days} DAYS ON THE RUN</p>
              <p className="p-reward">Reward: one (1) practice test</p>
              <p className="p-last">Last seen {lastDate}, {lastTime}</p>
            </div>
          ) : kind === "missing" ? (
            <>
              <div className="poster-head">MISSING</div>
              <div className="poster-body">
                <p className="seen">HAVE YOU SEEN THIS STUDENT?</p>
                {photo}
                <p className="p-name">{u.displayName}</p>
                <p className="p-days">Missing for <strong>{days} DAYS</strong></p>
                <p className="p-last">Last seen {lastDate}</p>
              </div>
            </>
          ) : (
            <>
              <div className="poster-head">LOST</div>
              <div className="poster-body">
                <p className="answers">one student. answers to {first}</p>
                {photo}
                <p className="p-days">GONE {days} DAYS</p>
                <p className="p-last">Last seen {lastDate}</p>
              </div>
            </>
          )}
          {shown.map((sp, i) => (
            <span key={i} className="splat"
              style={{ left: `${sp.x}%`, top: `${sp.y}%`, ["--splat-rot" as string]: `${(hashOf(u.id + i) % 70) - 35}deg` }} />
          ))}
        </div>
        <div className="poster-meta">
          <span className="tomato-line"><span className="tomato-ico" /> hit by {hits} {hits === 1 ? "tomato" : "tomatoes"}</span>
          <button type="button" className="search-party" onClick={() => void searchParty(u.displayName, days)}>
            <Megaphone size={14} /> Send a search party
          </button>
        </div>
      </div>
    );
  }

  /* The PrepLab Times — auto-generated from the same absence/tomato
     data. An admin-edited headline/body (Admin → Wall) still wins
     over the generated lead story. */
  const lead = gone[0];
  const leadDays = lead ? Math.floor((now - lead.lastSeen) / WALL_DAY) : 0;
  const leadFirst = lead ? lead.displayName.trim().split(" ")[0] : "";
  const customHeadline = store.wall.newspaperHeadline !== DEFAULT_WALL.newspaperHeadline
    ? store.wall.newspaperHeadline : null;
  const customBody = store.wall.newspaperBody !== DEFAULT_WALL.newspaperBody
    ? store.wall.newspaperBody : null;
  const issueNo = Math.max(1, Math.floor((now - new Date(new Date().getFullYear(), 0, 0).getTime()) / WALL_DAY));
  const todayLong = new Date(now).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const meritJokes = [
    "first on the list, last in class",
    "admission confirmed to the Wall of Shame",
    "waiting list for attendance",
    "scholarship in skipping",
    "provisional — pending one (1) appearance",
  ];

  return (
    <div className={`wall-wrap ${mode === "uv" ? "uv" : mode === "lights" ? "lights" : ""}`} style={wallStyle()}
      onPointerMove={moveLight} onPointerDown={moveLight}>
      <div className="wall-vignette" aria-hidden />
      <div className="drainpipe" aria-hidden />
      <div className="torch-layer" style={lightStyle()} aria-hidden />
      <div className="rain-layer" aria-hidden>
        {rainDrops.map((d, i) => (
          <span key={i} className={`rain-drop${d.near ? "" : " far"}`} style={{ left: `${d.left}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.duration}s`, opacity: d.opacity }} />
        ))}
      </div>
      <button type="button" className="wall-back" onClick={() => store.go("online")}>← Back</button>
      <div className="wall-toggles">
        <button type="button" className={soundOn ? "lit" : ""} onClick={() => { setSoundTouched(true); setSoundOn(!soundOn); }}>
          {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
          {!soundTouched ? "Click for sound" : soundOn ? "Sound on" : "Sound off"}
        </button>
        <button type="button" className={mode === "uv" ? "on" : ""} onClick={() => setMode(mode === "uv" ? "torch" : "uv")}>
          <Sun size={14} /> UV light
        </button>
        <button type="button" className={mode === "lights" ? "lit" : ""} onClick={() => setMode(mode === "lights" ? "torch" : "lights")}>
          <Flashlight size={14} /> {mode === "lights" ? "Torch" : "Lights on"}
        </button>
      </div>

      <div className="wall-content">
        <div className="wall-sign-wrap">
          <span className="wall-sign">
            <span className="screw tl" /><span className="screw tr" /><span className="screw bl" /><span className="screw br" />
            <strong>{store.wall.sign}</strong>
            <small>By order of PrepLab</small>
          </span>
        </div>
        <h1 className="wall-title">WALL OF SHAME</h1>
        <p className="wall-intro">{store.wall.intro}</p>
        <p className="wall-counts">{gone.length} {gone.length === 1 ? "person" : "people"} gone. {daysSkipped} days skipped.</p>

        {gone.length === 0 ? (
          <>
            <h2 className="wall-most">MOST WANTED</h2>
            <div className="wall-empty">
              <p className="chalk-big">the wall is clean tonight.</p>
              <p>Everyone has been here in the last 3 days. The wall fills itself when a student goes
                missing for 3 days or more — no posters are invented.</p>
            </div>
          </>
        ) : (
          <>
            <h2 className="wall-most">MOST WANTED</h2>
            <div className="wanted-hero">{poster(wanted[0], "wanted")}</div>
            {wanted.length > 1 ? (
              <div className="wanted-row">{wanted.slice(1).map((u) => poster(u, "wanted"))}</div>
            ) : null}
            {missing.length > 0 ? (
              <div className="missing-grid">{missing.map((u) => poster(u, "missing"))}</div>
            ) : null}
            {lost.length > 0 ? (
              <div className="lost-grid">{lost.map((u) => poster(u, "lost"))}</div>
            ) : null}
          </>
        )}

        <p className="chalk" style={{ fontSize: 28, marginTop: 38 }}>{store.wall.notes[0] ?? "where r u??"}</p>
        <p className="chalk uv-hidden" style={{ fontSize: 24 }}>the syllabus remembers</p>
        <p className="chalk uv-hidden" style={{ fontSize: 24 }}>we know you opened the portal just to look at this</p>

        <div className="newspaper">
          <h3 className="news-masthead">The PrepLab Times</h3>
          <div className="news-meta">
            <span>Est. 2026</span>
            <span>{todayLong}</span>
            <span>Issue No. {issueNo} · Late edition</span>
            <span>Price: one (1) attendance</span>
          </div>
          <div className="news-grid">
            <div className="news-lead">
              {lead ? (
                <>
                  <h4>{customHeadline ?? `"KAL SE PAKKA," SAYS ${leadFirst.toUpperCase()}, FOR THE ${ordinal(leadDays).toUpperCase()} DAY`}</h4>
                  <p className="news-sub">Last seen {new Date(lead.lastSeen).toLocaleDateString("en-GB", { day: "numeric", month: "long" })},
                    {" "}{new Date(lead.lastSeen).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}.
                    The portal has been quiet since.</p>
                  <figure className="news-photo">
                    <div className="halftone">
                      {lead.photoUrl ? <img src={lead.photoUrl} alt={lead.displayName} /> : <span>{lead.displayName.trim()[0]?.toUpperCase()}</span>}
                    </div>
                    <figcaption>Artist&apos;s impression — {lead.displayName}, as last remembered by the portal.</figcaption>
                  </figure>
                  {customBody ? <p>{customBody}</p> : (
                    <>
                      <p>{lead.displayName} has now been missing from PrepLab for {leadDays} days, the longest
                        absence on the wall. {gone.length > 1 ? `${gone.length - 1} other ${gone.length - 1 === 1 ? "student is" : "students are"} also unaccounted for, ` : ""}
                        and {daysSkipped} study days have been skipped in total.</p>
                      <p>Classmates describe the disappearance as sudden. &quot;One day the tests were being
                        attempted, the next day — silence,&quot; said one witness, who asked not to be named
                        on the wall. A reward of one (1) practice test is offered for any sighting. One visit
                        to the portal ends the story: the poster comes down, no questions asked.</p>
                    </>
                  )}
                </>
              ) : (
                <>
                  <h4>Wall empty: everyone showed up</h4>
                  <p className="news-sub">For the first time in living memory, the editor has nothing to report.</p>
                  <p>Every student has visited the portal within the last three days. The posters are down,
                    the tomatoes are back in the crate, and the rain is falling on a clean wall. Long may
                    it last. The Times will return the moment someone says &quot;kal se pakka&quot; once too often.</p>
                </>
              )}
              <div className="merit-box">
                <h5>Provisional Merit List</h5>
                {gone.length === 0 ? (
                  <p className="more">No names this week — the list is blank and the editor is delighted.</p>
                ) : (
                  <>
                    <ol>
                      {gone.slice(0, 5).map((u, i) => (
                        <li key={u.id}>{u.displayName} ({Math.floor((now - u.lastSeen) / WALL_DAY)} days) — {meritJokes[i]}</li>
                      ))}
                    </ol>
                    {gone.length > 5 ? <p className="more">and {gone.length - 5} more…</p> : null}
                  </>
                )}
              </div>
            </div>
            <div className="news-side">
              <h5>The family speaks</h5>
              <p>{lead
                ? `"${leadFirst} said 'kal se pakka' and vanished. We have kept the chair warm and the notebook open." — family sources`
                : `"Everyone came home on time this week. We hardly know what to do with ourselves." — family sources`}</p>
              <h5>On thin ice</h5>
              <p>{thinIce.length === 0
                ? "Nobody is within a day of the wall. Suspiciously good behaviour all round."
                : thinIce.map((u) => {
                    const hoursLeft = Math.max(0, Math.round((3 * WALL_DAY - (now - u.lastSeen)) / 3_600_000));
                    return `${u.displayName.split(" ")[0]} has ${hoursLeft} h left before the poster goes up`;
                  }).join("; ") + "."}</p>
              <h5>Weather</h5>
              <p>Rain all night over the wall, with the torch doing its best. A 99% chance of tomatoes.</p>
              <h5>Tomato watch</h5>
              <p>{totalTomatoes === 0
                ? "No tomatoes thrown yet. The wall is armed and waiting."
                : `${totalTomatoes} ${totalTomatoes === 1 ? "tomato" : "tomatoes"} thrown so far.` +
                  (tomatoLeader && (store.wall.tomatoes[tomatoLeader.id] ?? 0) >= 5
                    ? ` ${tomatoLeader.displayName} leads the count and is now Certified Rotten.`
                    : tomatoLeader && (store.wall.tomatoes[tomatoLeader.id] ?? 0) > 0
                      ? ` ${tomatoLeader.displayName} leads the count.`
                      : "")}</p>
            </div>
          </div>
          <div className="classifieds">
            <p><strong>Lost:</strong> one study routine. Last seen near a chapter test. Reward: one (1) practice test.</p>
            <p><strong>Wanted:</strong> one (1) seat at NUST. Attendance record negotiable, apparently.</p>
            <p><strong>For sale:</strong> one alarm clock, barely used. Owner says &quot;kal se pakka&quot;.</p>
            <p><strong>Notice:</strong> search parties meet at the Query Board. Bring a torch.</p>
          </div>
        </div>

        <div className="thin-ice">
          <h3>on thin ice</h3>
          {thinIce.length === 0 ? (
            <ul><li>nobody right now — everyone is safe. for now.</li></ul>
          ) : (
            <ul>
              {thinIce.map((u) => {
                const hoursLeft = Math.max(0, Math.round((3 * WALL_DAY - (now - u.lastSeen)) / 3_600_000));
                return <li key={u.id}>{u.displayName} — <strong>{hoursLeft} h left</strong></li>;
              })}
            </ul>
          )}
        </div>

        <p className="wall-graffiti">POST NO EXCUSES</p>
      </div>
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
        {everyone.map((u) => {
          const best = store.results.filter((r) => r.userId === u.id && !r.practice);
          const title = best.length ? rankName(Math.max(...best.map((r) => r.score))) : null;
          return (
            <div className="user-row" key={u.id}>
              <Avatar name={u.displayName} photoUrl={u.photoUrl} size={38} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", gap: 7, alignItems: "center", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 14 }}>{u.displayName}{u.id === me.id ? " — You" : ""}</strong>
                  <RoleBadge user={u} />
                  <TitleBadge title={title} />
                </div>
                <p className="sub">{lastSeenText(u)}</p>
              </div>
              {isOnline(u) ? <span className="online-dot" aria-label="Online now" /> : null}
            </div>
          );
        })}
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
                <RoleBadge user={userById(store, q.authorId)} />
                <Chip tone="blue">{q.subject}</Chip>
                {q.chapterTitle ? (
                  q.chapterId
                    ? <button className="chip chip-grey" style={{ border: 0, cursor: "pointer" }} onClick={() => store.go("courses", { chapter: q.chapterId })}>{q.chapterTitle}</button>
                    : <Chip tone="grey">{q.chapterTitle}</Chip>
                ) : null}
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
  const [category, setCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(store.notices.map((n) => n.category || "General")))];
  const visible = [...store.notices]
    .filter((n) => category === "All" || (n.category || "General") === category)
    .sort((a, b) => b.createdAt - a.createdAt);
  return (
    <div className="page">
      <div className="page-head">
        <h1>Notice Board</h1>
        <p>Announcements from the academy — tests, timetable changes, holidays and more.</p>
      </div>
      <div className="tabs" style={{ marginBottom: 16 }}>
        {categories.map((c) => (
          <button key={c} className={`tab ${category === c ? "active" : ""}`} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      {visible.length === 0 ? (
        <div className="card"><EmptyState icon={<Megaphone size={26} />} title={store.notices.length === 0 ? "No notices yet" : "Nothing in this category"} sub="New announcements from the academy will show up here." /></div>
      ) : visible.map((n) => (
        <div key={n.id} className="card" style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <h3 style={{ fontSize: 17 }}>{n.title}</h3>
            <Chip tone="blue">{n.category || "General"}</Chip>
          </div>
          <p className="sub" style={{ margin: "8px 0", fontSize: 14.5 }}>{n.body}</p>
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
  const board = (uid: string) => scoreboardFor(uid, store.results, store.duels, store.tug, store.guildWar.awards[uid] ?? 0);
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

  // Earned title per student: rankName of their best chapter-test score.
  const titleFor = (uid: string): string | null => {
    const rs = store.results.filter((r) => r.userId === uid && !r.practice);
    return rs.length ? rankName(Math.max(...rs.map((r) => r.score))) : null;
  };

  // Class awards, derived from real results only: for each class, the
  // student with the highest average chapter-test score in that class.
  const classAwards = store.classes.map((cls) => {
    const chapterIds = new Set(store.chapters.filter((c) => c.classId === cls.id).map((c) => c.id));
    const byUser = new Map<string, { sum: number; n: number }>();
    for (const r of store.results) {
      if (r.practice || !chapterIds.has(r.chapterId)) continue;
      const cur = byUser.get(r.userId) ?? { sum: 0, n: 0 };
      cur.sum += r.score; cur.n += 1;
      byUser.set(r.userId, cur);
    }
    let winner: { uid: string; avg: number; n: number } | null = null;
    for (const [uid, v] of byUser) {
      const avg = Math.round(v.sum / v.n);
      if (!winner || avg > winner.avg) winner = { uid, avg, n: v.n };
    }
    return { cls, winner };
  }).filter((a) => a.winner);

  return (
    <div className="page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1>Leaderboard</h1>
          <p>Points come from practice tests, duels and Tug of War. Show up every day to keep your streak alive.</p>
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
                  {pos === 1 ? <Crown size={22} color="#ff9500" /> : null}
                  <Avatar name={u.displayName} photoUrl={u.photoUrl} size={52} />
                  <div style={{ fontWeight: 700, marginTop: 8 }}>#{pos} {u.displayName}</div>
                  <div className="sub">{metric(u.id)} {unit}</div>
                  <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", justifyContent: "center" }}>
                    <RoleBadge user={u} />
                    <TitleBadge title={titleFor(u.id)} />
                  </div>
                  {u.id !== me.id ? (
                    <div style={{ marginTop: 12 }}><button className="btn btn-ghost btn-sm" onClick={() => store.go("duels")}><Swords size={13} /> Challenge</button></div>
                  ) : null}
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
              <div className="card" style={{ marginBottom: 16 }}>
                <h3>Your heat</h3>
                <p className="sub" style={{ marginBottom: 8 }}>You and your nearest rivals, by {tab}.</p>
                {heat.map((u) => {
                  const pos = sorted.findIndex((x) => x.id === u.id) + 1;
                  const diff = metric(u.id) - myVal;
                  return (
                    <div key={u.id} className={`lb-row ${u.id === me.id ? "you" : ""}`}>
                      <span className="lb-rank">#{pos}</span>
                      <Avatar name={u.displayName} photoUrl={u.photoUrl} size={32} />
                      <span style={{ flex: 1, fontWeight: u.id === me.id ? 700 : 500 }}>{u.id === me.id ? "You" : u.displayName}</span>
                      <strong>{diff > 0 ? `+${diff}` : diff < 0 ? `${diff}` : `${myVal} ${unit}`}</strong>
                    </div>
                  );
                })}
              </div>
              <div className="card">
                <h3>All students</h3>
                <p className="sub" style={{ marginBottom: 8 }}>Ranked by {tab}. Challenge anyone to a duel.</p>
                {sorted.map((u, i) => (
                  <div key={u.id} className={`lb-row ${u.id === me.id ? "you" : ""}`}>
                    <span className="lb-rank">#{i + 1}</span>
                    <Avatar name={u.displayName} photoUrl={u.photoUrl} size={36} />
                    <span className="lb-name">
                      <span className="lb-name-line">
                        {u.id === me.id ? "You" : u.displayName}
                        <RoleBadge user={u} />
                        <TitleBadge title={titleFor(u.id)} />
                      </span>
                      <span className="lb-title" style={{ display: "block" }}>
                        {board(u.id).testsDone} tests · {u.streak} day streak · {board(u.id).wins} wins
                      </span>
                    </span>
                    <strong>{metric(u.id)} {unit}</strong>
                    {u.id !== me.id ? (
                      <button className="btn btn-ghost btn-sm" onClick={() => store.go("duels")}><Swords size={13} /> Challenge</button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="stat-cards" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div className="card"><div className="sub">Points</div><div className="big">{myBoard.points}</div></div>
                <div className="card"><div className="sub">Streak</div><div className="big">{me.streak} {me.streak === 1 ? "day" : "days"}</div></div>
                <div className="card"><div className="sub">Tests done</div><div className="big">{myBoard.testsDone}</div></div>
                <div className="card"><div className="sub">Chapters ranked</div><div className="big">{myBoard.chaptersRanked}</div></div>
              </div>

              <div className="section-head"><h2>How points work</h2></div>
              <div className="card">
                <div className="how-points-row">
                  <span className="hp-ic" style={{ background: "rgba(0,113,227,0.12)", color: "#0071e3" }}><ClipboardList size={18} /></span>
                  <div><strong style={{ fontSize: 14.5 }}>Practice tests</strong><p className="sub">4 points for every right answer in a chapter test. Custom practice is practice only — no points.</p></div>
                </div>
                <div className="how-points-row">
                  <span className="hp-ic" style={{ background: "rgba(255,59,48,0.12)", color: "#ff3b30" }}><Swords size={18} /></span>
                  <div><strong style={{ fontSize: 14.5 }}>Duels</strong><p className="sub">Win +50, lose −20. Same test, higher score wins; on a tie, the faster one.</p></div>
                </div>
                <div className="how-points-row">
                  <span className="hp-ic" style={{ background: "rgba(255,149,0,0.16)", color: "#ff9500" }}><Zap size={18} /></span>
                  <div><strong style={{ fontSize: 14.5 }}>Tug of War</strong><p className="sub">Win a live match +50, lose −10. First right answer pulls the rope.</p></div>
                </div>
                <div className="how-points-row">
                  <span className="hp-ic" style={{ background: "rgba(124,58,237,0.13)", color: "#7c3aed" }}><Castle size={18} /></span>
                  <div><strong style={{ fontSize: 14.5 }}>Guild Wars</strong><p className="sub">The guild with the most right answers each week wins; every member who fought gets +100.</p></div>
                </div>
                <div className="how-points-row">
                  <span className="hp-ic" style={{ background: "rgba(52,199,89,0.16)", color: "#34c759" }}><Flame size={18} /></span>
                  <div><strong style={{ fontSize: 14.5 }}>Daily streak</strong><p className="sub">Open the portal every day to grow your streak — it is ranked on its own tab.</p></div>
                </div>
              </div>

              <div className="section-head"><h2>Class awards</h2></div>
              <div className="card">
                {classAwards.length === 0 ? (
                  <EmptyState icon={<Award size={26} />} title="No class awards yet" sub="The top scorer in each class appears here once chapter tests are taken." />
                ) : classAwards.map(({ cls, winner }) => {
                  const u = winner ? userById(store, winner.uid) : undefined;
                  return (
                    <div key={cls.id} className="user-row">
                      <span className="stat-ic" style={{ width: 38, height: 38, background: "rgba(255,149,0,0.16)", color: "#ff9500" }}><Award size={19} /></span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ fontSize: 14 }}>{u?.displayName ?? "—"}</strong>
                        <p className="sub">{cls.name}</p>
                      </div>
                      <span style={{ textAlign: "right" }}>
                        <strong style={{ fontSize: 14 }}>{winner?.avg}%</strong>
                        <p className="sub">{winner?.n} test{winner?.n === 1 ? "" : "s"}</p>
                      </span>
                    </div>
                  );
                })}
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
