// ─── Card ──────────────────────────────────────────────────────────────────
export function Card({ children, className = '' }) {
  return (
    <div className={`border border-ink-4 bg-ink-2 ${className}`}>
      {children}
    </div>
  )
}

// ─── SectionHeader ─────────────────────────────────────────────────────────
export function SectionHeader({ kicker, title, sub }) {
  return (
    <div className="mb-4">
      {kicker && (
        <div className="font-mono text-accent text-[10px] tracking-[0.22em] uppercase font-bold mb-1">
          {kicker}
        </div>
      )}
      {title && (
        <div className="font-sans font-bold text-white tracking-tight text-lg leading-tight">
          {title}
        </div>
      )}
      {sub && (
        <div className="font-sans text-neutral-500 text-sm mt-0.5 leading-snug">
          {sub}
        </div>
      )}
    </div>
  )
}

// ─── Stepper ───────────────────────────────────────────────────────────────
// Number readout (right) + labeled button row. Default range 1–5.
export function Stepper({ value, onChange, min = 1, max = 5, label, sub }) {
  const steps = []
  for (let i = min; i <= max; i++) steps.push(i)

  return (
    <div className="mb-3">
      <div className="flex items-baseline justify-between mb-1">
        {label && (
          <span className="font-mono text-[10px] text-neutral-400 tracking-[0.18em] uppercase">
            {label}
          </span>
        )}
        <span className="font-mono text-accent text-base font-bold ml-auto">
          {value}
        </span>
      </div>
      {sub && (
        <div className="font-sans text-[11px] text-neutral-600 mb-1">{sub}</div>
      )}
      <div className="flex gap-1">
        {steps.map(s => (
          <button
            key={s}
            onClick={() => onChange(s)}
            className={`flex-1 h-9 font-mono text-xs font-bold border transition-none ${
              value === s
                ? 'bg-accent border-accent text-ink-0'
                : 'border-ink-4 text-neutral-500 bg-transparent'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── NumStep ───────────────────────────────────────────────────────────────
// Decrement / value display / increment. For continuous values like sleep hours.
export function NumStep({ value, onChange, step = 1, min = 0, max = 100, label, suffix }) {
  const dec = () => onChange(Math.round((Math.max(min, value - step)) * 10) / 10)
  const inc = () => onChange(Math.round((Math.min(max, value + step)) * 10) / 10)

  return (
    <div className="mb-3">
      {label && (
        <div className="font-mono text-[10px] text-neutral-400 tracking-[0.18em] uppercase mb-1">
          {label}
        </div>
      )}
      <div className="flex items-center border border-ink-4">
        <button
          onClick={dec}
          className="w-11 h-10 font-mono text-white text-lg flex items-center justify-center border-r border-ink-4 flex-shrink-0"
          aria-label="decrease"
        >
          −
        </button>
        <span className="flex-1 text-center font-mono text-accent font-bold text-lg tracking-[0.1em]">
          {value}
          {suffix && (
            <span className="text-[11px] text-neutral-500 ml-1 font-normal">{suffix}</span>
          )}
        </span>
        <button
          onClick={inc}
          className="w-11 h-10 font-mono text-white text-lg flex items-center justify-center border-l border-ink-4 flex-shrink-0"
          aria-label="increase"
        >
          +
        </button>
      </div>
    </div>
  )
}

// ─── FiveScale ─────────────────────────────────────────────────────────────
// Plain 1–5 button row, no label. Lime when active.
export function FiveScale({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`flex-1 h-9 font-mono text-xs font-bold border transition-none ${
            value === n
              ? 'bg-accent border-accent text-ink-0'
              : 'border-ink-4 text-neutral-500 bg-transparent'
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  )
}

// ─── PillarBadge ───────────────────────────────────────────────────────────
// Core pillars: lime fill. Support pillars: muted gray.
export function PillarBadge({ pillar }) {
  const isCore = pillar.weight === 'core'
  return (
    <span
      className={`inline-block font-mono text-[10px] font-bold tracking-[0.2em] px-2 py-0.5 border ${
        isCore
          ? 'bg-accent border-accent text-ink-0'
          : 'border-ink-4 text-neutral-500 bg-ink-3'
      }`}
    >
      {pillar.short}
    </span>
  )
}
