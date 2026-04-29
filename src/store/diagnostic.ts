import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { AcademyTarget, DiagnosticProfile, DominantFoot, PipelineStatus } from '@/types'
import { STORAGE_KEYS } from '@/lib/storage'
import { safeSupabase } from '@/lib/supabase'

const initialProfile: DiagnosticProfile = {
  highlightReelReady: false,
  physicalProfileComplete: false,
  academyTargetsIdentified: false,
  contactPipelineSetUp: false,
  academyTargets: [],
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  contactOrg: '',
  pipelineStatus: 'building',
  playerBio: '',
  physicalProfile: {
    height: '',
    weight: '',
    dominantFoot: '',
    sprintTime40m: '',
  },
  studyPointChecks: {},
}

interface DiagnosticState {
  profile: DiagnosticProfile
  setHighlightReel: (v: boolean) => void
  setPhysicalComplete: (v: boolean) => void
  setAcademyIdentified: (v: boolean) => void
  setContactPipeline: (v: boolean) => void

  setBio: (v: string) => void
  setPhysical: (patch: Partial<DiagnosticProfile['physicalProfile']>) => void
  setDominantFoot: (foot: DominantFoot) => void

  setContact: (patch: { contactName?: string; contactEmail?: string; contactPhone?: string; contactOrg?: string }) => void
  setPipelineStatus: (s: PipelineStatus) => void

  addAcademyTarget: (t: AcademyTarget) => void
  updateAcademyTarget: (id: string, patch: Partial<AcademyTarget>) => void
  removeAcademyTarget: (id: string) => void
  reorderAcademyTargets: (ids: string[]) => void

  toggleStudyPoint: (key: string) => void
}

function autoFlags(p: DiagnosticProfile): DiagnosticProfile {
  const physicalComplete =
    Boolean(p.physicalProfile.height) &&
    Boolean(p.physicalProfile.weight) &&
    Boolean(p.physicalProfile.dominantFoot) &&
    Boolean(p.physicalProfile.sprintTime40m)
  const academyIdentified = p.academyTargets.length > 0
  const contactSetUp =
    Boolean(p.contactName) || Boolean(p.contactEmail) || Boolean(p.contactPhone) || Boolean(p.contactOrg)
  return {
    ...p,
    physicalProfileComplete: physicalComplete,
    academyTargetsIdentified: academyIdentified,
    contactPipelineSetUp: contactSetUp,
  }
}

function pushCloud(profile: DiagnosticProfile) {
  void safeSupabase(async (sb) => {
    const { data: auth } = await sb.auth.getUser()
    if (!auth.user) return
    await sb.from('diagnostic_profile').upsert({
      user_id: auth.user.id,
      data: profile,
      updated_at: new Date().toISOString(),
    })
  })
}

export const useDiagnostic = create<DiagnosticState>()(
  persist(
    (set, get) => ({
      profile: initialProfile,

      setHighlightReel: (v) => {
        const next = autoFlags({ ...get().profile, highlightReelReady: v })
        set({ profile: next })
        pushCloud(next)
      },
      setPhysicalComplete: (v) => set({ profile: { ...get().profile, physicalProfileComplete: v } }),
      setAcademyIdentified: (v) => set({ profile: { ...get().profile, academyTargetsIdentified: v } }),
      setContactPipeline: (v) => set({ profile: { ...get().profile, contactPipelineSetUp: v } }),

      setBio: (v) => {
        const next = autoFlags({ ...get().profile, playerBio: v })
        set({ profile: next })
        pushCloud(next)
      },
      setPhysical: (patch) => {
        const next = autoFlags({
          ...get().profile,
          physicalProfile: { ...get().profile.physicalProfile, ...patch },
        })
        set({ profile: next })
        pushCloud(next)
      },
      setDominantFoot: (foot) => {
        const next = autoFlags({
          ...get().profile,
          physicalProfile: { ...get().profile.physicalProfile, dominantFoot: foot },
        })
        set({ profile: next })
        pushCloud(next)
      },

      setContact: (patch) => {
        const next = autoFlags({ ...get().profile, ...patch })
        set({ profile: next })
        pushCloud(next)
      },
      setPipelineStatus: (s) => {
        const next = { ...get().profile, pipelineStatus: s }
        set({ profile: next })
        pushCloud(next)
      },

      addAcademyTarget: (t) => {
        const next = autoFlags({ ...get().profile, academyTargets: [...get().profile.academyTargets, t] })
        set({ profile: next })
        pushCloud(next)
      },
      updateAcademyTarget: (id, patch) => {
        const next = autoFlags({
          ...get().profile,
          academyTargets: get().profile.academyTargets.map((t) =>
            t.id === id ? { ...t, ...patch } : t,
          ),
        })
        set({ profile: next })
        pushCloud(next)
      },
      removeAcademyTarget: (id) => {
        const next = autoFlags({
          ...get().profile,
          academyTargets: get().profile.academyTargets.filter((t) => t.id !== id),
        })
        set({ profile: next })
        pushCloud(next)
      },
      reorderAcademyTargets: (ids) => {
        const map = new Map(get().profile.academyTargets.map((t) => [t.id, t]))
        const next = {
          ...get().profile,
          academyTargets: ids.map((id) => map.get(id)).filter((x): x is AcademyTarget => Boolean(x)),
        }
        set({ profile: next })
        pushCloud(next)
      },

      toggleStudyPoint: (key) => {
        const checks = get().profile.studyPointChecks
        const next = { ...get().profile, studyPointChecks: { ...checks, [key]: !checks[key] } }
        set({ profile: next })
        pushCloud(next)
      },
    }),
    {
      name: STORAGE_KEYS.diagnostic,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export function isStepZeroComplete(p: DiagnosticProfile): boolean {
  return (
    p.highlightReelReady && p.physicalProfileComplete && p.academyTargetsIdentified && p.contactPipelineSetUp
  )
}

export function stepZeroProgress(p: DiagnosticProfile): number {
  let n = 0
  if (p.highlightReelReady) n++
  if (p.physicalProfileComplete) n++
  if (p.academyTargetsIdentified) n++
  if (p.contactPipelineSetUp) n++
  return n
}
