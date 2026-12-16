import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import YouTube from 'react-youtube'
import { motion } from 'framer-motion'
import { AlertTriangle, Check, ChevronLeft, ChevronRight, NotebookPen } from 'lucide-react'
import { CHAPTERS } from '../data/courseStructure'
import { useCourse } from '../context/CourseContext'
import ProgressBar from './ProgressBar'

export default function LessonView() {
  const { id } = useParams()
  const { lessons, dispatch, progressOf } = useCourse()
  const i = lessons.findIndex((l) => l.id === id)
  const lesson = lessons[i]

  useEffect(() => { if (lesson) { dispatch({ type: 'LAST', id }); window.scrollTo(0, 0) } }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!lesson) return <p>Lesson not found. <Link className="underline" to="/">Back to dashboard</Link></p>

  const chapter = CHAPTERS.find((c) => c.id === lesson.chapter)
  const prev = lessons[i - 1], next = lessons[i + 1]
  const cp = progressOf(lesson.chapter)
  const blocked = lesson.unavailable || !lesson.embeddable

  return (
    <motion.article key={id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }} className="mx-auto max-w-4xl">
      <nav aria-label="Breadcrumb" className="mb-2 text-sm text-slate-500">{chapter.title} &gt; {lesson.section} &gt; {lesson.title}</nav>
      <h1 className="mb-4 font-serif text-3xl font-semibold">{lesson.title}</h1>

      <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
        {blocked ? (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-slate-300">
            <div>
              <AlertTriangle className="mx-auto mb-2" />
              <p>{lesson.unavailable ? 'YouTube has no public data for this video. It may be deleted, private, or the ID is wrong.' : 'The owner disabled embedding for this video.'}</p>
              <a className="mt-2 inline-block underline" href={`https://youtu.be/${id}`} target="_blank" rel="noreferrer">Open on YouTube</a>
            </div>
          </div>
        ) : (
          <YouTube videoId={id} className="absolute inset-0" iframeClassName="h-full w-full" opts={{ playerVars: { rel: 0 } }}
            onEnd={() => dispatch({ type: 'TOGGLE', id, value: true })} />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <motion.button whileTap={{ scale: 0.95 }} aria-pressed={lesson.isCompleted} onClick={() => dispatch({ type: 'TOGGLE', id })}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-indigo-500 ${lesson.isCompleted ? 'bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-500'}`}>
          <Check size={16} />{lesson.isCompleted ? 'Completed' : 'Mark as Completed'}
        </motion.button>
        <div className="min-w-48 flex-1">
          <p className="mb-1 text-xs text-slate-500">{chapter.short}: {cp.done} of {cp.total} done</p>
          <ProgressBar pct={cp.pct} />
        </div>
      </div>

      <section className="card mt-6">
        <h2 className="mb-2 flex items-center gap-2 font-semibold"><NotebookPen size={18} />Personal notes</h2>
        <textarea aria-label="Personal notes" rows={6} value={lesson.notes} onChange={(e) => dispatch({ type: 'NOTE', id, text: e.target.value })}
          placeholder="Write formulas, key steps, or questions. Notes save automatically."
          className="w-full resize-y rounded-xl border border-slate-200 bg-transparent p-3 outline-none focus:border-indigo-500 dark:border-slate-700" />
      </section>

      <div className="mt-6 flex justify-between">
        {prev ? <Link to={`/lesson/${prev.id}`} className="nav-btn"><ChevronLeft size={16} />Previous</Link> : <span />}
        {next ? <Link to={`/lesson/${next.id}`} className="nav-btn">Next<ChevronRight size={16} /></Link> : <span />}
      </div>
    </motion.article>
  )
}
