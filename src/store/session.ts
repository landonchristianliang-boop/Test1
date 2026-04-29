import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/lib/storage'

export type TabId = 'home' | 'log' | 'decision' | 'match' | 'video' | 'diagnostic' | 'analytics' | 'ai'

interface SessionUI {
  matchDayOffset: number
  setMatchDayOffset: (n: number) => void
  philosophyIndex: number
  cyclePhilosophy: (max: number) => void
}

export const useSession = create<SessionUI>()(
  persist(
    (set, get) => ({
      matchDayOffset: 0,
      setMatchDayOffset: (n) => set({ matchDayOffset: n }),
      philosophyIndex: 0,
      cyclePhilosophy: (max) =>
        set({ philosophyIndex: (get().philosophyIndex + 1) % max }),
    }),
    {
      name: STORAGE_KEYS.ui,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
