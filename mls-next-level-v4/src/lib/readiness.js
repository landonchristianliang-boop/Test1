export const DEFAULT_WELLNESS = {
  sleepHours: 8,
  sleepQuality: 3,
  soreness: 2,
  fatigue: 2,
  mood: 3,
  stress: 2,
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

export function calcReadiness(w) {
  const sleepHNorm = clamp((w.sleepHours - 4) / 5 * 10, 0, 10)
  const sq        = (w.sleepQuality - 1) / 4 * 10
  const mood      = (w.mood - 1) / 4 * 10
  const sore      = (5 - w.soreness) / 4 * 10
  const fat       = (5 - w.fatigue) / 4 * 10
  const stress    = (5 - w.stress) / 4 * 10
  const score     = (sleepHNorm + sq + mood + sore + fat + stress) / 6
  return Math.round(score * 10) / 10
}

export function readinessBand(score) {
  if (score >= 8) return {
    label: 'FULL SEND',
    guidance: 'You are ready. Execute the full session plan.',
    textClass: 'text-signal-good',
    dotClass: 'bg-signal-good',
  }
  if (score >= 6) return {
    label: 'MODIFY -20%',
    guidance: 'Reduce volume 20%. Maintain intensity on priority blocks.',
    textClass: 'text-signal-warn',
    dotClass: 'bg-signal-warn',
  }
  if (score >= 4) return {
    label: 'RECOVERY',
    guidance: 'Cut volume 40%. No max-intensity work today.',
    textClass: 'text-signal-bad',
    dotClass: 'bg-signal-bad',
  }
  return {
    label: 'REST',
    guidance: 'Full rest. Light mobility only. No performance work.',
    textClass: 'text-neutral-500',
    dotClass: 'bg-neutral-500',
  }
}
