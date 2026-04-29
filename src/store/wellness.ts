import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { FiveScale, WellnessEntry } from '@/types'
import { calcReadiness } from '@/lib/readiness'
import { today } from '@/lib/utils'
import { STORAGE_KEYS } from '@/lib/storage'
import { safeSupabase } from '@/lib/supabase'

interface WellnessState {
  entries: Record<string, WellnessEntry>
  setField: (date: string, field: keyof Omit<WellnessEntry, 'date' | 'readinessScore'>, value: FiveScale) => void
  setToday: (field: keyof Omit<WellnessEntry, 'date' | 'readinessScore'>, value: FiveScale) => void
  hydrateFromCloud: (rows: WellnessEntry[]) => void
}

const defaultEntry = (date: string): WellnessEntry => ({
  date,
  sleep: 3,
  soreness: 3,
  mood: 3,
  energy: 3,
  stress: 3,
  readinessScore: calcReadiness({
    date,
    sleep: 3,
    soreness: 3,
    mood: 3,
    energy: 3,
    stress: 3,
    readinessScore: 0,
  }),
})

export const useWellness = create<WellnessState>()(
  persist(
    (set, get) => ({
      entries: {},
      setField: (date, field, value) => {
        const existing = get().entries[date] ?? defaultEntry(date)
        const next: WellnessEntry = { ...existing, [field]: value }
        next.readinessScore = calcReadiness(next)
        set({ entries: { ...get().entries, [date]: next } })
        // best-effort cloud sync
        void safeSupabase(async (sb) => {
          const { data: auth } = await sb.auth.getUser()
          if (!auth.user) return
          await sb.from('wellness_entries').upsert({
            user_id: auth.user.id,
            date: next.date,
            sleep: next.sleep,
            soreness: next.soreness,
            mood: next.mood,
            energy: next.energy,
            stress: next.stress,
            readiness_score: next.readinessScore,
          })
        })
      },
      setToday: (field, value) => get().setField(today(), field, value),
      hydrateFromCloud: (rows) => {
        const merged = { ...get().entries }
        for (const r of rows) merged[r.date] = r
        set({ entries: merged })
      },
    }),
    {
      name: STORAGE_KEYS.wellness,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export function useTodaysWellness(): WellnessEntry {
  const entries = useWellness((s) => s.entries)
  return entries[today()] ?? defaultEntry(today())
}
