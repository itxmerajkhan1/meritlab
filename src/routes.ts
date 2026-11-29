// URL routing for PrepLab — plain History API (pushState / popstate), no
// router dependency. Every view has its own readable URL, so a refresh or a
// pasted link lands on the same view, and browser back/forward works.
// Unknown or malformed routes fall back to Home inside the app, never a
// blank page. Vercel serves index.html for all app routes (see vercel.json).

import type { PageId } from "./firebase";
import type { NavParams } from "./store";

// Base path segment per page. Home is "/".
const PAGE_SEGMENTS: Record<PageId, string> = {
  home: "",
  courses: "courses",
  practice: "practice",
  leaderboard: "leaderboard",
  duels: "duels",
  tug: "tug",
  guilds: "guilds",
  online: "online",
  wall: "wall",
  query: "query",
  notices: "notices",
  profile: "profile",
  admin: "admin",
};

const SEGMENT_TO_PAGE = Object.fromEntries(
  Object.entries(PAGE_SEGMENTS).map(([page, seg]) => [seg, page as PageId]),
) as Record<string, PageId>;

function enc(id: string): string {
  return encodeURIComponent(id);
}

export function routeFor(page: PageId, params: NavParams = {}): string {
  if (page === "home") return "/";
  if (page === "courses") {
    // Chapter wins over play (CoursesPage renders the chapter first);
    // play is only ever set on its own. Subject is kept in the URL even
    // though the list page renders all subjects, so the link stays true.
    if (params.chapter) return `/courses/chapter/${enc(params.chapter)}`;
    if (params.play) return `/courses/play/${enc(params.play)}`;
    if (params.class) return `/courses/class/${enc(params.class)}`;
    if (params.subject) return `/courses/subject/${enc(params.subject)}`;
    return "/courses";
  }
  if (page === "practice") {
    if (params.test) return `/practice/test/${enc(params.test)}`;
    return "/practice";
  }
  return `/${PAGE_SEGMENTS[page]}`;
}

export function parseRoute(pathname: string): { page: PageId; params: NavParams } {
  const parts = pathname.split("/").filter(Boolean).map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
  if (parts.length === 0) return { page: "home", params: {} };
  const page = SEGMENT_TO_PAGE[parts[0]];
  if (!page) return { page: "home", params: {} };
  if (page === "courses" && parts.length >= 3) {
    const kind = parts[1];
    const id = parts[2];
    if (kind === "chapter") return { page, params: { chapter: id } };
    if (kind === "play") return { page, params: { play: id } };
    if (kind === "class") return { page, params: { class: id } };
    if (kind === "subject") return { page, params: { subject: id } };
    return { page, params: {} };
  }
  if (page === "practice" && parts.length >= 3 && parts[1] === "test") {
    return { page, params: { test: parts[2] } };
  }
  return { page, params: {} };
}
