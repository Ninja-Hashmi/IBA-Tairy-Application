import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import LessonView from './components/LessonView'
import { useCourse } from './context/CourseContext'

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { state } = useCourse()
  const location = useLocation()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [location.pathname, reduceMotion])

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar onMenu={() => setMenuOpen(true)} />
      <div className="lg:flex">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        <main className="min-w-0 flex-1 p-4 sm:p-8">
          {state.status === 'error' && (
            <p role="alert" className="mx-auto mb-4 max-w-4xl rounded-xl bg-amber-100 p-3 text-sm text-amber-900">
              Could not load video details from YouTube, so placeholder titles are shown. Check VITE_YOUTUBE_API_KEY in .env.local and restart the dev server.
            </p>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="will-change-[opacity,transform]"
            >
              <Routes location={location}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/lesson/:id" element={<LessonView />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
