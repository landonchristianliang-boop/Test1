import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Copy, Download, Plus, Trash2 } from 'lucide-react'
import jsPDF from 'jspdf'
import { Card } from '@/components/ui/Card'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { ActionButton } from '@/components/ui/ActionButton'
import { PageHeader } from '@/components/ui/PageHeader'
import { PillRow } from '@/components/ui/PillRow'
import { StatusPill } from '@/components/ui/StatusPill'
import { isStepZeroComplete, stepZeroProgress, useDiagnostic } from '@/store/diagnostic'
import { useLogs } from '@/store/logs'
import { useRollingAvg } from '@/hooks/useRollingAvg'
import { uid, cn } from '@/lib/utils'
import { PILLARS, getPillar } from '@/data/pillars'
import { streamChat, buildSystemPrompt } from '@/lib/anthropic'
import type { DominantFoot, PipelineStatus } from '@/types'
import { useReadiness } from '@/hooks/useReadiness'

const PIPELINE_STEPS: readonly { id: PipelineStatus; label: string }[] = [
  { id: 'building', label: 'Building' },
  { id: 'reel-ready', label: 'Reel Ready' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'in-talks', label: 'In Talks' },
  { id: 'trialing', label: 'Trialing' },
]

const FOOT_OPTS: readonly { id: DominantFoot; label: string }[] = [
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'both', label: 'Both' },
]

export function DiagnosticPage() {
  const profile = useDiagnostic((s) => s.profile)
  const setHighlightReel = useDiagnostic((s) => s.setHighlightReel)
  const setBio = useDiagnostic((s) => s.setBio)
  const setPhysical = useDiagnostic((s) => s.setPhysical)
  const setDominantFoot = useDiagnostic((s) => s.setDominantFoot)
  const setContact = useDiagnostic((s) => s.setContact)
  const setPipelineStatus = useDiagnostic((s) => s.setPipelineStatus)
  const addAcademyTarget = useDiagnostic((s) => s.addAcademyTarget)
  const updateAcademyTarget = useDiagnostic((s) => s.updateAcademyTarget)
  const removeAcademyTarget = useDiagnostic((s) => s.removeAcademyTarget)
  const reorderAcademyTargets = useDiagnostic((s) => s.reorderAcademyTargets)

  const matches = useLogs((s) => s.matches)
  const totalLogs = useLogs((s) => s.logs.length)
  const rolling = useRollingAvg()
  const readiness = useReadiness()

  const stepDone = isStepZeroComplete(profile)
  const stepCount = stepZeroProgress(profile)

  const [copyOk, setCopyOk] = useState(false)
  const [pdfBuilding, setPdfBuilding] = useState(false)

  useEffect(() => {
    document.title = 'MLS Next Level — Diagnostic'
  }, [])

  function moveTarget(id: string, dir: -1 | 1) {
    const ids = profile.academyTargets.map((t) => t.id)
    const i = ids.indexOf(id)
    if (i < 0) return
    const j = i + dir
    if (j < 0 || j >= ids.length) return
    const next = [...ids]
    next[i] = ids[j]!
    next[j] = ids[i]!
    reorderAcademyTargets(next)
  }

  const summary = useMemo(() => {
    const lines = [
      'PLAYER PROFILE',
      profile.playerBio || '(bio unset)',
      '',
      'PHYSICAL',
      `Height: ${profile.physicalProfile.height || '—'}`,
      `Weight: ${profile.physicalProfile.weight || '—'}`,
      `Foot: ${profile.physicalProfile.dominantFoot || '—'}`,
      `40m: ${profile.physicalProfile.sprintTime40m || '—'}`,
      '',
      `PIPELINE STATUS: ${profile.pipelineStatus.toUpperCase()}`,
      '',
      'ACADEMY TARGETS',
      ...profile.academyTargets.map((t) => `· ${t.name} (Tier ${t.tier})`),
      '',
      'CONTACT',
      `${profile.contactName} · ${profile.contactOrg}`,
      profile.contactEmail,
      profile.contactPhone,
    ]
    return lines.join('\n')
  }, [profile])

  function copySummary() {
    navigator.clipboard.writeText(summary).then(() => {
      setCopyOk(true)
      setTimeout(() => setCopyOk(false), 1500)
    })
  }

  async function exportPDF() {
    setPdfBuilding(true)
    let aiSummary = ''
    try {
      await streamChat(
        buildSystemPrompt({
          readiness: readiness.score,
          band: readiness.band.label,
          pillarAvgs: rolling.averages as unknown as Record<string, number>,
          totalLogs,
          lastMatch: matches[0]
            ? `vs ${matches[0].opponent} ${matches[0].result} (${matches[0].overallRating}/10)`
            : 'no recent match',
          acwr: readiness.acwr,
          weakestPillar: rolling.weakestPillar
            ? getPillar(rolling.weakestPillar).label
            : 'unknown',
        }),
        [],
        'Write exactly 3 sentences about this U15 CF for a scout package — focus on identifiable strengths and current development trajectory. No headings, no fluff.',
        {
          onToken: (t) => {
            aiSummary += t
          },
          onDone: (full) => {
            aiSummary = full
          },
          onError: () => {
            aiSummary =
              'A U15 Center Forward training to elite Center Forward standards across six performance pillars. Builds and audits every session against an MLS Next benchmark, with rolling averages shaping the next training block. Game-day execution is tracked match-by-match against opponents in the AD Tri-State division.'
          },
        },
      )
    } catch {
      aiSummary =
        'A U15 Center Forward training to elite Center Forward standards across six performance pillars.'
    }

    const doc = new jsPDF({ unit: 'pt', format: 'letter' })
    const margin = 48
    let y = margin

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(20)
    doc.text('MLS NEXT LEVEL — CF Profile', margin, y)
    y += 18
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100)
    doc.text(`Long Island SC · U15 · AD Tri-State · MLS Next`, margin, y)
    y += 22
    doc.setTextColor(0)

    function section(title: string) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.text(title.toUpperCase(), margin, y)
      y += 14
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
    }

    function lineWrap(text: string, width = 500) {
      const split = doc.splitTextToSize(text || '—', width)
      doc.text(split, margin, y)
      y += split.length * 13 + 4
    }

    section('AI Player Summary')
    lineWrap(aiSummary.trim())

    section('Bio')
    lineWrap(profile.playerBio)

    section('Physical')
    lineWrap(
      `Height: ${profile.physicalProfile.height || '—'} · Weight: ${profile.physicalProfile.weight || '—'} · Foot: ${profile.physicalProfile.dominantFoot || '—'} · 40m: ${profile.physicalProfile.sprintTime40m || '—'}`,
    )

    section('Pipeline')
    lineWrap(
      `Status: ${profile.pipelineStatus.toUpperCase()} · Highlight reel: ${profile.highlightReelReady ? 'Ready' : 'Pending'}`,
    )

    section('14-Session Pillar Averages')
    PILLARS.forEach((p) => {
      const v = rolling.averages[p.id] ?? 0
      doc.text(`· ${p.label}: ${v.toFixed(2)}/5`, margin, y)
      y += 13
    })
    y += 6

    section('Last 5 Matches')
    const last5 = [...matches].slice(0, 5)
    if (last5.length === 0) {
      lineWrap('No matches logged.')
    } else {
      last5.forEach((m) => {
        doc.text(
          `· ${m.date} vs ${m.opponent} (${m.result}) — Rating ${m.overallRating}/10, ${m.goalsScored}G ${m.goalsAssisted}A`,
          margin,
          y,
        )
        y += 13
      })
      y += 6
    }

    section('Academy Targets')
    if (profile.academyTargets.length === 0) {
      lineWrap('No targets identified yet.')
    } else {
      profile.academyTargets.forEach((t) => {
        doc.text(`· ${t.name} (Tier ${t.tier})`, margin, y)
        y += 13
      })
    }

    const last = profile.contactName || 'Player'
    const fname = `${last.replace(/\s+/g, '_')}_CF_Profile_${new Date().toISOString().slice(0, 10)}.pdf`
    doc.save(fname)
    setPdfBuilding(false)
  }

  const checks: { key: keyof typeof profile; label: string; toggle?: () => void; readonly?: boolean }[] = [
    { key: 'highlightReelReady', label: 'Highlight reel assembled (3-5 min)', toggle: () => setHighlightReel(!profile.highlightReelReady) },
    { key: 'physicalProfileComplete', label: 'Physical profile complete', readonly: true },
    { key: 'academyTargetsIdentified', label: 'Academy targets identified', readonly: true },
    { key: 'contactPipelineSetUp', label: 'Contact pipeline set up', readonly: true },
  ]

  return (
    <div className="px-4 pb-28">
      <PageHeader title="Diagnostic" subtitle="Pipeline & profile" />

      <Card delay={0.05} borderAccent className={stepDone ? '!border-l-signal-good' : ''}>
        <SectionLabel
          trailing={
            <span className="num text-xs text-ink-2">{stepCount}/4</span>
          }
        >
          Step Zero
        </SectionLabel>
        <ul className="space-y-2">
          {checks.map((c) => {
            const checked = profile[c.key] as boolean
            return (
              <li key={c.key as string}>
                <button
                  type="button"
                  onClick={c.readonly ? undefined : c.toggle}
                  className={cn(
                    'w-full flex items-center gap-2.5 text-left',
                    c.readonly && 'cursor-default',
                  )}
                >
                  <span
                    className={cn(
                      'h-5 w-5 rounded-md flex items-center justify-center shrink-0',
                      checked ? 'bg-accent text-ink-6' : 'border border-ink-3',
                    )}
                  >
                    {checked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span
                    className={cn(
                      'text-sm',
                      checked ? 'text-ink-3 line-through' : 'text-ink-1',
                    )}
                  >
                    {c.label}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </Card>

      <div className="mt-4">
        <Card delay={0.1}>
          <SectionLabel>Player Profile</SectionLabel>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <input
              value={profile.physicalProfile.height}
              onChange={(e) => setPhysical({ height: e.target.value })}
              placeholder={`Height (e.g., 5'10")`}
              className="bg-surface-overlay rounded-lg px-3 py-2 text-sm text-ink-1 placeholder:text-ink-3 outline-none"
            />
            <input
              value={profile.physicalProfile.weight}
              onChange={(e) => setPhysical({ weight: e.target.value })}
              placeholder="Weight (e.g., 145 lb)"
              className="bg-surface-overlay rounded-lg px-3 py-2 text-sm text-ink-1 placeholder:text-ink-3 outline-none"
            />
          </div>
          <input
            value={profile.physicalProfile.sprintTime40m}
            onChange={(e) => setPhysical({ sprintTime40m: e.target.value })}
            placeholder="40m sprint time (e.g., 4.95s)"
            className="w-full bg-surface-overlay rounded-lg px-3 py-2 text-sm text-ink-1 placeholder:text-ink-3 outline-none num"
          />
          <div className="mt-3">
            <p className="micro-label mb-2">Dominant foot</p>
            <PillRow
              options={FOOT_OPTS}
              value={profile.physicalProfile.dominantFoot || null}
              onChange={(id) => setDominantFoot(id)}
            />
          </div>

          <p className="micro-label mt-4 mb-2">Bio (200 char)</p>
          <textarea
            value={profile.playerBio}
            onChange={(e) => setBio(e.target.value.slice(0, 200))}
            rows={3}
            placeholder="Single paragraph for scouts. What separates you?"
            className="w-full bg-surface-overlay rounded-lg p-3 text-sm text-ink-1 placeholder:text-ink-3 outline-none resize-none focus:ring-1 focus:ring-accent/50"
          />
          <div className="text-right text-[10px] text-ink-3 num mt-1">
            {profile.playerBio.length}/200
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.15}>
          <SectionLabel
            trailing={
              <button
                onClick={() =>
                  addAcademyTarget({
                    id: uid(),
                    name: 'New Target',
                    tier: 1,
                    notes: '',
                  })
                }
                className="text-xs font-bold text-accent flex items-center gap-1"
              >
                <Plus size={12} /> Add
              </button>
            }
          >
            Academy Targets
          </SectionLabel>
          {profile.academyTargets.length === 0 && (
            <p className="text-sm text-ink-3 italic">
              Identify your top 3-5 academies. Tier 1 first.
            </p>
          )}
          <div className="space-y-2">
            {profile.academyTargets.map((t, i) => (
              <div key={t.id} className="bg-surface-overlay rounded-lg p-3 flex gap-2">
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => moveTarget(t.id, -1)}
                    disabled={i === 0}
                    className="text-ink-3 hover:text-ink-1 disabled:opacity-30"
                  >
                    <ChevronUp size={14} />
                  </button>
                  <button
                    onClick={() => moveTarget(t.id, 1)}
                    disabled={i === profile.academyTargets.length - 1}
                    className="text-ink-3 hover:text-ink-1 disabled:opacity-30"
                  >
                    <ChevronDown size={14} />
                  </button>
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      value={t.name}
                      onChange={(e) =>
                        updateAcademyTarget(t.id, { name: e.target.value })
                      }
                      className="flex-1 bg-surface rounded-md px-2 py-1.5 text-sm text-ink-1 outline-none"
                    />
                    <select
                      value={t.tier}
                      onChange={(e) =>
                        updateAcademyTarget(t.id, {
                          tier: Number(e.target.value) as 1 | 2 | 3,
                        })
                      }
                      className="bg-surface rounded-md px-2 py-1.5 text-xs text-ink-1 outline-none num"
                    >
                      <option value={1}>Tier 1</option>
                      <option value={2}>Tier 2</option>
                      <option value={3}>Tier 3</option>
                    </select>
                    <button
                      onClick={() => removeAcademyTarget(t.id)}
                      className="text-ink-3 hover:text-signal-bad p-1"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <input
                    value={t.notes}
                    onChange={(e) => updateAcademyTarget(t.id, { notes: e.target.value })}
                    placeholder="Notes (contact, last interaction…)"
                    className="w-full bg-surface rounded-md px-2 py-1.5 text-xs text-ink-2 placeholder:text-ink-3 outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.2}>
          <SectionLabel>Pipeline Status</SectionLabel>
          <div className="relative h-1.5 bg-surface-overlay rounded-full mb-3">
            <motion.div
              className="absolute inset-y-0 left-0 bg-accent rounded-full"
              animate={{
                width: `${
                  ((PIPELINE_STEPS.findIndex((s) => s.id === profile.pipelineStatus) + 1) /
                    PIPELINE_STEPS.length) *
                  100
                }%`,
              }}
            />
          </div>
          <PillRow
            scrollable
            options={PIPELINE_STEPS}
            value={profile.pipelineStatus}
            onChange={(id) => setPipelineStatus(id)}
          />
        </Card>
      </div>

      <div className="mt-4">
        <Card delay={0.25}>
          <SectionLabel>Contact Pipeline</SectionLabel>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={profile.contactName}
              onChange={(e) => setContact({ contactName: e.target.value })}
              placeholder="Contact name"
              className="bg-surface-overlay rounded-lg px-3 py-2 text-sm text-ink-1 placeholder:text-ink-3 outline-none"
            />
            <input
              value={profile.contactOrg}
              onChange={(e) => setContact({ contactOrg: e.target.value })}
              placeholder="Organization"
              className="bg-surface-overlay rounded-lg px-3 py-2 text-sm text-ink-1 placeholder:text-ink-3 outline-none"
            />
            <input
              value={profile.contactEmail}
              onChange={(e) => setContact({ contactEmail: e.target.value })}
              placeholder="Email"
              type="email"
              className="bg-surface-overlay rounded-lg px-3 py-2 text-sm text-ink-1 placeholder:text-ink-3 outline-none col-span-2"
            />
            <input
              value={profile.contactPhone}
              onChange={(e) => setContact({ contactPhone: e.target.value })}
              placeholder="Phone"
              className="bg-surface-overlay rounded-lg px-3 py-2 text-sm text-ink-1 placeholder:text-ink-3 outline-none col-span-2 num"
            />
          </div>

          {profile.contactPipelineSetUp && (
            <div className="mt-4 bg-surface rounded-lg p-3 border border-surface-overlay">
              <div className="flex items-center justify-between mb-2">
                <span className="micro-label">Scout Package Summary</span>
                <StatusPill tone="accent">{profile.pipelineStatus}</StatusPill>
              </div>
              <pre className="text-[11px] text-ink-2 whitespace-pre-wrap font-sans leading-relaxed">
                {summary}
              </pre>
              <ActionButton
                variant="secondary"
                onClick={copySummary}
                fullWidth
                className="mt-3 flex items-center justify-center gap-2 !py-2"
              >
                <Copy size={12} /> {copyOk ? 'Copied ✓' : 'Copy Summary'}
              </ActionButton>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-4">
        <ActionButton
          fullWidth
          onClick={exportPDF}
          disabled={pdfBuilding}
          className="flex items-center justify-center gap-2"
        >
          <Download size={14} />
          {pdfBuilding ? 'Building report…' : 'Export Scout Report (PDF)'}
        </ActionButton>
      </div>
    </div>
  )
}
