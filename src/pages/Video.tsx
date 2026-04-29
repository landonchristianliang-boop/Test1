import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Check, Film, Flag, Plus, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { ActionButton } from '@/components/ui/ActionButton'
import { PageHeader } from '@/components/ui/PageHeader'
import { PillRow } from '@/components/ui/PillRow'
import { StatusPill } from '@/components/ui/StatusPill'
import { EmptyState } from '@/components/ui/EmptyState'
import { useLogs } from '@/store/logs'
import { useDiagnostic } from '@/store/diagnostic'
import { ELITE_CFS } from '@/data/elite-cf'
import { PILLARS, getPillar } from '@/data/pillars'
import { today, uid, formatDate, cn } from '@/lib/utils'
import type { FilmType, PillarId, VideoNote } from '@/types'

const TAB_OPTS: readonly { id: FilmType; label: string }[] = [
  { id: 'own', label: 'Own Film' },
  { id: 'elite', label: 'Elite Film' },
]

export function VideoPage() {
  const [tab, setTab] = useState<FilmType>('own')

  useEffect(() => {
    document.title = 'MLS Next Level — Video'
  }, [])

  return (
    <div className="px-4 pb-28">
      <PageHeader title="Video" subtitle="Film study notes" />

      <div className="relative inline-flex bg-surface-overlay rounded-full p-1 mb-4">
        {TAB_OPTS.map((t) => {
          const active = t.id === tab
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'relative z-10 px-4 py-1.5 rounded-full text-xs font-bold transition-colors',
                active ? 'text-ink-6' : 'text-ink-2',
              )}
            >
              {active && (
                <motion.span
                  layoutId="filmTab"
                  className="absolute inset-0 bg-accent rounded-full"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          )
        })}
      </div>

      {tab === 'own' ? <OwnFilm /> : <EliteFilm />}
    </div>
  )
}

function OwnFilm() {
  const videos = useLogs((s) => s.videos.filter((v) => v.filmType === 'own'))
  return <NoteWorkflow filmType="own" notes={videos} />
}

function EliteFilm() {
  const videos = useLogs((s) => s.videos.filter((v) => v.filmType === 'elite'))
  const profile = useDiagnostic((s) => s.profile)
  const toggleStudyPoint = useDiagnostic((s) => s.toggleStudyPoint)
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null)

  const player = ELITE_CFS.find((p) => p.name === selectedPlayer)

  return (
    <>
      <SectionLabel>Reference Players</SectionLabel>
      <div className="grid grid-cols-2 gap-2 mb-4">
        {ELITE_CFS.map((p) => {
          const active = selectedPlayer === p.name
          return (
            <motion.button
              key={p.name}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedPlayer(active ? null : p.name)}
              className={cn(
                'text-left rounded-xl p-3 transition-all',
                active
                  ? 'bg-surface-raised border border-accent ring-1 ring-accent/40'
                  : 'bg-surface-overlay border border-transparent',
              )}
            >
              <p className="text-sm font-bold text-ink-0">{p.name}</p>
              <p className="text-[10px] text-ink-3">{p.club}</p>
              <p className="text-[11px] text-ink-2 mt-2 leading-snug">{p.primaryStrength}</p>
            </motion.button>
          )
        })}
      </div>

      {player && (
        <Card delay={0.05}>
          <SectionLabel>Study Focus — {player.name}</SectionLabel>
          <p className="text-sm text-ink-2 italic mb-3">{player.studyPrompt}</p>
          <ol className="space-y-2">
            {player.studyPoints.map((pt, i) => {
              const key = `${player.name}-${i}`
              const checked = profile.studyPointChecks[key] ?? false
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => toggleStudyPoint(key)}
                    className="w-full flex items-start gap-2 text-left"
                  >
                    <span
                      className={cn(
                        'h-5 w-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors',
                        checked ? 'bg-accent text-ink-6' : 'border border-ink-3',
                      )}
                    >
                      {checked && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span
                      className={cn(
                        'text-xs leading-relaxed',
                        checked ? 'text-ink-3 line-through' : 'text-ink-1',
                      )}
                    >
                      <span className="num text-accent mr-1.5">{i + 1}.</span>
                      {pt}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </Card>
      )}

      <div className="mt-4">
        <NoteWorkflow filmType="elite" notes={videos} referencePlayer={player?.name ?? null} />
      </div>
    </>
  )
}

function NoteWorkflow({
  filmType,
  notes,
  referencePlayer,
}: {
  filmType: FilmType
  notes: VideoNote[]
  referencePlayer?: string | null
}) {
  const addVideo = useLogs((s) => s.addVideo)
  const toggleVideoFlag = useLogs((s) => s.toggleVideoFlag)
  const deleteVideo = useLogs((s) => s.deleteVideo)

  const [timestamp, setTimestamp] = useState('')
  const [note, setNote] = useState('')
  const [tags, setTags] = useState<PillarId[]>([])
  const [flagged, setFlagged] = useState(false)
  const [filter, setFilter] = useState<PillarId | 'all'>('all')

  const filtered = useMemo(
    () => (filter === 'all' ? notes : notes.filter((n) => n.pillarTags.includes(filter))),
    [notes, filter],
  )

  function toggleTag(id: PillarId) {
    setTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]))
  }

  function add() {
    if (!note.trim()) return
    addVideo({
      id: uid(),
      date: today(),
      filmType,
      referencePlayer: referencePlayer ?? undefined,
      timestamp: timestamp || '0:00',
      note: note.trim(),
      pillarTags: tags,
      flagged,
    })
    setTimestamp('')
    setNote('')
    setTags([])
    setFlagged(false)
  }

  const filterOpts = [
    { id: 'all' as const, label: 'All' },
    ...PILLARS.map((p) => ({ id: p.id, label: p.label.split(' ')[0]! })),
  ]

  // group notes by date
  const grouped = useMemo(() => {
    const map = new Map<string, VideoNote[]>()
    for (const n of filtered) {
      const arr = map.get(n.date) ?? []
      arr.push(n)
      map.set(n.date, arr)
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  }, [filtered])

  return (
    <>
      <Card delay={0.05}>
        <SectionLabel>Add Note</SectionLabel>
        <div className="flex gap-2 mb-2">
          <input
            value={timestamp}
            onChange={(e) => setTimestamp(e.target.value)}
            placeholder="0:00"
            className="num w-20 bg-surface-overlay rounded-md px-3 py-2 text-xs text-ink-1 placeholder:text-ink-3 outline-none"
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              filmType === 'own'
                ? 'What did you see? What needs work?'
                : 'What did you observe in this clip?'
            }
            className="flex-1 bg-surface-overlay rounded-md px-3 py-2 text-xs text-ink-1 placeholder:text-ink-3 outline-none"
          />
        </div>
        <p className="micro-label mb-2 mt-3">Pillar tags</p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {PILLARS.map((p) => {
            const active = tags.includes(p.id)
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleTag(p.id)}
                className={cn(
                  'rounded-full text-[10px] font-bold px-2 py-1 transition-colors',
                  active ? 'bg-accent text-ink-6' : 'bg-surface-overlay text-ink-2',
                )}
              >
                {p.label.split(' ')[0]}
              </button>
            )
          })}
        </div>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setFlagged(!flagged)}
            className={cn(
              'flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-md',
              flagged ? 'bg-signal-bad/20 text-signal-bad' : 'bg-surface-overlay text-ink-2',
            )}
          >
            <Flag size={12} /> {flagged ? 'Flagged' : 'Flag for review'}
          </button>
          <ActionButton onClick={add} disabled={!note.trim()} className="!py-2 !px-3">
            <Plus size={14} className="inline mr-1" /> Add
          </ActionButton>
        </div>
      </Card>

      <div className="mt-4">
        <SectionLabel>Filter</SectionLabel>
        <PillRow
          scrollable
          options={filterOpts}
          value={filter}
          onChange={(id) => setFilter(id)}
        />
      </div>

      <div className="mt-4">
        {grouped.length === 0 ? (
          <Card noAnimate>
            <EmptyState
              icon={Film}
              title="No notes yet."
              description="Capture observations from film — every note compounds."
            />
          </Card>
        ) : (
          grouped.map(([date, items]) => (
            <div key={date} className="mb-4">
              <p className="micro-label mb-2">{formatDate(date, 'EEE, MMM d')}</p>
              <div className="space-y-2">
                {items.map((n) => (
                  <Card key={n.id} noAnimate className="!p-3">
                    <div className="flex items-start gap-2">
                      <span className="num text-xs text-accent shrink-0 mt-0.5">{n.timestamp}</span>
                      <div className="flex-1">
                        <p className="text-xs text-ink-1 leading-relaxed">{n.note}</p>
                        <div className="flex items-center flex-wrap gap-1.5 mt-2">
                          {n.referencePlayer && (
                            <StatusPill tone="accent">{n.referencePlayer}</StatusPill>
                          )}
                          {n.pillarTags.map((p) => (
                            <span
                              key={p}
                              className="text-[9px] uppercase font-bold tracking-widest text-ink-3 bg-surface-overlay rounded px-1.5 py-0.5"
                            >
                              {getPillar(p).label.split(' ')[0]}
                            </span>
                          ))}
                          {n.flagged && (
                            <Flag size={11} className="text-signal-bad" />
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => toggleVideoFlag(n.id)}
                          className="text-ink-3 hover:text-signal-bad p-1"
                          aria-label="Flag"
                        >
                          <Flag size={12} />
                        </button>
                        <button
                          onClick={() => deleteVideo(n.id)}
                          className="text-ink-3 hover:text-signal-bad p-1"
                          aria-label="Delete"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}
