import { AnimatePresence, motion } from 'framer-motion'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BottomNav } from '@/components/nav/BottomNav'
import { HomePage } from '@/pages/Home'
import { LogPage } from '@/pages/Log'
import { DecisionPage } from '@/pages/Decision'
import { MatchPage } from '@/pages/Match'
import { VideoPage } from '@/pages/Video'
import { DiagnosticPage } from '@/pages/Diagnostic'
import { AnalyticsPage } from '@/pages/Analytics'
import { AICoachPage } from '@/pages/AICoach'
import { useSupabaseSync } from '@/hooks/useSupabaseSync'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
})

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="flex-1"
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/log" element={<LogPage />} />
          <Route path="/decision" element={<DecisionPage />} />
          <Route path="/match" element={<MatchPage />} />
          <Route path="/video" element={<VideoPage />} />
          <Route path="/diagnostic" element={<DiagnosticPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/ai" element={<AICoachPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

function Shell() {
  useSupabaseSync()
  return (
    <div className="mx-auto w-full max-w-[480px] flex flex-col flex-1">
      <AnimatedRoutes />
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <Shell />
      </HashRouter>
    </QueryClientProvider>
  )
}
