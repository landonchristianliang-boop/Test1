import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { MatchReport, SessionLog, VideoNote } from '@/types'
import { STORAGE_KEYS } from '@/lib/storage'
import { safeSupabase } from '@/lib/supabase'

interface LogsState {
  logs: SessionLog[]
  matches: MatchReport[]
  videos: VideoNote[]

  addLog: (log: SessionLog) => void
  updateLog: (id: string, patch: Partial<SessionLog>) => void
  deleteLog: (id: string) => void

  addMatch: (m: MatchReport) => void
  updateMatch: (id: string, patch: Partial<MatchReport>) => void
  deleteMatch: (id: string) => void

  addVideo: (v: VideoNote) => void
  toggleVideoFlag: (id: string) => void
  deleteVideo: (id: string) => void

  hydrate: (state: { logs?: SessionLog[]; matches?: MatchReport[]; videos?: VideoNote[] }) => void

  getLast14: () => SessionLog[]
}

export const useLogs = create<LogsState>()(
  persist(
    (set, get) => ({
      logs: [],
      matches: [],
      videos: [],

      addLog: (log) => {
        set({ logs: [log, ...get().logs] })
        void safeSupabase(async (sb) => {
          const { data: auth } = await sb.auth.getUser()
          if (!auth.user) return
          await sb.from('session_logs').upsert({
            id: log.id,
            user_id: auth.user.id,
            date: log.date,
            session_type: log.sessionType,
            rpe: log.rpe,
            duration_minutes: log.durationMinutes,
            session_load: log.sessionLoad,
            blocks: log.blocks,
            pillars: log.pillars,
            notes: log.notes,
            completed_blocks: log.completedBlocks,
          })
        })
      },
      updateLog: (id, patch) =>
        set({ logs: get().logs.map((l) => (l.id === id ? { ...l, ...patch } : l)) }),
      deleteLog: (id) => set({ logs: get().logs.filter((l) => l.id !== id) }),

      addMatch: (m) => {
        set({ matches: [m, ...get().matches] })
        void safeSupabase(async (sb) => {
          const { data: auth } = await sb.auth.getUser()
          if (!auth.user) return
          await sb.from('match_reports').upsert({
            id: m.id,
            user_id: auth.user.id,
            date: m.date,
            opponent: m.opponent,
            competition: m.competition,
            result: m.result,
            goals_scored: m.goalsScored,
            goals_assisted: m.goalsAssisted,
            minutes_played: m.minutesPlayed,
            pillars: m.pillars,
            moments: m.moments,
            overall_rating: m.overallRating,
            notes: m.notes,
          })
        })
      },
      updateMatch: (id, patch) =>
        set({ matches: get().matches.map((m) => (m.id === id ? { ...m, ...patch } : m)) }),
      deleteMatch: (id) => set({ matches: get().matches.filter((m) => m.id !== id) }),

      addVideo: (v) => {
        set({ videos: [v, ...get().videos] })
        void safeSupabase(async (sb) => {
          const { data: auth } = await sb.auth.getUser()
          if (!auth.user) return
          await sb.from('video_notes').upsert({
            id: v.id,
            user_id: auth.user.id,
            date: v.date,
            film_type: v.filmType,
            reference_player: v.referencePlayer,
            timestamp: v.timestamp,
            note: v.note,
            pillar_tags: v.pillarTags,
            flagged: v.flagged,
          })
        })
      },
      toggleVideoFlag: (id) =>
        set({
          videos: get().videos.map((v) => (v.id === id ? { ...v, flagged: !v.flagged } : v)),
        }),
      deleteVideo: (id) => set({ videos: get().videos.filter((v) => v.id !== id) }),

      hydrate: ({ logs, matches, videos }) =>
        set({
          logs: logs ?? get().logs,
          matches: matches ?? get().matches,
          videos: videos ?? get().videos,
        }),

      getLast14: () => {
        return [...get().logs]
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 14)
      },
    }),
    {
      name: STORAGE_KEYS.logs,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
