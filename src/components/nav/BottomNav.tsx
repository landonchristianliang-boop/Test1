import { motion } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  ClipboardList,
  Film,
  Home,
  MessageSquare,
  Settings2,
  Trophy,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const TABS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/log', label: 'Log', icon: ClipboardList },
  { to: '/decision', label: 'Decide', icon: Zap },
  { to: '/match', label: 'Match', icon: Trophy },
  { to: '/video', label: 'Video', icon: Film },
  { to: '/diagnostic', label: 'Diag', icon: Settings2 },
  { to: '/analytics', label: 'Stats', icon: BarChart3 },
  { to: '/ai', label: 'AI', icon: MessageSquare },
] as const

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 pointer-events-none">
      <div className="mx-auto max-w-[480px] px-2 pointer-events-auto">
        <div className="bg-surface-raised/95 backdrop-blur-md border border-surface-overlay rounded-2xl mb-3 shadow-2xl shadow-black/40">
          <ul className="grid grid-cols-8 gap-0.5 p-1.5">
            {TABS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'relative flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-colors',
                      isActive ? 'text-accent' : 'text-ink-3 hover:text-ink-1',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="tabIndicator"
                          className="absolute inset-0 bg-accent/10 rounded-xl"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <motion.span
                        whileTap={{ scale: 0.92 }}
                        className="relative z-10 flex flex-col items-center gap-0.5"
                      >
                        <Icon size={18} strokeWidth={2.4} />
                        <span className="text-[9px] font-bold tracking-wide">{label}</span>
                      </motion.span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="safe-bottom" />
      </div>
    </nav>
  )
}
