import { useEffect } from 'react'
import { showLocalOnlyBanner, supabase } from '@/lib/supabase'
import { useWellness } from '@/store/wellness'
import { useLogs } from '@/store/logs'
import { useDiagnostic } from '@/store/diagnostic'

export function useSupabaseSync() {
  const hydrateWellness = useWellness((s) => s.hydrateFromCloud)
  const hydrateLogs = useLogs((s) => s.hydrate)

  useEffect(() => {
    showLocalOnlyBanner()
    if (!supabase) return
    let cancelled = false

    ;(async () => {
      try {
        const { data: auth } = await supabase!.auth.getUser()
        if (!auth.user || cancelled) return
        const userId = auth.user.id

        const [wellness, logs, matches, videos, diag] = await Promise.all([
          supabase!.from('wellness_entries').select('*').eq('user_id', userId),
          supabase!.from('session_logs').select('*').eq('user_id', userId),
          supabase!.from('match_reports').select('*').eq('user_id', userId),
          supabase!.from('video_notes').select('*').eq('user_id', userId),
          supabase!.from('diagnostic_profile').select('*').eq('user_id', userId).maybeSingle(),
        ])

        if (cancelled) return

        if (wellness.data) {
          hydrateWellness(
            wellness.data.map((r) => ({
              date: r.date,
              sleep: r.sleep,
              soreness: r.soreness,
              mood: r.mood,
              energy: r.energy,
              stress: r.stress,
              readinessScore: r.readiness_score ?? 0,
            })),
          )
        }

        hydrateLogs({
          logs: logs.data?.map((r) => ({
            id: r.id,
            date: r.date,
            sessionType: r.session_type,
            rpe: r.rpe,
            durationMinutes: r.duration_minutes,
            sessionLoad: r.session_load,
            blocks: r.blocks ?? {},
            pillars: r.pillars ?? {},
            notes: r.notes ?? '',
            completedBlocks: r.completed_blocks ?? 0,
          })),
          matches: matches.data?.map((r) => ({
            id: r.id,
            date: r.date,
            opponent: r.opponent,
            competition: r.competition,
            result: r.result,
            goalsScored: r.goals_scored ?? 0,
            goalsAssisted: r.goals_assisted ?? 0,
            minutesPlayed: r.minutes_played ?? 90,
            pillars: r.pillars ?? {},
            moments: r.moments ?? [],
            overallRating: r.overall_rating ?? 5,
            notes: r.notes ?? '',
          })),
          videos: videos.data?.map((r) => ({
            id: r.id,
            date: r.date,
            filmType: r.film_type,
            referencePlayer: r.reference_player,
            timestamp: r.timestamp ?? '',
            note: r.note,
            pillarTags: r.pillar_tags ?? [],
            flagged: r.flagged ?? false,
          })),
        })

        if (diag.data?.data) {
          useDiagnostic.setState({ profile: diag.data.data })
        }
      } catch {
        // silent — local mode is the fallback
      }
    })()

    return () => {
      cancelled = true
    }
  }, [hydrateWellness, hydrateLogs])
}
