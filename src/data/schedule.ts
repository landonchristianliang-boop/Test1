import type { SessionType } from '@/types'

export interface ScheduleDay {
  key: string
  label: string
  focus: string
  intensity: 'none' | 'low-moderate' | 'moderate' | 'moderate-high' | 'high' | 'max'
  type: SessionType
  cfPriorities: readonly string[]
}

export const WEEKLY_TEMPLATE: readonly ScheduleDay[] = [
  {
    key: 'MD',
    label: 'Match Day',
    focus: 'Execute. Trust your prep. Compete.',
    intensity: 'max',
    type: 'match',
    cfPriorities: [
      'Explosive first movement',
      'Finishing composure',
      'Set piece runs',
      'High press triggers',
      'Hold-up under pressure',
      'Reset after every play',
    ],
  },
  {
    key: 'MD+1',
    label: 'Recovery',
    focus: 'Film review, contrast therapy, light activation.',
    intensity: 'none',
    type: 'recovery',
    cfPriorities: [
      'Film self-review (15 min)',
      'Identify 3 growth moments',
      'Sleep 9+ hours',
      'Mobility flow (20 min)',
      'Nutrition focus: anti-inflammatory',
      'Hydration target: 3L',
    ],
  },
  {
    key: 'MD-5',
    label: 'Strength & Power',
    focus: 'Force production. Gym-based. Nordic hamstrings.',
    intensity: 'high',
    type: 'gym',
    cfPriorities: [
      'Bulgarian split squats',
      'Nordic hamstring curls',
      'Trap bar deadlift',
      'Med ball rotational throws',
      'Single-leg RDL',
      'Box jump triples',
    ],
  },
  {
    key: 'MD-4',
    label: 'Aerobic Base',
    focus: 'Aerobic capacity. Possession rondos. Game intelligence.',
    intensity: 'moderate',
    type: 'field',
    cfPriorities: [
      'Check-to-turn reps',
      'Third-man combination play',
      'Hold-up under pressure',
      'Possession 4v4+3',
      '90-second tempo runs',
      'Scan-before-receive cue',
    ],
  },
  {
    key: 'MD-3',
    label: 'Technical Finishing',
    focus: 'Finishing reps. 1v1 scenarios. First-touch quality.',
    intensity: 'moderate-high',
    type: 'field',
    cfPriorities: [
      'Side-foot finish 50 reps',
      '1v1 vs GK',
      'Combination finishing',
      'Cut-back arrivals',
      'Volleys, both feet',
      'Header technique reps',
    ],
  },
  {
    key: 'MD-2',
    label: 'Tactical Shape',
    focus: 'Defensive shape, pressing triggers, set pieces.',
    intensity: 'moderate',
    type: 'field',
    cfPriorities: [
      'Pressing trigger recognition',
      'Set piece rehearsal',
      'Shape within team',
      'Cover shadow on press',
      'Counter-press first 5 sec',
      'Build-up role review',
    ],
  },
  {
    key: 'MD-1',
    label: 'Activation',
    focus: 'Speed activation. Sharp technical. Mental prep.',
    intensity: 'low-moderate',
    type: 'field',
    cfPriorities: [
      'Speed activation sprints',
      'Set piece walkthrough',
      'Pre-match visualization',
      'First-touch sharpness',
      '5-cone agility',
      'Mental imagery: 3 goals',
    ],
  },
] as const

export function todaysSession(matchDayOffset: number): ScheduleDay {
  const idx = ((matchDayOffset % 7) + 7) % 7
  return WEEKLY_TEMPLATE[idx]!
}

export const INTENSITY_COLOR: Record<ScheduleDay['intensity'], string> = {
  none: '#60a5fa',
  'low-moderate': '#4ade80',
  moderate: '#a3e635',
  'moderate-high': '#fbbf24',
  high: '#fb923c',
  max: '#f87171',
}
