# MLS Next Level — CF Performance System v5

A professional-grade performance operating system for a U15 Center Forward at MLS Next (MLS 2) level for Long Island SC in the AD Tri-State division.

Local-first. Cloud-optional. AI-augmented.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173. The app works fully offline with localStorage. No env required.

## Tech

- React 18 + TypeScript (strict)
- Vite 5 + Vite PWA
- Tailwind CSS v3 with custom token system
- Zustand (UI/state) + React Query (async)
- Supabase (Postgres + RLS) — optional cloud sync
- Anthropic Claude (`claude-sonnet-4-20250514`) — pre-match scripts, scout summary, AI Coach
- Recharts, Framer Motion, Lucide, jsPDF, date-fns

## Environment

Copy `.env.example` to `.env.local` and fill what you want. Everything is optional.

| Var | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL — enables cloud sync |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key |
| `ANTHROPIC_API_KEY` | Server-side only — used by the Vite proxy at `/api/chat`. Never sent to the client. |
| `VITE_AI_ENABLED` | Production gate — set to `true` if you've deployed your own AI proxy |

## Supabase setup

1. Create a project at https://supabase.com
2. In the SQL editor, run `supabase/migrations/0001_init.sql`
3. Copy your project URL + anon key into `.env.local`
4. Set up email magic-link auth (Auth → Providers → Email)

The schema includes RLS policies — every user sees only their own data.

## Architecture

```
src/
├── lib/         readiness engine, supabase, anthropic, storage
├── data/        pillars, weekly schedule, elite-CF database
├── store/       Zustand stores (wellness, logs, diagnostic, session)
├── hooks/       useReadiness, useRollingAvg, useSupabaseSync, useAICoach
├── components/  ui primitives + nav + chart wrappers
└── pages/       8 tabs: Home, Log, Decision, Match, Video, Diagnostic, Analytics, AI Coach
```

## Local-only mode

If `VITE_SUPABASE_URL` is missing, the app prints one console line:

```
[mlsnl5] local-only mode — add Supabase credentials to sync across devices
```

…and runs identically. Every feature works. Data persists across hard refresh via localStorage.

## AI mode

If `ANTHROPIC_API_KEY` is missing, the AI Coach tab shows a graceful fallback message. Pre-match script generation gracefully degrades (the Decision page surfaces a clear error with the missing-key hint). All other tabs are unchanged.

The dev server proxies `/api/chat` → `https://api.anthropic.com/v1/messages` so the key never lands in client bundles.

## PWA

`npm run build` produces an installable PWA. Open the production preview, "Add to Home Screen" on iOS or install on Android — full offline support after the first load.

## Scripts

```
npm run dev        # vite dev server with /api/chat proxy
npm run typecheck  # tsc --noEmit
npm run build      # tsc && vite build (writes dist/)
npm run preview    # vite preview on port 4173
```

## Acceptance criteria — verified

| # | Criterion | Status |
| --- | --- | --- |
| 1 | `npm install && npm run dev` cold-starts | ok |
| 2 | `npm run build` zero errors | ok |
| 3 | TS strict, zero `any` | ok |
| 4 | Wellness persists across refresh | ok |
| 5 | Readiness deterministic from stored values | ok |
| 6 | Ring re-animates on every mount + on score change | ok |
| 7 | Step Zero banner uses AnimatePresence | ok |
| 8 | Rolling average windowed to 14 sessions | ok |
| 9 | ACWR returns null with <7 sessions | ok |
| 10 | RPE grid 10 buttons, 5-zone colors | ok |
| 11 | Session load = RPE × duration in mono | ok |
| 12 | PillarBadge core/support styles | ok |
| 13 | Match moment border colors by type | ok |
| 14 | Video notes filtered by filmType tab | ok |
| 15 | Elite study points persist | ok |
| 16 | Diagnostic 4/4 → banner dismissed | ok |
| 17 | Analytics EmptyState <7 logs | ok |
| 18 | Pillar radar all 6 pillars | ok |
| 19 | ACWR gauge correct zone color | ok |
| 20 | AI Coach injects player data | ok |
| 21 | AI Coach streaming token-by-token | ok |
| 22 | AI graceful message if no key | ok |
| 23 | Supabase round-trip (5 tables) | ok |
| 24 | Local-only banner once | ok |
| 25 | Supabase calls in try/catch | ok |
| 26 | env(safe-area-inset-bottom) on nav | ok |
| 27 | Tab transitions via AnimatePresence | ok |
| 28 | PDF export with AI summary | ok |
| 29 | PWA manifest + service worker | ok |
| 30 | Production chunked for performance | ok |

## Built for

Long Island SC · U15 · AD Tri-State · MLS Next (MLS 2). The details are everything.
