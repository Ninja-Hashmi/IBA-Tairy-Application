import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import YouTube from 'react-youtube'
import { AlertTriangle, Check, ChevronLeft, ChevronRight, NotebookPen, Save } from 'lucide-react'
import { CHAPTERS } from '../data/courseStructure'
import { useCourseActions, useCourseLessons, useCourseProgress, useCourseState } from '../context/CourseContext'
import ProgressBar from './ProgressBar'

function LessonNotes({ id, savedNote, dispatch }) {
  const [draft, setDraft] = useState(savedNote)
  const [feedback, setFeedback] = useState('')
  const [feedbackType, setFeedbackType] = useState('status')

  const saveNote = () => {
    const text = draft.trim()
    if (!text) {
      setFeedback('Write a note before saving.')
      setFeedbackType('error')
      return
    }

    dispatch({ type: 'SAVE_NOTE', id, text })
    setDraft(text)
    setFeedback('Note saved.')
    setFeedbackType('status')
  }

  return (
    <section className="card mt-6">
      <h2 className="mb-2 flex items-center gap-2 font-semibold"><NotebookPen size={18} />Personal notes</h2>
      <form onSubmit={(event) => { event.preventDefault(); saveNote() }}>
        <textarea
          aria-label="Personal notes"
          rows={6}
          value={draft}
          onChange={(event) => { setDraft(event.target.value); setFeedback('') }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              saveNote()
            }
          }}
          placeholder="Write formulas, key steps, or questions. Press Enter or click Save."
          className="w-full resize-y rounded-xl border border-slate-200 bg-transparent p-3 outline-none focus:border-indigo-500 dark:border-slate-700"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p aria-live="polite" className={`min-h-5 text-sm ${feedbackType === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {feedback}
          </p>
          <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-indigo-500">
            <Save size={16} />Save
          </button>
        </div>
      </form>
    </section>
  )
}

export default function LessonView() {
  const { id } = useParams()
  const lessons = useCourseLessons()
  const state = useCourseState()
  const { dispatch, ensureDetails } = useCourseActions()
  const progressOf = useCourseProgress()
  const i = lessons.findIndex((l) => l.id === id)
  const lesson = lessons[i]
  const playerRef = useRef(null)
  const lastProgressRef = useRef(0)
  const savedProgress = state.history.find((entry) => entry.id === id)?.progress ?? 0

  const savePlaybackProgress = useCallback((force = false) => {
    const player = playerRef.current
    if (!player) return
    const duration = player.getDuration()
    const currentTime = player.getCurrentTime()
    if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(currentTime)) return

    const progress = Math.min(100, Math.floor((currentTime / duration) * 100))
    if (progress > lastProgressRef.current && (force || progress >= lastProgressRef.current + 5 || progress === 100)) {
      lastProgressRef.current = progress
      dispatch({ type: 'WATCH_PROGRESS', id, progress })
    }
  }, [dispatch, id])

  useEffect(() => {
    if (!lesson) return
    dispatch({ type: 'LAST', id })
    window.scrollTo(0, 0)
    ensureDetails([id])
  }, [id, ensureDetails]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    playerRef.current = null
    lastProgressRef.current = savedProgress
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!lesson || lesson.unavailable || !lesson.embeddable) return undefined
    const interval = window.setInterval(() => savePlaybackProgress(), 5000)
    return () => {
      window.clearInterval(interval)
      savePlaybackProgress()
    }
  }, [id, lesson?.unavailable, lesson?.embeddable, savePlaybackProgress])

  if (!lesson) return <p>Lesson not found. <Link className="underline" to="/">Back to dashboard</Link></p>

  const chapter = CHAPTERS.find((c) => c.id === lesson.chapter)
  const prev = lessons[i - 1], next = lessons[i + 1]
  const cp = progressOf(lesson.chapter)
  const blocked = lesson.unavailable || !lesson.embeddable

  return (
    <article key={id} className="lesson-enter mx-auto max-w-4xl">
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
            onReady={(event) => { playerRef.current = event.target }}
            onStateChange={(event) => { if (event.data === 0 || event.data === 2) savePlaybackProgress(true) }}
            onEnd={() => {
              lastProgressRef.current = 100
              dispatch({ type: 'WATCH_PROGRESS', id, progress: 100 })
              dispatch({ type: 'TOGGLE', id, value: true })
            }} />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button aria-pressed={lesson.isCompleted} onClick={() => dispatch({ type: 'TOGGLE', id })}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-indigo-500 ${lesson.isCompleted ? 'bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-500'}`}>
          <Check size={16} />{lesson.isCompleted ? 'Completed' : 'Mark as Completed'}
        </button>
        <div className="min-w-48 flex-1">
          <p className="mb-1 text-xs text-slate-500">{chapter.short}: {cp.done} of {cp.total} done</p>
          <ProgressBar pct={cp.pct} />
        </div>
      </div>

      <LessonNotes key={id} id={id} savedNote={lesson.notes} dispatch={dispatch} />

      <div className="mt-6 flex justify-between">
        {prev ? <Link to={`/lesson/${prev.id}`} className="nav-btn"><ChevronLeft size={16} />Previous</Link> : <span />}
        {next ? <Link to={`/lesson/${next.id}`} className="nav-btn">Next<ChevronRight size={16} /></Link> : <span />}
      </div>
    </article>
  )
}
