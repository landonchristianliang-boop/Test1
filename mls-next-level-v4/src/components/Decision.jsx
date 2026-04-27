import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { KEY, useStored } from '../lib/storage.js'
import { Card, SectionHeader, Stepper } from './ui.jsx'

const CONTEXTS = ['MLS NEXT', 'Pickup', 'Rondo', 'SSG', 'Match', 'Solo']

function avg(arr, key) {
  const vals = arr.map(e => e[key]).filter(v => v !== null && v !== undefined)
  if (!vals.length) return null
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
}

function fmtDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', {
    month: '2-digit',
    day:   '2-digit',
  })
}

const EMPTY_DRAFT = {
  context: null,
  scan:     3,
  preArr:   3,
  latency:  3,
  note:     '',
}

export default function Decision() {
  const [decisions, setDecisions] = useStored(KEY.DECISIONS, [])
  const [draft, setDraft] = useState({ ...EMPTY_DRAFT })

  const sorted = [...decisions].sort((a, b) => b.ts - a.ts)
  const rolling14 = sorted.slice(0, 14)
  const history20 = sorted.slice(0, 20)

  const hasEntries = rolling14.length > 0
  const rollScan   = avg(rolling14, 'scan')
  const rollPre    = avg(rolling14, 'preArr')
  const rollLat    = avg(rolling14, 'latency')

  function setField(k, v) {
    setDraft(d => ({ ...d, [k]: v }))
  }

  function handleLog() {
    if (!draft.context) return
    const entry = { ...draft, ts: Date.now(), id: crypto.randomUUID() }
    setDecisions(prev => [entry, ...prev])
    setDraft({ ...EMPTY_DRAFT })
  }

  function handleDelete(id) {
    setDecisions(prev => prev.filter(e => e.id !== id))
  }

  return (
    <div className="p-4 space-y-5">

      {/* ── Header ───────────────────────────────────────────────── */}
      <SectionHeader
        kicker="NEW PRIMARY PRIMITIVE"
        title="Decision Speed Log"
        sub="Log after every training environment with real opposition. Scan, decide, execute — measure all three."
      />

      {/* ── 14-session rolling avg ───────────────────────────────── */}
      {hasEntries && (
        <Card className="p-3">
          <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-3">
            14-SESSION ROLLING AVG
            <span className="text-neutral-600 ml-2">({rolling14.length} ENTRIES)</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center">
              <div className="font-mono text-accent text-xl font-bold">{rollScan ?? '—'}</div>
              <div className="font-mono text-[9px] text-neutral-500 tracking-[0.18em] mt-0.5">SCAN</div>
              <div className="font-mono text-[9px] text-neutral-600">TARGET 4-6</div>
            </div>
            <div className="text-center">
              <div className="font-mono text-accent text-xl font-bold">{rollPre ?? '—'}</div>
              <div className="font-mono text-[9px] text-neutral-500 tracking-[0.18em] mt-0.5">PRE-ARR</div>
              <div className="font-mono text-[9px] text-neutral-600">TARGET ≥4</div>
            </div>
            <div className="text-center">
              <div className="font-mono text-accent text-xl font-bold">{rollLat ?? '—'}</div>
              <div className="font-mono text-[9px] text-neutral-500 tracking-[0.18em] mt-0.5">LATENCY</div>
              <div className="font-mono text-[9px] text-neutral-600">TARGET ≥4</div>
            </div>
          </div>
        </Card>
      )}

      {/* ── Context picker ───────────────────────────────────────── */}
      <div>
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
          CONTEXT
        </div>
        <div className="grid grid-cols-2 gap-1">
          {CONTEXTS.map(ctx => (
            <button
              key={ctx}
              onClick={() => setField('context', ctx)}
              className={`py-2 font-mono text-[10px] font-bold tracking-[0.15em] border transition-none ${
                draft.context === ctx
                  ? 'bg-accent border-accent text-ink-0'
                  : 'border-ink-4 text-neutral-500'
              }`}
            >
              {ctx.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* ── Three steppers ───────────────────────────────────────── */}
      <Card className="p-3">
        <Stepper
          value={draft.scan}
          onChange={v => setField('scan', v)}
          label="SCAN FREQUENCY"
          sub="How often did you check shoulders / space before receiving?"
        />
        <Stepper
          value={draft.preArr}
          onChange={v => setField('preArr', v)}
          label="PRE-ARRIVAL DECISION"
          sub="Decision made before the ball arrived?"
        />
        <Stepper
          value={draft.latency}
          onChange={v => setField('latency', v)}
          label="DECISION-TO-EXECUTION LATENCY"
          sub="Speed from decided to acted — no hesitation?"
        />
      </Card>

      {/* ── Note ─────────────────────────────────────────────────── */}
      <Card className="p-3">
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
          NOTE
        </div>
        <textarea
          value={draft.note}
          onChange={e => setField('note', e.target.value)}
          rows={3}
          placeholder="Specific moments, patterns, what to train next…"
          className="w-full bg-transparent font-sans text-sm text-white placeholder-neutral-600 outline-none leading-relaxed"
        />
      </Card>

      {/* ── Log entry button ─────────────────────────────────────── */}
      <button
        onClick={handleLog}
        disabled={!draft.context}
        className={`w-full font-mono text-[10px] font-bold tracking-[0.2em] py-3 border transition-none ${
          draft.context
            ? 'bg-accent border-accent text-ink-0'
            : 'border-ink-4 text-neutral-600'
        }`}
      >
        + LOG ENTRY
      </button>

      {/* ── History list ─────────────────────────────────────────── */}
      {history20.length > 0 && (
        <div>
          <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
            HISTORY
          </div>
          <div className="space-y-2">
            {history20.map(entry => (
              <Card key={entry.id} className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[10px] text-neutral-500">
                      {fmtDate(entry.ts)}
                    </span>
                    <span className="font-mono text-[9px] font-bold tracking-[0.15em] px-1.5 py-0.5 border border-ink-4 text-neutral-400">
                      {entry.context?.toUpperCase()}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-400">
                      S:{entry.scan} · P:{entry.preArr} · L:{entry.latency}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="text-neutral-600 flex-shrink-0 mt-0.5"
                    aria-label="delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                {entry.note ? (
                  <p className="font-sans text-xs text-neutral-500 mt-2 leading-snug">{entry.note}</p>
                ) : null}
              </Card>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}
