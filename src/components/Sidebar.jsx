import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, ChevronDown, Circle, GraduationCap, Search } from 'lucide-react'
import { CHAPTERS, DIFFICULTIES } from '../data/courseStructure'
import { useCourse } from '../context/CourseContext'

// Chapter -> section -> lesson tree. Collapsible; drawer on mobile.
export default function Sidebar({ open, onClose }) {
  const { lessons, state } = useCourse()
  const [closed, setClosed] = useState({})
  const [difficulty, setDifficulty] = useState('All')
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLowerCase()

  const visibleChapterIds = CHAPTERS
    .filter((chapter) => difficulty === 'All' || chapter.difficulty === difficulty)
    .map((chapter) => chapter.id)

  const visibleLessons = (chapterId) => lessons.filter((lesson) =>
    lesson.chapter === chapterId &&
    (normalizedQuery === '' ||
      lesson.title?.toLowerCase().includes(normalizedQuery) ||
      CHAPTERS.find((chapter) => chapter.id === chapterId)?.title.toLowerCase().includes(normalizedQuery)),
  )

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside aria-label="Course chapters" className={`fixed inset-y-0 left-0 z-40 w-72 overflow-y-auto border-r border-slate-200 bg-white p-3 pt-16 transition-transform dark:border-slate-800 dark:bg-slate-950 lg:sticky lg:top-14 lg:z-0 lg:h-[calc(100vh-3.5rem)] lg:translate-x-0 lg:pt-3 ${open ? '' : '-translate-x-full'}`}>
        <NavLink to="/past-papers" onClick={onClose}
          className={({ isActive }) => `mb-3 flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-violet-300' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
          <GraduationCap size={18} className="shrink-0" />
          <span>Past Papers &amp; Preparation</span>
        </NavLink>
        <label className="mb-2 flex items-center gap-2 rounded-lg border border-slate-200 px-2 dark:border-slate-800">
          <Search size={15} className="text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lessons"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none" />
        </label>
        <div className="mb-3 flex gap-1 overflow-x-auto" aria-label="Filter by difficulty">
          {['All', ...DIFFICULTIES].map((level) => (
            <button key={level} onClick={() => setDifficulty(level)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${difficulty === level ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
              {level}
            </button>
          ))}
        </div>
        {['Beginner', 'Intermediate', 'Advanced'].map((level) => {
          const levelChapters = CHAPTERS.filter((chapter) => visibleChapterIds.includes(chapter.id) && chapter.difficulty === level)
          if (!levelChapters.length) return null
          return (
            <div key={level} className="mb-3">
              <p className="mb-1 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">{level}</p>
              {levelChapters.map((chapter) => {
                const chapterLessons = visibleLessons(chapter.id)
                if (!chapterLessons.length) return null
                const isOpen = !closed[chapter.id]
                return (
                  <div key={chapter.id} className="mb-1">
                    <button aria-expanded={isOpen} onClick={() => setClosed((current) => ({ ...current, [chapter.id]: isOpen }))}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">
                      {chapter.title}<ChevronDown size={16} className={`shrink-0 transition-transform ${isOpen ? '' : '-rotate-90'}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pl-2">
                          {chapterLessons.map((lesson) => (
                            <NavLink key={lesson.id} to={`/lesson/${lesson.id}`} onClick={onClose}
                              className={({ isActive }) => `flex items-start gap-2 rounded-lg px-2 py-1.5 text-sm ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-violet-300' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                              {lesson.isCompleted ? <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" /> : <Circle size={16} className="mt-0.5 shrink-0 text-slate-400" />}
                              {state.status === 'loading' ? <span className="mt-1 h-3.5 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" /> : <span>{lesson.title}</span>}
                            </NavLink>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          )
        })}
      </aside>
    </>
  )
}
