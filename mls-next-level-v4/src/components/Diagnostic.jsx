import { useState } from 'react'
import { CheckSquare, Square, Plus } from 'lucide-react'
import { KEY, useStored } from '../lib/storage.js'
import { Card, SectionHeader } from './ui.jsx'

const ROLES = ['Technical Director', 'Academy Coach', 'Scout', 'Other']

const STATUSES = ['CONTACTED', 'RESPONDED', 'EVALUATED', 'NO RESPONSE']

function statusClass(s) {
  switch (s) {
    case 'CONTACTED':   return 'border-signal-warn text-signal-warn'
    case 'RESPONDED':   return 'border-accent text-accent'
    case 'EVALUATED':   return 'border-signal-good text-signal-good'
    case 'NO RESPONSE': return 'border-neutral-600 text-neutral-600'
    default:            return 'border-ink-4 text-neutral-500'
  }
}

function nextStatus(current) {
  const i = STATUSES.indexOf(current)
  return STATUSES[(i + 1) % STATUSES.length]
}

const EMPTY_FORM = {
  name:     '',
  club:     '',
  role:     'Technical Director',
  feedback: '',
  nextStep: '',
}

export default function Diagnostic() {
  const [diagnostic, setDiagnostic] = useStored(KEY.DIAGNOSTIC, {
    highlightReelSent: false,
    highlightReelDate: null,
    contacts: [],
  })

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ ...EMPTY_FORM })

  function setField(k, v) {
    setForm(f => ({ ...f, [k]: v }))
  }

  function toggleHighlightReel() {
    const sent = !diagnostic.highlightReelSent
    setDiagnostic(d => ({
      ...d,
      highlightReelSent: sent,
      highlightReelDate: sent ? new Date().toISOString().split('T')[0] : null,
    }))
  }

  function handleAddContact() {
    if (!form.name.trim()) return
    const contact = {
      ...form,
      id:     crypto.randomUUID(),
      status: 'CONTACTED',
      addedAt: Date.now(),
    }
    setDiagnostic(d => ({ ...d, contacts: [contact, ...(d.contacts || [])] }))
    setForm({ ...EMPTY_FORM })
    setShowForm(false)
  }

  function cycleStatus(id) {
    setDiagnostic(d => ({
      ...d,
      contacts: (d.contacts || []).map(c =>
        c.id === id ? { ...c, status: nextStatus(c.status) } : c
      ),
    }))
  }

  const contacts = diagnostic.contacts || []

  return (
    <div className="p-4 space-y-5">

      {/* ── Header ───────────────────────────────────────────────── */}
      <SectionHeader
        kicker="STEP ZERO TRACKER"
        title="Diagnostic"
        sub="Track your academy outreach and feedback pipeline."
      />

      {/* ── Highlight reel card ──────────────────────────────────── */}
      <Card className="p-3">
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-3">
          HIGHLIGHT REEL
        </div>
        <button
          onClick={toggleHighlightReel}
          className="flex items-start gap-3 w-full text-left"
        >
          <div className="flex-shrink-0 mt-0.5">
            {diagnostic.highlightReelSent
              ? <CheckSquare size={18} className="text-accent" />
              : <Square size={18} className="text-neutral-500" />
            }
          </div>
          <div>
            <div className={`font-mono text-[10px] font-bold tracking-[0.15em] ${
              diagnostic.highlightReelSent ? 'text-accent' : 'text-neutral-400'
            }`}>
              90-SEC HIGHLIGHT REEL SENT
            </div>
            <div className="font-sans text-xs text-neutral-500 mt-0.5 leading-snug">
              Send to at least one MLS academy Technical Director and ask for their honest gap analysis.
            </div>
            {diagnostic.highlightReelSent && diagnostic.highlightReelDate && (
              <div className="font-mono text-[9px] text-neutral-600 tracking-[0.12em] mt-1">
                MARKED SENT · {diagnostic.highlightReelDate}
              </div>
            )}
          </div>
        </button>
      </Card>

      {/* ── Add contact button ───────────────────────────────────── */}
      <div className="flex justify-between items-center">
        <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase">
          CONTACTS ({contacts.length})
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 border border-accent text-accent font-mono text-[10px] font-bold tracking-[0.15em] px-3 py-1.5"
          >
            <Plus size={12} />
            ADD CONTACT
          </button>
        )}
      </div>

      {/* ── Inline contact form ──────────────────────────────────── */}
      {showForm && (
        <Card className="p-3 space-y-3">
          <div className="font-mono text-[10px] text-accent tracking-[0.2em] font-bold mb-1">
            NEW CONTACT
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="font-mono text-[10px] text-neutral-500 tracking-[0.15em] uppercase mb-1">NAME</div>
              <input
                type="text"
                value={form.name}
                onChange={e => setField('name', e.target.value)}
                placeholder="John Smith"
                className="w-full bg-transparent border border-ink-4 px-3 py-2 font-sans text-sm text-white placeholder-neutral-600 outline-none"
              />
            </div>
            <div>
              <div className="font-mono text-[10px] text-neutral-500 tracking-[0.15em] uppercase mb-1">CLUB</div>
              <input
                type="text"
                value={form.club}
                onChange={e => setField('club', e.target.value)}
                placeholder="Club / Academy"
                className="w-full bg-transparent border border-ink-4 px-3 py-2 font-sans text-sm text-white placeholder-neutral-600 outline-none"
              />
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] text-neutral-500 tracking-[0.15em] uppercase mb-1">ROLE</div>
            <div className="grid grid-cols-2 gap-1">
              {ROLES.map(r => (
                <button
                  key={r}
                  onClick={() => setField('role', r)}
                  className={`py-2 font-mono text-[9px] font-bold tracking-[0.12em] border transition-none ${
                    form.role === r
                      ? 'bg-accent border-accent text-ink-0'
                      : 'border-ink-4 text-neutral-500'
                  }`}
                >
                  {r.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] text-neutral-500 tracking-[0.15em] uppercase mb-1">FEEDBACK RECEIVED</div>
            <textarea
              value={form.feedback}
              onChange={e => setField('feedback', e.target.value)}
              rows={3}
              placeholder="What did they say about the gap between you and their U-17 forwards?"
              className="w-full bg-transparent border border-ink-4 px-3 py-2 font-sans text-sm text-white placeholder-neutral-600 outline-none leading-relaxed"
            />
          </div>

          <div>
            <div className="font-mono text-[10px] text-neutral-500 tracking-[0.15em] uppercase mb-1">NEXT STEP</div>
            <input
              type="text"
              value={form.nextStep}
              onChange={e => setField('nextStep', e.target.value)}
              placeholder="Follow up in 2 weeks, attend tryout, send updated reel…"
              className="w-full bg-transparent border border-ink-4 px-3 py-2 font-sans text-sm text-white placeholder-neutral-600 outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleAddContact}
              disabled={!form.name.trim()}
              className={`flex-1 font-mono text-[10px] font-bold tracking-[0.2em] py-2.5 border transition-none ${
                form.name.trim()
                  ? 'bg-accent border-accent text-ink-0'
                  : 'border-ink-4 text-neutral-600'
              }`}
            >
              SAVE CONTACT
            </button>
            <button
              onClick={() => { setShowForm(false); setForm({ ...EMPTY_FORM }) }}
              className="border border-ink-4 text-neutral-500 font-mono text-[10px] tracking-[0.15em] px-4"
            >
              CANCEL
            </button>
          </div>
        </Card>
      )}

      {/* ── Contact list ─────────────────────────────────────────── */}
      {contacts.length === 0 && !showForm && (
        <Card className="p-6 text-center">
          <div className="font-mono text-neutral-600 text-[10px] tracking-[0.2em]">NO CONTACTS YET</div>
          <div className="font-sans text-neutral-500 text-sm mt-2">
            Add your first academy contact after sending your highlight reel.
          </div>
        </Card>
      )}

      {contacts.length > 0 && (
        <div className="space-y-2">
          {contacts.map(c => (
            <Card key={c.id} className="p-3">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-sans font-bold text-white text-sm tracking-tight">
                    {c.name}
                  </div>
                  <div className="font-mono text-[9px] text-neutral-500 tracking-[0.12em] mt-0.5">
                    {c.role.toUpperCase()}
                    {c.club && <span className="ml-1 text-neutral-600">· {c.club.toUpperCase()}</span>}
                  </div>
                </div>
                <button
                  onClick={() => cycleStatus(c.id)}
                  className={`font-mono text-[9px] font-bold tracking-[0.12em] px-2 py-1 border flex-shrink-0 ${statusClass(c.status)}`}
                >
                  {c.status}
                </button>
              </div>
              {c.feedback?.trim() && (
                <div className="mb-1">
                  <div className="font-mono text-[9px] text-neutral-600 tracking-[0.12em] mb-0.5">FEEDBACK</div>
                  <p className="font-sans text-xs text-neutral-400 leading-snug">{c.feedback}</p>
                </div>
              )}
              {c.nextStep?.trim() && (
                <div>
                  <div className="font-mono text-[9px] text-neutral-600 tracking-[0.12em] mb-0.5">NEXT STEP</div>
                  <p className="font-sans text-xs text-neutral-400 leading-snug">{c.nextStep}</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

    </div>
  )
}
