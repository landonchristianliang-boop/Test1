import { useState, useEffect } from 'react'
import { AlertCircle } from 'lucide-react'
import { KEY, useStored, getLocal } from '../lib/storage.js'
import { calcReadiness, readinessBand, DEFAULT_WELLNESS } from '../lib/readiness.js'
import { todaysSession } from '../data/schedule.js'
import { PILLARS } from '../data/pillars.js'
import { Card, Stepper, NumStep, PillarBadge } from './ui.jsx'

function todayKey() {
  return new Date().toISOString().split('T')[0]
}

function formatDate(d) {
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month:   'short',
    day:     'numeric',
  }).toUpperCase()
}

export default function Home({ goTo }) {
  const today   = new Date()
  const dk      = todayKey()
  const session = todaysSession(today)

  const [wellness, setWellness] = useStored(KEY.WELLNESS, {})
  const [diagnostic]            = useStored(KEY.DIAGNOSTIC, { highlightReelSent: false })

  // Initialize from localStorage synchronously so there's no flash
  const stored = getLocal(KEY.WELLNESS, {})
  const [submitted, setSubmitted] = useState(Boolean(stored[dk]))
  const [draft, setDraft] = useState(stored[dk] ? { ...stored[dk] } : { ...DEFAULT_WELLNESS })

  // Re-sync when wellness hydrates from Supabase (cloud → localStorage → state)
  useEffect(() => {
    if (wellness[dk] && !submitted) {
      setSubmitted(true)
      setDraft({ ...wellness[dk] })
    }
  }, [wellness])

  const displayed    = submitted ? (wellness[dk] || draft) : draft
  const readiness    = calcReadiness(displayed)
  const band         = readinessBand(readiness)
  const showStepZero = diagnostic.highlightReelSent === false

  function handleSubmit() {
    const entry = { ...draft, ts: Date.now() }
    setWellness(prev => ({ ...prev, [dk]: entry }))
    setSubmitted(true)
  }

  function handleEdit() {
    setSubmitted(false)
    if (wellness[dk]) setDraft({ ...wellness[dk] })
  }

  function setField(k, v) {
    setDraft(d => ({ ...d, [k]: v }))
  }

  return (
    <div className="p-4 space-y-4">

      {/* ── Date + session code + readiness score ─────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="font-mono text-neutral-500 text-[10px] tracking-[0.2em]">
            {formatDate(today)}
          </div>
          <div className="font-mono text-white text-xs font-bold tracking-[0.18em] mt-0.5">
            {session.code} · {session.title}
          </div>
        </div>
        <div className="text-right ml-4">
          <div className={`font-mono text-2xl font-bold ${band.textClass}`}>
            {readiness.toFixed(1)}
          </div>
          <div className="font-mono text-[9px] text-neutral-500 tracking-[0.18em]">READINESS</div>
        </div>
      </div>

      {/* ── Readiness band card ───────────────────────────────────── */}
      <Card className="p-3 flex items-start gap-3">
        <div className={`w-2 h-2 mt-0.5 ${band.dotClass} rounded-full flex-shrink-0`} />
        <div>
          <div className={`font-mono text-[10px] font-bold tracking-[0.2em] ${band.textClass}`}>
            {band.label}
          </div>
          <div className="font-sans text-neutral-400 text-sm mt-0.5 leading-snug">
            {band.guidance}
          </div>
        </div>
      </Card>

      {/* ── Step Zero pinned card ─────────────────────────────────── */}
      {showStepZero && (
        <Card className="p-3 border-accent">
          <div className="flex items-start gap-2 mb-2">
            <AlertCircle size={14} className="text-accent flex-shrink-0 mt-0.5" />
            <span className="font-mono text-accent text-[10px] font-bold tracking-[0.2em]">
              STEP ZERO — DO THIS FIRST
            </span>
          </div>
          <p className="font-sans text-sm text-neutral-300 mb-3 leading-snug">
            Send a 90-sec full-game highlight reel to one MLS academy Technical Director. Ask:{' '}
            <em>"What's the single biggest gap between this player and your current U-17 forwards?"</em>
          </p>
          <button
            onClick={() => goTo('diagnostic')}
            className="w-full border border-accent text-accent font-mono text-[10px] font-bold tracking-[0.2em] py-2"
          >
            OPEN DIAGNOSTIC →
          </button>
        </Card>
      )}

      {/* ── Wellness check-in ─────────────────────────────────────── */}
      <div>
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
          WELLNESS CHECK-IN
        </div>

        {submitted ? (
          <button
            onClick={handleEdit}
            className="w-full border border-ink-4 py-2 font-mono text-[10px] text-neutral-400 tracking-[0.2em]"
          >
            EDIT WELLNESS
          </button>
        ) : (
          <Card className="p-3">
            <NumStep
              value={draft.sleepHours}
              onChange={v => setField('sleepHours', v)}
              step={0.5}
              min={4}
              max={12}
              label="SLEEP HOURS"
              suffix="h"
            />
            <Stepper
              value={draft.sleepQuality}
              onChange={v => setField('sleepQuality', v)}
              label="SLEEP QUALITY"
              sub="1 = poor  ·  5 = excellent"
            />
            <Stepper
              value={draft.soreness}
              onChange={v => setField('soreness', v)}
              label="SORENESS"
              sub="1 = none  ·  5 = significant"
            />
            <Stepper
              value={draft.fatigue}
              onChange={v => setField('fatigue', v)}
              label="FATIGUE"
              sub="1 = none  ·  5 = extreme"
            />
            <Stepper
              value={draft.mood}
              onChange={v => setField('mood', v)}
              label="MOOD"
              sub="1 = low  ·  5 = great"
            />
            <Stepper
              value={draft.stress}
              onChange={v => setField('stress', v)}
              label="STRESS"
              sub="1 = none  ·  5 = extreme"
            />
            <button
              onClick={handleSubmit}
              className="w-full bg-accent text-ink-0 font-mono text-[10px] font-bold tracking-[0.2em] py-3 mt-1"
            >
              SUBMIT WELLNESS
            </button>
          </Card>
        )}
      </div>

      {/* ── Today's session card ──────────────────────────────────── */}
      <div>
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-2">
          TODAY'S SESSION
        </div>
        <Card className="p-3">
          <div className="font-sans text-neutral-400 text-sm italic mb-3 leading-snug">
            {session.intent}
          </div>
          <div className="space-y-3 mb-3">
            {session.blocks.map((block, i) => (
              <div key={i} className="flex gap-3">
                <div className="font-mono text-accent text-xs w-4 flex-shrink-0 mt-0.5">{i + 1}</div>
                <div>
                  <div className="font-mono text-white text-[10px] font-bold tracking-[0.15em] uppercase">
                    {block.name}
                  </div>
                  <div className="font-sans text-neutral-400 text-xs mt-0.5 leading-snug">
                    {block.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-1 mb-3">
            {session.pillarFocus.includes('ALL') ? (
              <span className="inline-block font-mono text-[10px] font-bold tracking-[0.2em] px-2 py-0.5 border border-accent text-accent">
                ALL 6
              </span>
            ) : (
              session.pillarFocus.map(pid => {
                const pillar = PILLARS.find(p => p.id === pid)
                return pillar ? <PillarBadge key={pid} pillar={pillar} /> : null
              })
            )}
          </div>
          <button
            onClick={() => goTo('log')}
            className="w-full border border-ink-4 py-2 font-mono text-[10px] text-neutral-400 tracking-[0.2em]"
          >
            OPEN SESSION LOG →
          </button>
        </Card>
      </div>

      {/* ── Philosophy anchor ─────────────────────────────────────── */}
      <Card className="p-3">
        <div className="font-mono text-neutral-600 text-[9px] tracking-[0.18em] uppercase mb-1">
          PHILOSOPHY ANCHOR
        </div>
        <p className="font-sans text-neutral-500 text-xs leading-relaxed">
          You are a Bayern / Ajax #9, not a Barça false-9. Train movement before the ball.
          Penetration over possession. Counterpress within 5 seconds. Decision before reception.
        </p>
      </Card>

    </div>
  )
}
