import type { SessionLog, WellnessEntry } from '@/types'

export function calcReadiness(w: WellnessEntry): number {
  const sleepScore = w.sleep
  const sorenessScore = 6 - w.soreness
  const moodScore = w.mood
  const energyScore = w.energy
  const stressScore = 6 - w.stress

  const weighted =
    sleepScore * 0.30 +
    sorenessScore * 0.25 +
    moodScore * 0.20 +
    energyScore * 0.15 +
    stressScore * 0.10

  return Math.round((weighted / 5) * 100)
}

export interface ReadinessBand {
  label: 'PEAK' | 'GOOD' | 'MODERATE' | 'LOW' | 'REST'
  color: string
  training: string
}

export function readinessBand(score: number): ReadinessBand {
  if (score >= 85) return { label: 'PEAK', color: '#d4ff00', training: 'Full intensity. High-demand sessions.' }
  if (score >= 70) return { label: 'GOOD', color: '#4ade80', training: 'Normal load. Execute the plan.' }
  if (score >= 55) return { label: 'MODERATE', color: '#fbbf24', training: 'Reduce intensity 20%. Skip plyometrics.' }
  if (score >= 40) return { label: 'LOW', color: '#fb923c', training: 'Technical only. No high-intensity.' }
  return { label: 'REST', color: '#f87171', training: 'Recovery day. Active rest only.' }
}

// Acute:Chronic Workload Ratio
export function calcACWR(logs: SessionLog[]): number | null {
  const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date))
  const last7 = sorted.slice(0, 7)
  const last28 = sorted.slice(0, 28)
  if (last7.length < 3 || last28.length < 7) return null
  const acute = last7.reduce((s, l) => s + l.sessionLoad, 0) / 7
  const chronic = last28.reduce((s, l) => s + l.sessionLoad, 0) / 28
  if (chronic === 0) return null
  return Math.round((acute / chronic) * 100) / 100
}

export interface ACWRZone {
  label: string
  color: string
  recommendation: string
}

export function acwrZone(ratio: number): ACWRZone {
  if (ratio < 0.8) {
    return {
      label: 'Undertraining',
      color: '#60a5fa',
      recommendation: 'Volume is light. Add a session this week to keep load consistent.',
    }
  }
  if (ratio <= 1.3) {
    return {
      label: 'Sweet Spot',
      color: '#4ade80',
      recommendation: 'Load is dialed in. Keep the rhythm — adapt without spiking.',
    }
  }
  if (ratio <= 1.5) {
    return {
      label: 'Caution',
      color: '#fbbf24',
      recommendation: 'Acute load is climbing. Watch sleep and soreness — pull back if either dips.',
    }
  }
  return {
    label: 'Danger Zone',
    color: '#f87171',
    recommendation: 'Spike risk. Insert a recovery day before your next high-intensity session.',
  }
}
