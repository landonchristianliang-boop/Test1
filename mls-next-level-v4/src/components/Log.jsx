import { useState, useEffect } from 'react'
import { Check } from 'lucide-react'
import { KEY, useStored, getLocal } from '../lib/storage.js'
import { todaysSession } from '../data/schedule.js'
import { PILLARS } from '../data/pillars.js'
import { Card, FiveScale, PillarBadge } from './ui.jsx'

function todayKey() {
  return new Date().toISOString().split('T')[0]
}

function formatTime(ts) {
  if (!ts) return null
  return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
}

const EMPTY_PILLARS = () =>
  Object.fromEntries(PILLARS.map(p => [p.id, null]))

export default function Log() {
  const dk      = todayKey()
  const session = todaysSession(new Date())

  const [sessions, setSessions] = useStored(KEY.SESSIONS, {})

  const stored = getLocal(KEY.SESSIONS, {})
  const init   = stored[dk] || null

  const [blocks,    setBlocks]    = useState(init?.completedBlocks || session.blocks.map(() => false))
  const [rpe,       setRpe]       = useState(init?.rpe ?? null)
  const [pillars,   setPillars]   = useState(init?.pillars || EMPTY_PILLARS())
  const [coachAsk,  setCoachAsk]  = useState(init?.coachAsk || '')
  const [savedAt,   setSavedAt]   = useState(init?.savedAt || null)

  // Re-sync on Supabase hydration
  useEffect(() => {
    const entry = sessions[dk]
    if (entry && !savedAt) {
      setBlocks(entry.completedBlocks || session.blocks.map(() => false))
      setRpe(entry.rpe ?? null)
      setPillars(entry.pillars || EMPTY_PILLARS())
      setCoachAsk(entry.coachAsk || '')
      setSavedAt(entry.savedAt || null)
    }
  }, [sessions])

  function toggleBlock(i) {
    setBlocks(prev => {
      const next = [...prev]
      next[i] = !next[i]
      return next
    })
  }

  function setPillar(id, val) {
    setPillars(prev => ({ ...prev, [id]: val }))
  }

  function handleSave() {
    const ts = Date.now()
    const entry = {
      code: session.code,
      title: session.title,
      completedBlocks: blocks,
      rpe,
      pillars,
      coachAsk,
      savedAt: ts,
    }
    setSessions(prev => ({ ...prev, [dk]: entry }))
    setSavedAt(ts)
  }

  return (
    <div className="p-4 space-y-5">

      {/* ── Header ───────────────────────────────────────────────── */}
      <div>
        <div className="font-mono text-accent text-[10px] tracking-[0.22em] font-bold mb-0.5">
          {session.code}
        </div>
        <div className="font-sans font-bold text-white text-lg tracking-tight">
          {session.title}
        </div>
        <div className="font-sans text-neutral-500 text-sm mt-0.5 italic">
          {session.intent}
        </div>
      </div>

      {/* ── Block completion ─────────────────────────────────────── */}
      <div>
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
          MARK BLOCKS COMPLETE
        </div>
        <Card>
          {session.blocks.map((block, i) => {
            const done = blocks[i]
            return (
              <button
                key={i}
                onClick={() => toggleBlock(i)}
                className={`w-full flex items-start gap-3 p-3 text-left border-b border-ink-4 last:border-b-0 ${
                  done ? 'border-l-2 border-l-accent' : ''
                }`}
              >
                <div
                  className={`w-5 h-5 flex-shrink-0 border flex items-center justify-center mt-0.5 ${
                    done ? 'bg-accent border-accent' : 'border-ink-4'
                  }`}
                >
                  {done && <Check size={12} className="text-ink-0" strokeWidth={3} />}
                </div>
                <div>
                  <div className={`font-mono text-[10px] font-bold tracking-[0.15em] uppercase ${
                    done ? 'text-accent' : 'text-white'
                  }`}>
                    {block.name}
                  </div>
                  <div className="font-sans text-neutral-400 text-xs mt-0.5 leading-snug">
                    {block.detail}
                  </div>
                </div>
              </button>
            )
          })}
        </Card>
      </div>

      {/* ── RPE 1–10 ─────────────────────────────────────────────── */}
      <div>
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
          SESSION RPE
          {rpe && (
            <span className="text-accent ml-2">{rpe}/10</span>
          )}
        </div>
        <div className="grid grid-cols-10 gap-1">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
            <button
              key={n}
              onClick={() => setRpe(n)}
              className={`h-9 font-mono text-xs font-bold border transition-none ${
                rpe === n
                  ? 'bg-accent border-accent text-ink-0'
                  : 'border-ink-4 text-neutral-500 bg-transparent'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* ── 6-Pillar self-audit ───────────────────────────────────── */}
      <div>
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
          PILLAR SELF-AUDIT
        </div>
        <Card className="p-3">
          {PILLARS.map(p => (
            <div key={p.id} className="mb-3 last:mb-0">
              <div className="flex items-center gap-2 mb-1">
                <PillarBadge pillar={p} />
                <span className="font-sans text-neutral-400 text-xs">{p.name}</span>
              </div>
              <FiveScale
                value={pillars[p.id]}
                onChange={v => setPillar(p.id, v)}
              />
            </div>
          ))}
        </Card>
      </div>

      {/* ── Coach ask ─────────────────────────────────────────────── */}
      <div>
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
          COACH FEEDBACK
        </div>
        <Card className="p-3">
          <textarea
            value={coachAsk}
            onChange={e => setCoachAsk(e.target.value)}
            rows={3}
            placeholder="MD-4: ask coach for ONE Pillar 4–6 feedback item and write it here."
            className="w-full bg-transparent font-sans text-sm text-white placeholder-neutral-600 outline-none leading-relaxed"
          />
        </Card>
      </div>

      {/* ── Save + last saved footer ──────────────────────────────── */}
      <div className="space-y-2">
        <button
          onClick={handleSave}
          className="w-full bg-accent text-ink-0 font-mono text-[10px] font-bold tracking-[0.2em] py-3"
        >
          SAVE SESSION
        </button>
        {savedAt && (
          <div className="text-center font-mono text-[9px] text-neutral-600 tracking-[0.18em]">
            LAST SAVED · {formatTime(savedAt)}
          </div>
        )}
      </div>

    </div>
  )
}
