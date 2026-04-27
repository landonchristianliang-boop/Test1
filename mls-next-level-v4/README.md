# MLS NEXT LEVEL v4

Personal performance operating system for one elite U-15 MLS NEXT center forward.
Instrument-panel aesthetic. Mobile-first (393 px). localStorage primary, Supabase optional sync.

---

## Quickstart

```bash
git clone <repo>
cd mls-next-level-v4
npm install
npm run dev          # → http://localhost:5173
```

No env file needed. The app runs fully in local-only mode with no configuration.

---

## Local-only mode vs Supabase mode

### Local-only (default)
Copy `.env.example` to `.env.local` and leave the values blank, or simply don't create a `.env.local` file. All data lives in `localStorage`. On boot, the console will print:

```
[mlsnl4] running in local-only mode
```

### Supabase mode (optional cloud sync)
1. Create a Supabase project at supabase.com
2. Run the migration:
   ```bash
   supabase db push   # or paste supabase/migrations/0001_init.sql into the SQL editor
   ```
3. Copy `.env.example` to `.env.local` and fill in:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
4. Restart `npm run dev`

**Sync behavior:** localStorage is the source of truth. Every write goes to localStorage first, then fire-and-forgets to Supabase. On mount, if localStorage is empty for a key, the app hydrates from cloud (last-write-wins). This enables multi-device use without auth.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                     Browser                          │
│                                                      │
│  ┌──────────────┐    useStored()    ┌─────────────┐ │
│  │  React UI    │ ◄───────────────► │ localStorage│ │
│  │  (Vite/JSX)  │                   │  (primary)  │ │
│  └──────┬───────┘                   └─────────────┘ │
│         │  fire-and-forget (async)                   │
│         ▼                                            │
│  ┌──────────────┐    on empty mount  ┌─────────────┐│
│  │  supabase.js │ ──────────────────►│  Supabase   ││
│  │  (optional)  │ ◄──────────────── │  user_state ││
│  └──────────────┘    cloud hydrate  └─────────────┘│
└─────────────────────────────────────────────────────┘
```

**Key invariant:** Reads always come from localStorage. Supabase is write-through cache + cold-start hydration only. If Supabase is unreachable, the app works identically — it just doesn't sync.

---

## Why v4 stripped the mocap module

v3 shipped a motion-capture analysis module that was technically impressive but solved the wrong problem for this player profile. At 6'0", lean, and fast with MLS NEXT U-15 competition experience, the real bottleneck is **cognitive speed** — spatial scanning, pre-arrival decisions, and tactical reading — not biomechanical correction. The mocap module added build complexity and UI noise without addressing the cognitive bottlenecks. v4 replaces it with the Decision Speed Log (the new primary primitive), which captures the three key cognitive metrics every session: scan frequency, pre-arrival decision quality, and decision-to-execution latency.

**What would unlock v5 mocap:** Validated evidence (via Decision Speed Log rolling averages) that cognitive metrics have plateaued and a biomechanical audit by a licensed sports scientist identifies a specific correctable pattern (e.g., landing mechanics on channel runs). Until that bar is met, mocap remains a v5 candidate.

---

## Demo data (seed via console)

Paste the following into the browser console to pre-populate all screens with realistic data:

```js
// Wellness — today
const today = new Date().toISOString().split('T')[0]
localStorage.setItem('mlsnl4:wellness', JSON.stringify({
  [today]: { sleepHours: 7.5, sleepQuality: 4, soreness: 2, fatigue: 2, mood: 4, stress: 2, ts: Date.now() }
}))

// Decisions — 15 entries for rolling avg test
const decisions = Array.from({ length: 15 }, (_, i) => ({
  id: crypto.randomUUID(), ts: Date.now() - i * 86400000,
  context: ['Rondo','SSG','MLS NEXT','Match','Pickup'][i % 5],
  scan: [3,4,5,4,3,4,5,4,3,4,5,4,3,4,5][i],
  preArr: [3,4,4,5,3,4,4,5,3,4,4,5,3,4,4][i],
  latency: [4,4,3,5,4,4,3,5,4,4,3,5,4,4,3][i],
  note: i === 0 ? 'Best rondo session this month — scanning before every touch' : ''
}))
localStorage.setItem('mlsnl4:decisions', JSON.stringify(decisions))

// Match
localStorage.setItem('mlsnl4:matches', JSON.stringify([{
  id: crypto.randomUUID(), opp: 'FC Dallas U-15', date: today, result: 'W 2-1', savedAt: Date.now(),
  pillars: { body:4, foot:3, tech:4, space:5, decision:4, tactic:3 },
  moments: [
    { type:'positive', text:'Pinned the CB with a back-to-goal hold, spun and finished — textbook Lewa move' },
    { type:'negative',  text:'Missed a line-breaking run in the 67th because I didn\'t check shoulder before receiving' },
    { type:'positive', text:'Pressed the CB within 3s of turnover, forced the clearance' }
  ]
}]))

// Diagnostic — step zero not sent yet
localStorage.setItem('mlsnl4:diagnostic', JSON.stringify({ highlightReelSent: false, highlightReelDate: null, contacts: [] }))

location.reload()
```

---

## File tree

```
mls-next-level-v4/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.example
├── README.md
├── supabase/
│   └── migrations/
│       └── 0001_init.sql
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── lib/
    │   ├── storage.js       # useStored hook + KEY constants
    │   ├── supabase.js      # client + supabaseEnabled boolean
    │   └── readiness.js     # calcReadiness + readinessBand + DEFAULT_WELLNESS
    ├── data/
    │   ├── schedule.js      # WEEKLY_TEMPLATE + todaysSession()
    │   ├── pillars.js       # PILLARS array (core vs support)
    │   └── elite-cf.js      # ELITE_CF_REFERENCE rotation
    └── components/
        ├── ui.jsx           # Card, SectionHeader, Stepper, NumStep, FiveScale, PillarBadge
        ├── Home.jsx
        ├── Log.jsx
        ├── Decision.jsx
        ├── Match.jsx
        ├── Video.jsx
        └── Diagnostic.jsx
```
