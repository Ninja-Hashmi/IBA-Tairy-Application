import { lazy, Suspense, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { useCourseMeta } from './context/CourseContext'

const Dashboard = lazy(() => import('./components/Dashboard'))
const LessonsPage = lazy(() => import('./components/LessonsPage'))
const LessonView = lazy(() => import('./components/LessonView'))
const NotesPage = lazy(() => import('./components/NotesPage'))
const PastPapersPage = lazy(() => import('./components/PastPapersPage'))
const VideoCoursesPage = lazy(() => import('./components/VideoCoursesPage'))

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { error, hasVideoDetails } = useCourseMeta()
  const location = useLocation()
  const youtubeErrorMessage = error === 'Missing YOUTUBE_API_KEY'
    ? 'YouTube API key is missing. Add YOUTUBE_API_KEY to .env.local and restart the dev server.'
    : error?.includes('YouTube API error 403')
      ? 'YouTube rejected the API request (403). Check that YouTube Data API v3 is enabled, the key is valid, its HTTP referrer restrictions allow this site, and quota is available.'
      : error?.includes('not configured on the server')
        ? 'The YouTube API key is not configured in the server environment.'
        : error?.includes('YouTube API error 400') || error?.includes('YouTube API error 401')
        ? 'YouTube rejected the API key or request. Verify the key in .env.local, then restart the dev server.'
        : 'Could not reach the YouTube API. Check your internet connection and browser network restrictions, then reload.'

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar onMenu={() => setMenuOpen(true)} />
      <div className="lg:flex">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        <main className="min-w-0 flex-1 p-4 sm:p-8">
          {error && (
            <p role="alert" className="mx-auto mb-4 max-w-4xl rounded-xl bg-amber-100 p-3 text-sm text-amber-900">
              {youtubeErrorMessage} {hasVideoDetails ? 'Previously cached video information is shown where available.' : 'Placeholder titles are shown until video details load.'}
            </p>
          )}
          <div key={location.pathname} className="page-enter">
            <Suspense fallback={<div className="mx-auto max-w-5xl animate-pulse space-y-4" aria-label="Loading page"><div className="h-40 rounded-3xl bg-slate-200 dark:bg-slate-900" /><div className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-900" /></div>}>
              <Routes location={location}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/lessons" element={<LessonsPage />} />
                <Route path="/video-courses" element={<VideoCoursesPage />} />
                <Route path="/lesson/:id" element={<LessonView />} />
                <Route path="/notes" element={<NotesPage />} />
                <Route path="/past-papers" element={<PastPapersPage />} />
              </Routes>
            </Suspense>
          </div>
        </main>
      </div>
      <Analytics />
    </div>
  )
}
