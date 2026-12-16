import { Link, NavLink } from 'react-router-dom'
import { BookOpen, LoaderCircle, Menu, Moon, NotebookPen, RefreshCw, Sun } from 'lucide-react'
import { useCourse } from '../context/CourseContext'

export default function Navbar({ onMenu }) {
  const { state, dispatch, progressOf, refreshDetails } = useCourse()
  const isRefreshing = state.status === 'loading' || state.status === 'refreshing'
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <button aria-label="Open chapter menu" onClick={onMenu} className="icon-btn lg:hidden"><Menu size={20} /></button>
      <Link to="/" className="flex items-center gap-2 font-serif text-lg font-semibold">
        <BookOpen size={22} className="text-indigo-600 dark:text-violet-400" />Math Course Book
      </Link>
      <div className="ml-auto flex items-center gap-3">
        <NavLink to="/notes" aria-label="Saved notes" className={({ isActive }) => `icon-btn inline-flex items-center gap-2 ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-violet-300' : ''}`}>
          <NotebookPen size={18} /><span className="hidden sm:inline">Notes</span>
        </NavLink>
        <button
          type="button"
          aria-label="Refresh YouTube video information"
          title="Refresh video information"
          disabled={isRefreshing}
          onClick={() => refreshDetails(true)}
          className="icon-btn disabled:cursor-wait disabled:opacity-60"
        >
          {isRefreshing ? <LoaderCircle size={20} className="animate-spin" /> : <RefreshCw size={18} />}
        </button>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-violet-300">
          {progressOf().pct}% complete
        </span>
        <button aria-label="Toggle light or dark mode" onClick={() => dispatch({ type: 'THEME' })} className="icon-btn">
          {state.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  )
}
