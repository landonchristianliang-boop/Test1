import { useState } from 'react'
import { Home, ClipboardList, Zap, Flag, Video, Activity } from 'lucide-react'
import { supabaseEnabled } from './lib/supabase.js'
import HomeScreen from './components/Home.jsx'
import LogScreen from './components/Log.jsx'
import DecisionScreen from './components/Decision.jsx'
import MatchScreen from './components/Match.jsx'
import VideoScreen from './components/Video.jsx'
import DiagnosticScreen from './components/Diagnostic.jsx'

if (!supabaseEnabled) {
  console.log('[mlsnl4] running in local-only mode')
}

const TABS = [
  { id: 'home',       label: 'HOME',  Icon: Home         },
  { id: 'log',        label: 'LOG',   Icon: ClipboardList },
  { id: 'decision',   label: 'DEC',   Icon: Zap          },
  { id: 'match',      label: 'MATCH', Icon: Flag         },
  { id: 'video',      label: 'VIDEO', Icon: Video        },
  { id: 'diagnostic', label: 'DIAG',  Icon: Activity     },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('home')

  return (
    <div className="min-h-screen bg-ink-0 flex justify-center">
      <div className="w-full max-w-[393px] flex flex-col min-h-screen">

        {/* Top bar */}
        <header className="sticky top-0 z-50 bg-ink-0 border-b border-ink-4 flex items-center px-4 h-10 flex-shrink-0">
          <div className="w-2 h-2 bg-accent mr-2 flex-shrink-0" />
          <span className="font-mono text-accent tracking-[0.22em] text-[11px] font-bold">
            MLS NEXT LEVEL
          </span>
          <span className="ml-auto font-mono text-accent-dim text-[10px] tracking-[0.2em]">
            V4.0
          </span>
        </header>

        {/* Screen content */}
        <main className="flex-1 overflow-y-auto pb-20">
          {activeTab === 'home'       && <HomeScreen goTo={setActiveTab} />}
          {activeTab === 'log'        && <LogScreen />}
          {activeTab === 'decision'   && <DecisionScreen />}
          {activeTab === 'match'      && <MatchScreen />}
          {activeTab === 'video'      && <VideoScreen />}
          {activeTab === 'diagnostic' && <DiagnosticScreen />}
        </main>

        {/* Bottom nav — fixed, centered within 393px, iOS safe area aware */}
        <nav
          className="fixed bottom-0 z-50 bg-ink-0 border-t border-ink-4 flex"
          style={{
            width: '100%',
            maxWidth: 393,
            left: '50%',
            transform: 'translateX(-50%)',
            paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          }}
        >
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 min-h-[52px] ${
                  active ? 'text-accent' : 'text-neutral-500'
                }`}
              >
                <Icon size={15} strokeWidth={active ? 2.5 : 1.8} />
                <span className="font-mono text-[9px] tracking-widest font-bold leading-none">
                  {label}
                </span>
              </button>
            )
          })}
        </nav>

      </div>
    </div>
  )
}
