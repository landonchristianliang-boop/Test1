export const WEEKLY_TEMPLATE = {
  0: {
    code: 'MD-6',
    title: 'RECOVERY + COGNITIVE',
    intent: 'Reset the body, sharpen the mind.',
    blocks: [
      { name: 'Mobility Flow',      detail: '30 min — full-body, hip flexor and hamstring emphasis' },
      { name: 'Match Film Review',  detail: '30 min — one own-game clip, one elite CF clip' },
      { name: 'Wellness Log',       detail: 'Complete today\'s readiness check-in' },
    ],
    pillarFocus: ['space', 'tactic'],
  },
  1: {
    code: 'MD-5',
    title: 'SPEED + FINISHING',
    intent: 'Build the weapons that win games.',
    blocks: [
      { name: 'Sprint Block',       detail: '30 min — 6×10m, 4×30m, full recovery between reps' },
      { name: 'Cross & Finish',     detail: '8 reps each wing, 2-touch maximum' },
      { name: '1v1 vs CB',          detail: '6 reps, 4-second clock — isolate first touch and finish' },
      { name: 'Combination Play',   detail: '6 reps — wall-pass or third-man run into finish' },
    ],
    pillarFocus: ['body', 'foot', 'tech'],
  },
  2: {
    code: 'MD-4',
    title: 'MLS NEXT TEAM TRAINING',
    intent: 'Absorb team tactical shape. Collect one elite feedback item.',
    blocks: [
      { name: 'Team Session',       detail: 'Full MLS NEXT training session' },
      { name: 'Coach Ask',          detail: 'Ask coach for ONE Pillar 4–6 feedback item' },
      { name: 'Post-Session Note',  detail: '3-line debrief: what worked, what didn\'t, what to train' },
    ],
    pillarFocus: ['space', 'decision', 'tactic'],
  },
  3: {
    code: 'MD-3',
    title: 'DECISION-SPEED BLOCK',
    intent: 'Train the cognitive engine. Every rep has a clock.',
    blocks: [
      { name: 'Rondo Progression',  detail: '4v1 → 4v2 → 5v2, 1-2 touch maximum, 20 min' },
      { name: '5v5+3 Transition',   detail: '30 min — score within 8 seconds of winning ball or restart' },
      { name: '7v7 Directional',    detail: '30 min — CF must score within 4 passes of receiving' },
      { name: 'Cool Down',          detail: '10 min active cool down + session note' },
    ],
    pillarFocus: ['space', 'decision', 'tactic'],
  },
  4: {
    code: 'MD-2',
    title: 'COACHING + GYM',
    intent: 'Teach to learn deeper. Build the posterior chain.',
    blocks: [
      { name: 'Coach Middle School',   detail: '90 min — teach ONE concept + the WHY behind it' },
      { name: 'Posterior Chain',       detail: '45 min — RDLs, Nordics, hip thrusts, single-leg variations' },
      { name: 'Anti-Rotation Core',    detail: 'Pallof press, suitcase carries' },
    ],
    pillarFocus: ['body', 'tech'],
  },
  5: {
    code: 'MD-1',
    title: 'ACTIVATION + VIDEO',
    intent: 'Prime the system. Load the tactical picture.',
    blocks: [
      { name: 'Activation',         detail: '30 min — dynamic warm-up, speed prep, touch work' },
      { name: 'Elite CF Film',      detail: '30 min — rotate: Lewandowski / Haaland / Kane / Brobbey' },
      { name: 'Optional Pickup',    detail: '60 min — unstructured, high enjoyment' },
    ],
    pillarFocus: ['space', 'decision'],
  },
  6: {
    code: 'MD',
    title: 'MATCH DAY',
    intent: 'Execute. No more preparation. Only performance.',
    blocks: [
      { name: 'Pre-Match Review',   detail: '1 tactical note — one thing you will do in the first 10 min' },
      { name: 'Match',              detail: 'Compete. Counterpress within 5s. Decision before reception.' },
      { name: 'Post-Match Log',     detail: 'Complete within 12 hours — all 6 pillars + 3 moments' },
    ],
    pillarFocus: ['ALL'],
  },
}

export function todaysSession(date = new Date()) {
  return WEEKLY_TEMPLATE[date.getDay()]
}
