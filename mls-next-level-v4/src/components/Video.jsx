import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { KEY, useStored } from '../lib/storage.js'
import { ELITE_CF_REFERENCE } from '../data/elite-cf.js'
import { Card, SectionHeader } from './ui.jsx'

const EMPTY_NOTE = () => ({ ts: '', text: '' })

const EMPTY_DRAFT = {
  title:  '',
  url:    '',
  refPlayer: null,
  notes:  [EMPTY_NOTE()],
}

function RefChip({ name }) {
  return (
    <span className="font-mono text-[9px] font-bold tracking-[0.15em] px-2 py-0.5 border border-accent text-accent">
      {name.split(' ').pop().toUpperCase()}
    </span>
  )
}

export default function VideoLog() {
  const [videos, setVideos] = useStored(KEY.VIDEOS, [])
  const [activeTab, setActiveTab] = useState('own')
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState({ ...EMPTY_DRAFT, notes: [EMPTY_NOTE()] })

  const isElite  = activeTab === 'elite'
  const filtered = videos.filter(v => v.type === activeTab)

  function setField(k, v) {
    setDraft(d => ({ ...d, [k]: v }))
  }

  function setNote(i, k, v) {
    setDraft(d => {
      const notes = [...d.notes]
      notes[i] = { ...notes[i], [k]: v }
      return { ...d, notes }
    })
  }

  function addNote() {
    setDraft(d => ({ ...d, notes: [...d.notes, EMPTY_NOTE()] }))
  }

  function removeNote(i) {
    setDraft(d => ({
      ...d,
      notes: d.notes.length > 1 ? d.notes.filter((_, idx) => idx !== i) : d.notes,
    }))
  }

  function handleSave() {
    if (!draft.title.trim()) return
    const entry = {
      ...draft,
      type: activeTab,
      id:   crypto.randomUUID(),
      savedAt: Date.now(),
    }
    setVideos(prev => [entry, ...prev])
    setDraft({ ...EMPTY_DRAFT, notes: [EMPTY_NOTE()] })
    setAdding(false)
  }

  function handleCancel() {
    setDraft({ ...EMPTY_DRAFT, notes: [EMPTY_NOTE()] })
    setAdding(false)
  }

  return (
    <div className="p-4 space-y-4">

      {/* ── Header ───────────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <SectionHeader title="Video Log" sub="Own footage and elite CF study." />
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1.5 border border-accent text-accent font-mono text-[10px] font-bold tracking-[0.15em] px-3 py-2 flex-shrink-0"
          >
            <Plus size={12} />
            ADD
          </button>
        )}
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────── */}
      <div className="flex border border-ink-4">
        {['own', 'elite'].map(tab => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setAdding(false) }}
            className={`flex-1 py-2 font-mono text-[10px] font-bold tracking-[0.2em] transition-none ${
              activeTab === tab
                ? 'bg-accent text-ink-0'
                : 'text-neutral-500'
            }`}
          >
            {tab === 'own' ? 'OWN MATCHES' : 'ELITE CF'}
          </button>
        ))}
      </div>

      {/* ── Elite reference rotation ─────────────────────────────── */}
      {isElite && !adding && (
        <Card className="p-3">
          <div className="font-mono text-[10px] text-neutral-500 tracking-[0.2em] uppercase mb-3">
            ROTATION REFERENCE
          </div>
          <div className="space-y-2">
            {ELITE_CF_REFERENCE.map(p => (
              <div key={p.name} className="flex items-start gap-3">
                <div className="font-mono text-accent text-[10px] font-bold tracking-[0.1em] w-16 flex-shrink-0 leading-snug">
                  {p.name.split(' ').pop().toUpperCase()}
                </div>
                <div>
                  <div className="font-mono text-[9px] text-neutral-600 tracking-[0.12em]">{p.club.toUpperCase()}</div>
                  <div className="font-sans text-xs text-neutral-400 leading-snug mt-0.5">{p.focus}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Add form ─────────────────────────────────────────────── */}
      {adding && (
        <Card className="p-3 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <div className="font-mono text-[10px] text-accent tracking-[0.2em] font-bold">
              {isElite ? 'ADD ELITE CLIP' : 'ADD OWN CLIP'}
            </div>
            <button onClick={handleCancel} className="text-neutral-600">
              <X size={14} />
            </button>
          </div>

          {/* Title */}
          <div>
            <div className="font-mono text-[10px] text-neutral-500 tracking-[0.18em] uppercase mb-1">TITLE</div>
            <input
              type="text"
              value={draft.title}
              onChange={e => setField('title', e.target.value)}
              placeholder={isElite ? 'Lewandowski — first-touch finish' : 'vs FC Dallas U-15'}
              className="w-full bg-transparent border border-ink-4 px-3 py-2 font-sans text-sm text-white placeholder-neutral-600 outline-none"
            />
          </div>

          {/* URL */}
          <div>
            <div className="font-mono text-[10px] text-neutral-500 tracking-[0.18em] uppercase mb-1">
              URL / LOCAL REF
            </div>
            <input
              type="text"
              value={draft.url}
              onChange={e => setField('url', e.target.value)}
              placeholder="https:// or filename"
              className="w-full bg-transparent border border-ink-4 px-3 py-2 font-sans text-sm text-white placeholder-neutral-600 outline-none"
            />
          </div>

          {/* Reference player picker — elite only */}
          {isElite && (
            <div>
              <div className="font-mono text-[10px] text-neutral-500 tracking-[0.18em] uppercase mb-1">
                REFERENCE PLAYER
              </div>
              <div className="flex flex-wrap gap-1">
                {ELITE_CF_REFERENCE.map(p => {
                  const last    = p.name.split(' ').pop()
                  const selected = draft.refPlayer === p.name
                  return (
                    <button
                      key={p.name}
                      onClick={() => setField('refPlayer', selected ? null : p.name)}
                      className={`font-mono text-[10px] font-bold tracking-[0.15em] px-2 py-1 border transition-none ${
                        selected
                          ? 'bg-accent border-accent text-ink-0'
                          : 'border-ink-4 text-neutral-500'
                      }`}
                    >
                      {last.toUpperCase()}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Timestamped notes */}
          <div>
            <div className="font-mono text-[10px] text-neutral-500 tracking-[0.18em] uppercase mb-2">
              TIMESTAMPED NOTES
            </div>
            <div className="space-y-2">
              {draft.notes.map((note, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <input
                    type="text"
                    value={note.ts}
                    onChange={e => setNote(i, 'ts', e.target.value)}
                    placeholder="00:00"
                    maxLength={5}
                    className="w-14 bg-transparent border border-ink-4 px-2 py-1.5 font-mono text-xs text-accent placeholder-neutral-600 outline-none text-center"
                  />
                  <textarea
                    value={note.text}
                    onChange={e => setNote(i, 'text', e.target.value)}
                    rows={2}
                    placeholder="What happened at this timestamp?"
                    className="flex-1 bg-transparent border border-ink-4 px-2 py-1.5 font-sans text-xs text-white placeholder-neutral-600 outline-none leading-relaxed"
                  />
                  {draft.notes.length > 1 && (
                    <button onClick={() => removeNote(i)} className="text-neutral-600 mt-1 flex-shrink-0">
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={addNote}
              className="mt-2 font-mono text-[9px] text-neutral-500 tracking-[0.15em] border border-ink-4 px-3 py-1.5"
            >
              + ADD TIMESTAMP
            </button>
          </div>

          <button
            onClick={handleSave}
            disabled={!draft.title.trim()}
            className={`w-full font-mono text-[10px] font-bold tracking-[0.2em] py-3 border transition-none ${
              draft.title.trim()
                ? 'bg-accent border-accent text-ink-0'
                : 'border-ink-4 text-neutral-600'
            }`}
          >
            SAVE CLIP
          </button>
        </Card>
      )}

      {/* ── Video list ───────────────────────────────────────────── */}
      {!adding && (
        filtered.length === 0 ? (
          <Card className="p-6 text-center">
            <div className="font-mono text-neutral-600 text-[10px] tracking-[0.2em]">NO CLIPS LOGGED</div>
            <div className="font-sans text-neutral-500 text-sm mt-2">
              {isElite
                ? 'Add elite CF study clips to build your mental model.'
                : 'Add your own match clips to review performance.'}
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map(v => (
              <Card key={v.id} className="p-3">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="font-sans font-bold text-white text-sm tracking-tight leading-snug">
                    {v.title}
                  </div>
                  {v.refPlayer && <RefChip name={v.refPlayer} />}
                </div>
                {v.url && (
                  <div className="font-mono text-[10px] text-neutral-500 mb-2 break-all">
                    {v.url}
                  </div>
                )}
                {v.notes?.filter(n => n.ts || n.text).length > 0 && (
                  <div className="space-y-1 mt-2">
                    {v.notes.filter(n => n.ts || n.text).map((n, i) => (
                      <div key={i} className="flex gap-2">
                        {n.ts && (
                          <span className="font-mono text-[10px] text-accent font-bold flex-shrink-0">
                            {n.ts}
                          </span>
                        )}
                        {n.text && (
                          <span className="font-sans text-xs text-neutral-400 leading-snug">{n.text}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )
      )}

    </div>
  )
}
