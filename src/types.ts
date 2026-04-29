// Shared domain types

export type FiveScale = 1 | 2 | 3 | 4 | 5
export type TenScale = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
export type SessionType = 'field' | 'gym' | 'recovery' | 'match'
export type Result = 'W' | 'D' | 'L'
export type FilmType = 'own' | 'elite'
export type MomentType = 'positive' | 'error' | 'missed-chance'
export type PipelineStatus =
  | 'building'
  | 'reel-ready'
  | 'contacted'
  | 'in-talks'
  | 'trialing'
export type DominantFoot = 'left' | 'right' | 'both'

export type PillarId =
  | 'positioning'
  | 'footwork'
  | 'technique'
  | 'decision'
  | 'spatial'
  | 'tactical'

export type BlockId = 'block1' | 'block2' | 'block3' | 'block4' | 'block5' | 'block6'

export interface WellnessEntry {
  date: string
  sleep: FiveScale
  soreness: FiveScale
  mood: FiveScale
  energy: FiveScale
  stress: FiveScale
  readinessScore: number
}

export interface SessionLog {
  id: string
  date: string
  sessionType: SessionType
  rpe: TenScale
  durationMinutes: number
  blocks: Record<BlockId, boolean>
  pillars: Record<PillarId, FiveScale>
  notes: string
  completedBlocks: number
  sessionLoad: number
}

export interface MatchMoment {
  type: MomentType
  minute?: number
  note: string
}

export interface MatchReport {
  id: string
  date: string
  opponent: string
  competition: string
  result: Result
  goalsScored: number
  goalsAssisted: number
  minutesPlayed: number
  pillars: Record<PillarId, FiveScale>
  moments: MatchMoment[]
  overallRating: TenScale
  notes: string
}

export interface VideoNote {
  id: string
  date: string
  filmType: FilmType
  referencePlayer?: string
  timestamp: string
  note: string
  pillarTags: PillarId[]
  flagged: boolean
}

export interface AcademyTarget {
  id: string
  name: string
  tier: 1 | 2 | 3
  contactDate?: string
  notes: string
}

export interface DiagnosticProfile {
  highlightReelReady: boolean
  physicalProfileComplete: boolean
  academyTargetsIdentified: boolean
  contactPipelineSetUp: boolean
  academyTargets: AcademyTarget[]
  contactName: string
  contactEmail: string
  contactPhone: string
  contactOrg: string
  pipelineStatus: PipelineStatus
  playerBio: string
  physicalProfile: {
    height: string
    weight: string
    dominantFoot: DominantFoot | ''
    sprintTime40m: string
  }
  studyPointChecks: Record<string, boolean>
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  ts: string
}
