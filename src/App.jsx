import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import LessonsPage from './components/LessonsPage'
import LessonView from './components/LessonView'
import NotesPage from './components/NotesPage'
import PastPapersPage from './components/PastPapersPage'
import VideoCoursesPage from './components/VideoCoursesPage'
import { useCourse } from './context/CourseContext'

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { state } = useCourse()
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const youtubeErrorMessage = state.error === 'Missing YOUTUBE_API_KEY'
    ? 'YouTube API key is missing. Add YOUTUBE_API_KEY to .env.local and restart the dev server.'
    : state.error?.startsWith('YouTube API error 403')
      ? 'YouTube rejected the API request (403). Check that YouTube Data API v3 is enabled, the key is valid, its HTTP referrer restrictions allow this site, and quota is available.'
      : state.error?.startsWith('YouTube API error 400') || state.error?.startsWith('YouTube API error 401')
        ? 'YouTube rejected the API key or request. Verify the key in .env.local, then restart the dev server.'
        : 'Could not reach the YouTube API. Check your internet connection and browser network restrictions, then reload.'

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
              {youtubeErrorMessage} {Object.keys(state.details).length > 0 ? 'Previously cached video information is shown where available.' : 'Placeholder titles are shown until video details load.'}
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
                <Route path="/lessons" element={<LessonsPage />} />
                <Route path="/video-courses" element={<VideoCoursesPage />} />
                <Route path="/lesson/:id" element={<LessonView />} />
                <Route path="/notes" element={<NotesPage />} />
                <Route path="/past-papers" element={<PastPapersPage />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
