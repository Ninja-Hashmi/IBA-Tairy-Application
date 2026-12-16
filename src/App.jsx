import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import LessonView from './components/LessonView'
import { useCourse } from './context/CourseContext'

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { state } = useCourse()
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
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/lesson/:id" element={<LessonView />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
