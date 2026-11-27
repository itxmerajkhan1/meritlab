# MeritLab — public student portal (Vite + React 19 + TypeScript + Firebase)

A real, working ECAT student portal for HSSC Physics, Mathematics, English
and General Maths — the public port of the MeritLab student portal, due
Sunday night 29 Nov 2026. Built from the video specs in
`~/workspace/your_files/meritlab-clone/spec-from-video-1.md` … `spec-from-video-8.md`.

## What it is

- **Stack:** Vite 6 + React 19 + TypeScript + Firebase 11 (Firestore is the
  sole data layer; email/password auth only — **no Google sign-in**).
- **Theme:** dark navy + blue wave, glass cards, Poppins (self-hosted via
  Fontsource — no Google Fonts at runtime). Light theme too (Profile →
  Appearance Light/Dark/Auto, live switch).
- **Pages:** Home, Courses (+ chapter detail + lecture player), Practice
  tests (+ custom practice + timed test player + results review), Duels,
  Tug of War (live Firestore matches), Guild Wars (realistic parchment
  map), Who's online, Wall of Shame (torch on by default, rain, tomatoes),
  Query Board, Notice Board, Leaderboard, Profile, Admin.
- **Honesty rules:** no invented students, scores, notices or posters.
  Recordings/practice files are placeholders (`url: null`, "Not uploaded
  yet") until the admin adds a link. Only 11 real questions exist (Ch. 1
  Number Systems and Complex Numbers); every other test shows "questions
  coming soon" until questions are added. No Firebase Storage (Spark plan)
  — all media is link-based (YouTube/Drive).

## Setup (exact steps)

1. **Create a Firebase project** at https://console.firebase.google.com
   (any name, e.g. `meritlab`).
2. **Enable Email/Password auth:** Build → Authentication → Sign-in method
   → Email/Password → Enable. (Do NOT enable Google sign-in.)
3. **Create Firestore:** Build → Firestore Database → Create database →
   **Production mode** → location **asia-south1**.
4. **Set Vercel env vars** from the Firebase web config (Project settings →
   Your apps → Web app): in Vercel → Project → Settings → Environment
   Variables, add:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   (For local dev, copy `.env.example` to `.env` and fill the same values.)
5. **Publish `firestore.rules`:** Firebase console → Firestore → Rules →
   paste the contents of `firestore.rules` → Publish. Admin is identified
   by email `itxmerajkhan3109@gmail.com`; once the admin has signed in,
   add their UID to the `isAdmin()` check in the rules for a second check.
6. **Deploy:** `npm install && npm run build`, then deploy to Vercel
   (import the repo / drag the folder; framework preset: Vite).
7. **Sign up as admin:** open the deployed site, create an account with
   email `itxmerajkhan3109@gmail.com` and a password of your choosing.
   That email is created as role `admin`, status `approved` immediately.
   (No password is set by anyone else — choose it at signup.)
8. **Seed:** Admin → Content → **Seed initial data**. It writes only into
   empty collections (6 classes, 116 chapters, recordings, practice files,
   tests, the 11 real Ch.1 questions, 7 guilds, 3 Query Board posts) and
   never overwrites existing data.

## Admin notes

- **Approve students:** Admin → Students → Approve. Until approved, a
  signup sees "waiting for approval" and cannot enter.
- **Add lectures:** open a chapter (or Admin → Content → expand a chapter)
  → Upload lecture → paste a YouTube or Drive link + duration.
- **Add notices:** Admin → Notices.
- **Edit the Wall of Shame:** Admin → Wall of Shame (sign, intro, pinned
  notes, newspaper). Posters are automatic — any approved student offline
  3+ days appears with their real photo/name.
- **Points:** chapter tests 4 points per correct answer; duel win +50 /
  loss −20 (never below zero); Tug of War win +50 / loss −10; custom
  practice scores no points. Leaderboard, streaks and guild weekly scores
  are all computed from real results.

## Development

```bash
npm install
npm run dev     # local dev server
npm run build   # tsc + vite build (must pass with zero errors)
```

## Firestore collections

`users`, `subjects`, `classes`, `chapters`, `recordings`, `practiceFiles`,
`tests`, `questions`, `testResults`, `queries`, `notices`, `guilds`,
`duels`, `tugMatches`, `settings/wall`.
