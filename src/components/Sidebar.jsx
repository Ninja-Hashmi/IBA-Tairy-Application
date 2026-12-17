import { useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, ChevronDown, Circle } from 'lucide-react'
import { CHAPTERS } from '../data/courseStructure'
import { useCourse } from '../context/CourseContext'

// Chapter -> section -> lesson tree. Collapsible; drawer on mobile.
export default function Sidebar({ open, onClose }) {
  const { lessons, state } = useCourse()
  const [closed, setClosed] = useState({})
  const [sidebarWidth, setSidebarWidth] = useState(288)
  const resizeStart = useRef(null)

  const startResize = (event) => {
    event.preventDefault()
    resizeStart.current = { x: event.clientX, width: sidebarWidth }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const resize = (event) => {
    if (!resizeStart.current) return
    const nextWidth = resizeStart.current.width + event.clientX - resizeStart.current.x
    setSidebarWidth(Math.min(440, Math.max(240, nextWidth)))
  }

  const stopResize = () => { resizeStart.current = null }

  const resizeWithKeyboard = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      setSidebarWidth((width) => Math.min(440, Math.max(240, width + (event.key === 'ArrowRight' ? 16 : -16))))
    }
  }

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside
        aria-label="Course chapters"
        style={{ width: `${sidebarWidth}px` }}
        className={`fixed inset-y-0 left-0 z-40 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-3 pt-16 transition-transform dark:border-slate-800 dark:bg-slate-950 lg:sticky lg:top-14 lg:z-0 lg:h-[calc(100vh-3.5rem)] lg:translate-x-0 lg:pt-3 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">Course lessons</p>
        {['Beginner', 'Intermediate', 'Advanced'].map((level) => {
          const levelChapters = CHAPTERS.filter((chapter) => chapter.difficulty === level)
          if (!levelChapters.length) return null
          return (
            <div key={level} className="mb-3">
              <p className="mb-1 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">{level}</p>
              {levelChapters.map((chapter) => {
                const chapterLessons = lessons.filter((lesson) => lesson.chapter === chapter.id)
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
        <div
          role="separator"
          aria-label="Resize lesson sidebar"
          aria-orientation="vertical"
          aria-valuemin={240}
          aria-valuemax={440}
          aria-valuenow={sidebarWidth}
          tabIndex={0}
          onPointerDown={startResize}
          onPointerMove={resize}
          onPointerUp={stopResize}
          onPointerCancel={stopResize}
          onKeyDown={resizeWithKeyboard}
          className="absolute inset-y-0 right-0 hidden w-1 cursor-col-resize touch-none bg-transparent transition-colors hover:bg-indigo-400/60 focus-visible:bg-indigo-500 focus-visible:outline-none lg:block"
        />
      </aside>
    </>
  )
}
