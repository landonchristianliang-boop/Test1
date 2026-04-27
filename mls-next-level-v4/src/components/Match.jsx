import { useState } from 'react'
import { Plus } from 'lucide-react'
import { KEY, useStored } from '../lib/storage.js'
import { PILLARS } from '../data/pillars.js'
import { Card, SectionHeader, FiveScale, PillarBadge } from './ui.jsx'

function pillarColor(val) {
  if (val === null || val === undefined) return 'text-neutral-600'
  if (val >= 4) return 'text-signal-good'
  if (val <= 2) return 'text-signal-bad'
  return 'text-signal-warn'
}

function avgPillars(pillars) {
  const vals = Object.values(pillars).filter(v => v !== null && v !== undefined)
  if (!vals.length) return null
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
}

const EMPTY_PILLARS = () => Object.fromEntries(PILLARS.map(p => [p.id, null]))
const EMPTY_MOMENT  = () => ({ type: 'positive', text: '' })

const EMPTY_DRAFT = {
  opp:     '',
  date:    new Date().toISOString().split('T')[0],
  result:  '',
  pillars: EMPTY_PILLARS(),
  moments: [EMPTY_MOMENT(), EMPTY_MOMENT(), EMPTY_MOMENT()],
}

export default function Match() {
  const [matches, setMatches] = useStored(KEY.MATCHES, [])
  const [drafting, setDrafting] = useState(false)
  const [draft, setDraft] = useState({ ...EMPTY_DRAFT, pillars: EMPTY_PILLARS(), moments: [EMPTY_MOMENT(), EMPTY_MOMENT(), EMPTY_MOMENT()] })

  function setField(k, v) {
    setDraft(d => ({ ...d, [k]: v }))
  }

  function setPillar(id, val) {
    setDraft(d => ({ ...d, pillars: { ...d.pillars, [id]: val } }))
  }

  function setMomentType(i, type) {
    setDraft(d => {
      const moments = [...d.moments]
      moments[i] = { ...moments[i], type }
      return { ...d, moments }
    })
  }

  function setMomentText(i, text) {
    setDraft(d => {
      const moments = [...d.moments]
      moments[i] = { ...moments[i], text }
      return { ...d, moments }
    })
  }

  function handleSave() {
    if (!draft.opp.trim()) return
    const entry = { ...draft, id: crypto.randomUUID(), savedAt: Date.now() }
    setMatches(prev => [entry, ...prev])
    setDraft({ ...EMPTY_DRAFT, pillars: EMPTY_PILLARS(), moments: [EMPTY_MOMENT(), EMPTY_MOMENT(), EMPTY_MOMENT()] })
    setDrafting(false)
  }

  function handleCancel() {
    setDrafting(false)
    setDraft({ ...EMPTY_DRAFT, pillars: EMPTY_PILLARS(), moments: [EMPTY_MOMENT(), EMPTY_MOMENT(), EMPTY_MOMENT()] })
  }

  if (drafting) {
    return (
      <div className="p-4 space-y-5">

        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex items-start justify-between">
          <SectionHeader kicker="NEW MATCH" title="Match Log" />
          <button
            onClick={handleCancel}
            className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] border border-ink-4 px-3 py-2"
          >
            CANCEL
          </button>
        </div>

        {/* ── Match info ─────────────────────────────────────────── */}
        <Card className="p-3 space-y-3">
          <div>
            <div className="font-mono text-[10px] text-neutral-500 tracking-[0.18em] uppercase mb-1">OPPONENT</div>
            <input
              type="text"
              value={draft.opp}
              onChange={e => setField('opp', e.target.value)}
              placeholder="Team name"
              className="w-full bg-transparent border border-ink-4 px-3 py-2 font-sans text-sm text-white placeholder-neutral-600 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="font-mono text-[10px] text-neutral-500 tracking-[0.18em] uppercase mb-1">DATE</div>
              <input
                type="date"
                value={draft.date}
                onChange={e => setField('date', e.target.value)}
                className="w-full bg-ink-3 border border-ink-4 px-3 py-2 font-mono text-xs text-white outline-none"
              />
            </div>
            <div>
              <div className="font-mono text-[10px] text-neutral-500 tracking-[0.18em] uppercase mb-1">RESULT</div>
              <input
                type="text"
                value={draft.result}
                onChange={e => setField('result', e.target.value)}
                placeholder="W 3-1"
                className="w-full bg-transparent border border-ink-4 px-3 py-2 font-sans text-sm text-white placeholder-neutral-600 outline-none"
              />
            </div>
          </div>
        </Card>

        {/* ── Pillar ratings ───────────────────────────────────────── */}
        <div>
          <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
            PILLAR RATINGS
          </div>
          <Card className="p-3">
            {PILLARS.map(p => (
              <div key={p.id} className="mb-3 last:mb-0">
                <div className="flex items-center gap-2 mb-1">
                  <PillarBadge pillar={p} />
                  <span className="font-sans text-neutral-400 text-xs">{p.name}</span>
                </div>
                <FiveScale
                  value={draft.pillars[p.id]}
                  onChange={v => setPillar(p.id, v)}
                />
              </div>
            ))}
          </Card>
        </div>

        {/* ── 3 Moments ────────────────────────────────────────────── */}
        <div>
          <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
            3 KEY MOMENTS
          </div>
          <div className="space-y-2">
            {draft.moments.map((m, i) => (
              <Card key={i} className="p-3">
                <div className="font-mono text-[9px] text-neutral-600 tracking-[0.15em] mb-2">
                  MOMENT {i + 1}
                </div>
                <div className="flex gap-2 mb-2">
                  <button
                    onClick={() => setMomentType(i, 'positive')}
                    className={`flex-1 py-1.5 font-mono text-[10px] font-bold tracking-[0.15em] border transition-none ${
                      m.type === 'positive'
                        ? 'bg-signal-good border-signal-good text-ink-0'
                        : 'border-ink-4 text-neutral-500'
                    }`}
                  >
                    + STRENGTH
                  </button>
                  <button
                    onClick={() => setMomentType(i, 'negative')}
                    className={`flex-1 py-1.5 font-mono text-[10px] font-bold tracking-[0.15em] border transition-none ${
                      m.type === 'negative'
                        ? 'bg-signal-bad border-signal-bad text-ink-0'
                        : 'border-ink-4 text-neutral-500'
                    }`}
                  >
                    − GAP
                  </button>
                </div>
                <textarea
                  value={m.text}
                  onChange={e => setMomentText(i, e.target.value)}
                  rows={2}
                  placeholder="Describe the moment…"
                  className="w-full bg-transparent font-sans text-sm text-white placeholder-neutral-600 outline-none leading-relaxed"
                />
              </Card>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={!draft.opp.trim()}
          className={`w-full font-mono text-[10px] font-bold tracking-[0.2em] py-3 border transition-none ${
            draft.opp.trim()
              ? 'bg-accent border-accent text-ink-0'
              : 'border-ink-4 text-neutral-600'
          }`}
        >
          SAVE MATCH
        </button>
      </div>
    )
  }

  // ── List view ────────────────────────────────────────────────────────────
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-start justify-between">
        <SectionHeader title="Match Log" sub="Post-match pillar ratings and key moments." />
        <button
          onClick={() => setDrafting(true)}
          className="flex items-center gap-1.5 border border-accent text-accent font-mono text-[10px] font-bold tracking-[0.15em] px-3 py-2 flex-shrink-0"
        >
          <Plus size={12} />
          NEW
        </button>
      </div>

      {matches.length === 0 ? (
        <Card className="p-6 text-center">
          <div className="font-mono text-neutral-600 text-[10px] tracking-[0.2em]">NO MATCHES LOGGED</div>
          <div className="font-sans text-neutral-500 text-sm mt-2">
            Log your first match after your next game.
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {matches.map(m => {
            const overall = avgPillars(m.pillars)
            return (
              <Card key={m.id} className="p-3">
                {/* Match header */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-sans font-bold text-white text-sm tracking-tight">
                      vs {m.opp}
                    </div>
                    <div className="font-mono text-[10px] text-neutral-500 mt-0.5 tracking-[0.15em]">
                      {m.date}
                      {m.result && <span className="ml-2 text-accent">{m.result}</span>}
                    </div>
                  </div>
                  {overall !== null && (
                    <div className="text-right ml-4">
                      <div className="font-mono text-accent text-xl font-bold">{overall.toFixed(1)}</div>
                      <div className="font-mono text-[9px] text-neutral-600 tracking-[0.15em]">AVG</div>
                    </div>
                  )}
                </div>

                {/* Pillar grid */}
                <div className="grid grid-cols-6 gap-1 mb-3">
                  {PILLARS.map(p => (
                    <div key={p.id} className="text-center">
                      <div className="font-mono text-[8px] text-neutral-600 tracking-[0.1em] mb-0.5">
                        {p.short}
                      </div>
                      <div className={`font-mono text-sm font-bold ${pillarColor(m.pillars[p.id])}`}>
                        {m.pillars[p.id] ?? '—'}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Moments */}
                <div className="space-y-1">
                  {m.moments.filter(mo => mo.text?.trim()).map((mo, i) => (
                    <div key={i} className="flex gap-2">
                      <span className={`font-mono text-[10px] font-bold flex-shrink-0 ${
                        mo.type === 'positive' ? 'text-signal-good' : 'text-signal-bad'
                      }`}>
                        {mo.type === 'positive' ? '+ STRENGTH' : '− GAP'}
                      </span>
                      <span className="font-sans text-xs text-neutral-400 leading-snug">{mo.text}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
