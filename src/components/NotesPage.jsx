import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AlertTriangle, ArrowRight, NotebookPen, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CHAPTERS } from '../data/courseStructure'
import { useCourseActions, useCourseLessons } from '../context/CourseContext'

function DeleteNoteDialog({ title, onCancel, onConfirm }) {
  const cancelButtonRef = useRef(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    cancelButtonRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])

  const keepFocusInside = (event) => {
    if (event.key !== 'Tab') return
    const buttons = event.currentTarget.querySelectorAll('button:not([disabled])')
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.16 }}
      onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}
    >
      <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-note-title"
        aria-describedby="delete-note-description"
        onKeyDown={keepFocusInside}
        initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
        transition={{ duration: reduceMotion ? 0 : 0.18 }}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            <AlertTriangle size={22} />
          </span>
          <div>
            <h2 id="delete-note-title" className="font-serif text-xl font-semibold">Delete note?</h2>
            <p id="delete-note-description" className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Are you sure you want to delete this note?
            </p>
            <p className="mt-2 break-words text-sm font-medium">{title}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button ref={cancelButtonRef} type="button" onClick={onCancel} className="nav-btn justify-center">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-rose-500">
            <Trash2 size={16} />Yes, Delete
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function NotesPage() {
  const lessons = useCourseLessons()
  const { dispatch } = useCourseActions()
  const [selectedNote, setSelectedNote] = useState(null)
  const savedNotes = lessons.filter((lesson) => lesson.notes.trim())
  const cancelDelete = () => setSelectedNote(null)
  const confirmDelete = () => {
    if (!selectedNote) return
    dispatch({ type: 'DELETE_NOTE', id: selectedNote.id })
    setSelectedNote(null)
  }

  return (
    <>
      <div className="mx-auto max-w-4xl space-y-6">
        <header>
          <h1 className="flex items-center gap-3 font-serif text-3xl font-semibold">
            <NotebookPen className="text-indigo-600 dark:text-violet-400" />
            Saved notes
          </h1>
          <p className="mt-2 text-sm text-slate-500">{savedNotes.length} {savedNotes.length === 1 ? 'lesson' : 'lessons'} with saved notes</p>
        </header>

        {savedNotes.length ? (
          <div className="space-y-4">
            {savedNotes.map((lesson) => {
              const chapter = CHAPTERS.find((item) => item.id === lesson.chapter)
              return (
                <article key={lesson.id} className="card">
                  <p className="mb-1 text-xs font-medium text-slate-500">{chapter?.title} · {lesson.section}</p>
                  <h2 className="font-serif text-xl font-semibold">{lesson.title}</h2>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-300">{lesson.notes}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <Link to={`/lesson/${lesson.id}`} className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-violet-400">
                      Open lesson <ArrowRight size={16} />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Delete note for ${lesson.title}`}
                      onClick={() => setSelectedNote({ id: lesson.id, title: lesson.title })}
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 hover:text-rose-800 focus-visible:outline-2 focus-visible:outline-rose-500 dark:text-rose-300 dark:hover:bg-rose-950/60 dark:hover:text-rose-200"
                    >
                      <Trash2 size={16} />Delete
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <section className="card">
            <h2 className="font-semibold">No saved notes yet</h2>
            <p className="mt-1 text-sm text-slate-500">Save notes from any lesson and they’ll be collected here.</p>
            {lessons[0] && (
              <Link to={`/lesson/${lessons[0].id}`} className="nav-btn mt-4">
                Start a lesson <ArrowRight size={16} />
              </Link>
            )}
          </section>
        )}
      </div>
      <AnimatePresence>
        {selectedNote && (
          <DeleteNoteDialog
            key={selectedNote.id}
            title={selectedNote.title}
            onCancel={cancelDelete}
            onConfirm={confirmDelete}
          />
        )}
      </AnimatePresence>
    </>
  )
}
