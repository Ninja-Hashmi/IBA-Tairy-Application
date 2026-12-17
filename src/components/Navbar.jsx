import { Link, NavLink, useLocation } from 'react-router-dom'
import { LoaderCircle, Menu, Moon, NotebookPen, RefreshCw, Sun } from 'lucide-react'
import monogram from '../assets/images/images.jpg'
import { useCourseActions, useCourseMeta, useCourseProgress, useCourseTheme } from '../context/CourseContext'

export default function Navbar({ onMenu }) {
  const theme = useCourseTheme()
  const { dispatch, refreshDetails } = useCourseActions()
  const progressOf = useCourseProgress()
  const { status } = useCourseMeta()
  const { pathname } = useLocation()
  const isRefreshing = status === 'refreshing'
  const isLessonsActive = pathname === '/lessons' || pathname.startsWith('/lesson/')
  return (
    <header className="sticky top-0 z-30 flex min-h-14 flex-wrap items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-2 shadow-md shadow-slate-900/5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 dark:shadow-black/20 sm:h-14 sm:flex-nowrap sm:py-0">
      <div className="flex min-w-0 items-center gap-2">
        <button aria-label="Open chapter menu" onClick={onMenu} className="icon-btn lg:hidden"><Menu size={20} /></button>
        <Link to="/" aria-label="Uni Prep_Lib home" className="flex items-center gap-2 whitespace-nowrap">
          <img src={monogram} alt="Uni Prep_Lib monogram" className="size-10 shrink-0 rounded-lg bg-white object-contain shadow-sm" />
          <span className="hidden max-w-48 text-sm font-semibold leading-tight sm:inline md:max-w-none md:font-serif md:text-base">Uni Prep_Lib</span>
        </Link>
      </div>
      <nav aria-label="Main navigation" className="order-3 -mx-4 flex w-[calc(100%+2rem)] items-center gap-1 overflow-x-auto border-t border-slate-200 px-4 pt-2 dark:border-slate-800 sm:order-none sm:mx-0 sm:w-auto sm:border-0 sm:px-0 sm:pt-0">
        <NavLink to="/video-courses" className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-violet-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
          Video Courses
        </NavLink>
        <NavLink to="/lessons" className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${isLessonsActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-violet-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
          Lessons
        </NavLink>
        <NavLink to="/past-papers" className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-violet-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
          Past Papers &amp; Preparation
        </NavLink>
      </nav>
      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <NavLink to="/notes" aria-label="Saved notes" className={({ isActive }) => `icon-btn inline-flex items-center gap-2 ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-violet-300' : ''}`}>
          <NotebookPen size={18} /><span className="hidden sm:inline">Notes</span>
        </NavLink>
        <button
          type="button"
          aria-label="Refresh YouTube video information"
          title="Refresh video information"
          disabled={isRefreshing}
          onClick={refreshDetails}
          className="icon-btn disabled:cursor-wait disabled:opacity-60"
        >
          {isRefreshing ? <LoaderCircle size={20} className="animate-spin" /> : <RefreshCw size={18} />}
        </button>
        <span className="hidden rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-violet-300 md:inline-flex">
          {progressOf().pct}% complete
        </span>
        <button aria-label="Toggle light or dark mode" onClick={() => dispatch({ type: 'THEME' })} className="icon-btn">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  )
}
