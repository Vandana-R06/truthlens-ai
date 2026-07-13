# TruthLens AI

An AI-powered platform for **media-literacy education** — generate clearly-labeled
example misinformation to study its techniques, and detect whether real article
text shows patterns typical of fake news, with an AI-written explanation.

> ⚠️ **Educational & research use only.** Every AI-generated article carries a
> visible disclaimer and must never be presented, published, or shared as real news.

---

## Tech stack

This scaffold intentionally merges the "frontend" and "backend" into a single
**Next.js 14 (App Router)** project — API routes under `src/app/api/*` are your
REST backend (Express-equivalent), calling MongoDB directly via Mongoose. This is
the standard modern pattern for this stack and deploys as one unit to Vercel. If
you specifically need a **separate** Express service (e.g. to share it with a
non-Next client), the `src/lib/ai.ts`, `src/models/*`, and route handlers in
`src/app/api/*` can be copied almost 1:1 into Express controllers — the logic is
already decoupled from Next-specific code except for the `NextRequest`/`NextResponse`
wrapper.

| Layer | Choice |
|---|---|
| Frontend | React 18, Next.js 14 App Router, TypeScript |
| Styling | Tailwind CSS, Framer Motion, custom glassmorphism utilities |
| Backend | Next.js Route Handlers (REST) |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT in an httpOnly cookie (credentials), Google login stub via NextAuth |
| AI | OpenAI API, with an automatic mock fallback if no key is set |
| Charts | Recharts |
| Toasts | Sonner |

---

## Project structure

```
src/
  app/
    page.tsx                 # Landing page
    login/ register/         # Auth pages
    about/                   # About page
    dashboard/
      layout.tsx              # Auth-guarded shell (sidebar + topbar)
      page.tsx                 # Dashboard home (stats, charts, recent activity)
      generator/               # AI Fake News Generator
      detector/                # Fake News Detector
      history/                 # Article History (search/filter/delete/bookmark)
      analytics/                # Analytics charts
      profile/ settings/        # Account pages
    api/
      auth/{register,login,me}/route.ts
      generate/route.ts        # AI generation endpoint
      detect/route.ts          # AI detection endpoint
      history/route.ts         # List/search
      history/[id]/route.ts    # Delete / bookmark
      analytics/route.ts       # Aggregated stats
  components/
    ui/primitives.tsx          # Button, Card, Badge, Skeleton
    layout/                    # Theme + Auth context providers
    dashboard/                 # Sidebar, Topbar, DashboardShell
  lib/
    db.ts                      # Mongoose connection (cached)
    auth.ts                    # JWT sign/verify + cookie helpers
    ai.ts                      # AI abstraction (OpenAI or mock)
    rateLimit.ts                # In-memory rate limiter
    utils.ts                    # cn(), apiFetch()
  models/
    User.ts
    Analysis.ts                 # Stores both generated + detected history
```

---

## Getting started locally

```bash
npm install
cp .env.example .env.local   # fill in MONGODB_URI at minimum
npm run dev
```

Open http://localhost:3000.

### Environment variables

See `.env.example`. Only `MONGODB_URI` and `JWT_SECRET` are required to run the
app end-to-end. **`OPENAI_API_KEY` is optional** — if it's blank, `src/lib/ai.ts`
automatically uses a deterministic mock generator/detector so the whole product
(including the demo/red-flag heuristics) still works fully offline.

```
MONGODB_URI=...          # required — MongoDB Atlas or local mongod
JWT_SECRET=...           # required — any long random string
OPENAI_API_KEY=...       # optional — enables real LLM generation/detection
GOOGLE_CLIENT_ID=...     # optional — for NextAuth Google provider
GOOGLE_CLIENT_SECRET=...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
```

---

## Authentication

- **Email/password**: `POST /api/auth/register` and `POST /api/auth/login` hash
  passwords with bcrypt (cost 12) and issue a JWT in an **httpOnly, sameSite=lax**
  cookie — never exposed to client JS, mitigating XSS token theft.
- **Google login**: the UI has a wired "Continue with Google" button. To activate
  it for real, install `next-auth`'s Google provider (already a dependency),
  add an `src/app/api/auth/[...nextauth]/route.ts` handler, and set
  `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`. This is left as a stub because it
  requires *your* Google Cloud OAuth credentials.
- **Route protection**: `DashboardShell` redirects unauthenticated users to
  `/login` client-side; every API route additionally verifies the JWT
  server-side via `getAuthUser()` — never trust the client alone.

---

## AI integration

`src/lib/ai.ts` exports `generateArticle()` and `detectArticle()`. Both:

1. Use the OpenAI Chat Completions API (`gpt-4o-mini`, JSON mode) when
   `OPENAI_API_KEY` is set.
2. Fall back to local heuristics (regex red-flag pattern matching for
   detection; templated sensational copy for generation) otherwise — useful
   for demos, CI, and offline development.

Swap `gpt-4o-mini` for any other model, or swap the whole OpenAI client for
Anthropic/local models — the function signatures are the integration boundary.

---

## Security checklist implemented

- ✅ Zod schema validation on every API route
- ✅ JWT auth, httpOnly cookies, bcrypt password hashing
- ✅ Per-user + per-IP rate limiting (`src/lib/rateLimit.ts`) on auth and AI routes
- ✅ Server-side auth checks on every protected route (not just UI redirects)
- ✅ Ownership checks on history mutations (`user: authUser.userId` in every query)
- ✅ Centralized error handling with generic user-facing messages (no stack leaks)

For production, swap the in-memory rate limiter for a Redis-backed one
(e.g. Upstash Ratelimit) since in-memory state doesn't survive across
serverless instances.

---

## What's scaffolded vs. what's a documented extension point

Fully implemented: landing page, auth, dashboard, generator, detector, history
(search/filter/delete/bookmark), analytics, profile, settings, about, dark/light
mode, responsive sidebar, glassmorphism UI, loading skeletons, toasts, rate
limiting, PWA manifest.

Left as clearly-marked extension points (to keep this scaffold focused and
correct rather than padded with half-finished subsystems):

- **Google OAuth** — needs your real client ID/secret (see above).
- **PDF export** — add `@react-pdf/renderer` or `pdf-lib` and a `/api/export/[id]`
  route that streams a PDF built from an `Analysis` document.
- **AI chatbot** — add a `/api/chat` route that streams from the same `ai.ts`
  OpenAI client, and a floating chat widget component.
- **Quiz leaderboard** — add a `Quiz`/`Score` Mongoose model and a
  `/dashboard/leaderboard` page sorted by score.
- **Multi-language (i18n)** — the Settings page already has a language selector
  UI; wire it to `next-intl` or `next-i18next` with a `messages/{locale}.json` per language.
- **True PWA offline support** — add `next-pwa` (service worker generation);
  the manifest is already in `public/manifest.json`.

---

## Deployment

### 1. MongoDB Atlas
Create a free cluster at https://cloud.mongodb.com, add a database user, allow
network access from `0.0.0.0/0` (or your hosting provider's IPs), and copy the
connection string into `MONGODB_URI`.

### 2. Deploy to Vercel
```bash
npm i -g vercel
vercel
```
In the Vercel dashboard, add the same environment variables from `.env.example`
under **Project Settings → Environment Variables**, then redeploy.

### 3. (Optional) Separate backend on Render/Railway
Since this scaffold uses Next.js API routes as the backend, a separate
Express deployment isn't required. If you do want to split it out (e.g. for a
mobile app client), copy `src/lib/*` and `src/models/*` into a new Express app,
recreate each route handler as an Express controller, and deploy that service
to Render/Railway with the same environment variables.

---

## Scripts

```bash
npm run dev     # local dev server
npm run build   # production build (also type-checks)
npm run start   # run the production build
npm run lint    # ESLint
```
