import { Link } from 'react-router-dom'
import { BookOpen, Menu, Moon, Sun } from 'lucide-react'
import { useCourse } from '../context/CourseContext'

export default function Navbar({ onMenu }) {
  const { state, dispatch, progressOf } = useCourse()
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <button aria-label="Open chapter menu" onClick={onMenu} className="icon-btn lg:hidden"><Menu size={20} /></button>
      <Link to="/" className="flex items-center gap-2 font-serif text-lg font-semibold">
        <BookOpen size={22} className="text-indigo-600 dark:text-violet-400" />Math Course Book
      </Link>
      <div className="ml-auto flex items-center gap-3">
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
