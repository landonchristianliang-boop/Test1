import type { PillarId } from '@/types'

export interface Pillar {
  id: PillarId
  label: string
  weight: 'core' | 'support'
  description: string
  eliteRef: string
}

export const PILLARS: readonly Pillar[] = [
  {
    id: 'positioning',
    label: 'Body Positioning',
    weight: 'core',
    description: 'Angle of body on receipt, shape to play forward, screening defenders.',
    eliteRef: 'Lewandowski — always opens body before the ball arrives.',
  },
  {
    id: 'footwork',
    label: 'Footwork',
    weight: 'core',
    description: 'First touch direction, weight of touch, foot selection.',
    eliteRef: 'Haaland — explosive touch to create immediate separation.',
  },
  {
    id: 'technique',
    label: 'Technique',
    weight: 'core',
    description: 'Finish quality, link-up pass accuracy, aerial duel technique.',
    eliteRef: 'Kane — perfect technique under max pressure.',
  },
  {
    id: 'decision',
    label: 'Decision-Making',
    weight: 'core',
    description: 'Speed and quality of decisions — shoot, pass, hold, move.',
    eliteRef: 'Müller — decision already made before ball arrives.',
  },
  {
    id: 'spatial',
    label: 'Spatial Awareness',
    weight: 'support',
    description: 'Reading the space, scanning, positioning between defenders.',
    eliteRef: 'Müller — maximum scans per minute, always exploiting gaps.',
  },
  {
    id: 'tactical',
    label: 'Tactical Execution',
    weight: 'support',
    description: 'Pressing triggers, shape within team, set piece delivery.',
    eliteRef: "Brobbey — imposes physical will in team's tactical structure.",
  },
] as const

export const PILLAR_IDS: readonly PillarId[] = PILLARS.map((p) => p.id)

export function getPillar(id: PillarId): Pillar {
  return PILLARS.find((p) => p.id === id)!
}

export const PILLAR_COLORS: Record<PillarId, string> = {
  positioning: '#d4ff00',
  footwork: '#4ade80',
  technique: '#60a5fa',
  decision: '#f472b6',
  spatial: '#fbbf24',
  tactical: '#a78bfa',
}
