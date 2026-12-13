// Small shared UI primitives. Modal renders through a portal into
// document.body (the untransformed app root) so dialogs are never
// trapped by a parent transform — the bug that hid the +Class form.

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X, Sigma, Atom, Calculator, BookOpen, Crown, ShieldCheck, Sparkles } from "lucide-react";
import { avatarColor, initials, type UserProfile } from "./firebase";

export function Modal(props: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  footer?: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") props.onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [props.onClose]);
  return createPortal(
    <div className="modal-overlay" onClick={props.onClose}>
      <div className={`modal ${props.wide ? "modal-wide" : ""}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={props.title}>
        <div className="modal-head">
          <h3>{props.title}</h3>
          <button className="icon-btn" onClick={props.onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-body">{props.children}</div>
        {props.footer ? <div className="modal-foot">{props.footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

export function Avatar(props: { name: string; photoUrl?: string; size?: number }) {
  const size = props.size ?? 40;
  if (props.photoUrl) {
    return <img src={props.photoUrl} alt={props.name} className="avatar-img" style={{ width: size, height: size }} />;
  }
  return (
    <span className="avatar-initial" style={{ width: size, height: size, background: avatarColor(props.name), fontSize: size * 0.36 }}>
      {initials(props.name)}
    </span>
  );
}

export function Ring(props: { pct: number; size?: number; label: string; sub?: string; color?: string }) {
  const size = props.size ?? 84;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (Math.min(100, Math.max(0, props.pct)) / 100) * c;
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={props.color ?? "var(--accent)"} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div className="ring-label">
        <strong>{props.label}</strong>
        {props.sub ? <span>{props.sub}</span> : null}
      </div>
    </div>
  );
}

export function EmptyState(props: { icon: ReactNode; title: string; sub?: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{props.icon}</div>
      <strong>{props.title}</strong>
      {props.sub ? <p>{props.sub}</p> : null}
    </div>
  );
}

export function Chip(props: { children: ReactNode; tone?: "blue" | "green" | "red" | "yellow" | "grey" | "violet" }) {
  return <span className={`chip chip-${props.tone ?? "grey"}`}>{props.children}</span>;
}

// Subject colour tiles (reference portal): Maths blue, Physics
// red/pink, English amber, Basic/General Maths teal. The seeded
// subject rows store color names (blue/red/yellow/grey); the tile
// colours are resolved here so no data migration is needed.
export function subjectTileColor(color: string): string {
  if (color === "red") return "#ff375f";
  if (color === "yellow") return "#ff9500";
  if (color === "grey") return "#0d9488";
  return "#0071e3";
}

export function SubjectIcon(props: { icon: string; color: string; size?: number }) {
  const size = props.size ?? 18;
  // Real outline icons (Lucide) — never text/emoji glyphs.
  const Icon = props.icon === "sigma" ? Sigma : props.icon === "atom" ? Atom : props.icon === "calculator" ? Calculator : BookOpen;
  return (
    <span className="subject-icon" style={{ width: size + 14, height: size + 14, background: subjectTileColor(props.color), color: "#fff" }}>
      <Icon size={size} />
    </span>
  );
}

// Role badge (Owner / Admin) shown next to names across the portal.
// The portal owner is the admin account; other admins read "Admin".
export function RoleBadge(props: { user: Pick<UserProfile, "role" | "displayName"> | undefined }) {
  const u = props.user;
  if (!u || u.role !== "admin") return null;
  const owner = u.displayName === "Meraj Khan";
  return (
    <span className={`chip ${owner ? "chip-violet" : "chip-blue"}`}>
      {owner ? <Crown size={11} /> : <ShieldCheck size={11} />} {owner ? "Owner" : "Admin"}
    </span>
  );
}

// Earned-title badge from a student's best chapter-test score
// (rankName in firebase.ts). Hidden until they have a real result.
export function TitleBadge(props: { title: string | null }) {
  if (!props.title || props.title === "Not started") return null;
  return <span className="chip chip-yellow"><Sparkles size={11} /> {props.title}</span>;
}

// iOS-style switch (#34C759 when on).
export function Toggle(props: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={props.on} aria-label={props.label}
      className={`toggle ${props.on ? "on" : ""}`} onClick={() => props.onChange(!props.on)}>
      <span className="knob" />
    </button>
  );
}
