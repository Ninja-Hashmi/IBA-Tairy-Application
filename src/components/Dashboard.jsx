import { BookOpen, GraduationCap, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CHAPTERS } from '../data/courseStructure'
import { useCourseLessons, useCourseProgress, useCourseState } from '../context/CourseContext'
import ProgressBar from './ProgressBar'
import useVideoMetadata from '../hooks/useVideoMetadata'

function formatWatchedDate(timestamp) {
  if (!Number.isFinite(timestamp)) return 'Watch date unavailable'
  const watchedAt = new Date(timestamp)
  const today = new Date()
  const watchedDay = new Date(watchedAt.getFullYear(), watchedAt.getMonth(), watchedAt.getDate())
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const daysAgo = Math.floor((todayStart - watchedDay) / 86400000)
  const relative = daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : daysAgo > 1 ? `${daysAgo} days ago` : 'Just now'
  const date = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    ...(watchedAt.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
  }).format(watchedAt)
  return `Watched ${relative} · ${date}`
}

function RecentVideoCard({ entry, lesson }) {
  const ref = useVideoMetadata(lesson.id)
  const chapter = CHAPTERS.find((item) => item.id === lesson.chapter)
  return (
    <Link
      ref={ref}
      to={`/lesson/${lesson.id}`}
      aria-label={`Resume ${lesson.title}`}
      className="group w-56 shrink-0 snap-start rounded-xl focus-visible:outline-2 focus-visible:outline-indigo-500 sm:w-60"
    >
      <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800">
        <img
          src={lesson.thumbnail || `https://i.ytimg.com/vi/${lesson.id}/mqdefault.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          width="320"
          height="180"
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
        <span className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition-all duration-200 group-hover:bg-black/25 group-hover:opacity-100">
          <span className="grid size-10 place-items-center rounded-full bg-black/65"><Play size={18} fill="currentColor" /></span>
        </span>
        {lesson.duration !== '--:--' && (
          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">{lesson.duration}</span>
        )}
        <span className="absolute inset-x-0 bottom-0 h-1 bg-white/40">
          <span className="block h-full bg-red-600" style={{ width: `${entry.progress}%` }} />
        </span>
      </div>
      <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-5 group-hover:text-indigo-600 dark:group-hover:text-violet-300">{lesson.title}</h3>
      <p className="mt-1 truncate text-xs text-slate-500">{chapter?.short} · {lesson.section}</p>
      <p className="mt-1 text-[11px] text-slate-500">{formatWatchedDate(entry.watchedAt)}</p>
      <p className="text-[11px] text-slate-500">{entry.progress > 0 ? `Progress: ${entry.progress}%` : 'Watch progress unavailable'}</p>
    </Link>
  )
}

export default function Dashboard() {
  const lessons = useCourseLessons()
  const state = useCourseState()
  const progressOf = useCourseProgress()
  const total = progressOf()
  const last = lessons.find((lesson) => lesson.id === state.last)
  const recent = state.history.slice(0, 12)
    .map((entry) => ({ ...entry, lesson: lessons.find((lesson) => lesson.id === entry.id) }))
    .filter((entry) => entry.lesson)
  const next = last && !last.isCompleted ? last : lessons.find((lesson) => !lesson.isCompleted && !lesson.unavailable) ?? lessons[0]

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-3xl bg-indigo-700 p-8 text-white sm:p-12">
        <p className="mb-3 text-sm font-medium tracking-wide text-indigo-200">YOUR LEARNING LIBRARY</p>
        <h1 className="max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">Uni Prep_Lib</h1>
        <p className="mt-3 max-w-xl text-indigo-100">
          Your home for video courses, study notes, and exam preparation. Explore {lessons.length} lessons across {CHAPTERS.length} course chapters.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {next && (
            <Link to={`/lesson/${next.id}`} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-medium text-indigo-700 focus-visible:outline-2 focus-visible:outline-white">
              <Play size={16} />{state.last ? 'Continue learning' : 'Start learning'}
            </Link>
          )}
          <Link to="/video-courses" className="inline-flex items-center gap-2 rounded-xl border border-indigo-300/60 px-5 py-2.5 font-medium text-white hover:bg-indigo-600 focus-visible:outline-2 focus-visible:outline-white">
            <GraduationCap size={17} />Explore video courses
          </Link>
        </div>
      </section>

      <section className="card">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-serif text-xl font-semibold">Your progress</h2>
          <span className="text-sm text-slate-500">{total.done} of {total.total} lessons completed</span>
        </div>
        <ProgressBar pct={total.pct} />
      </section>

      <section aria-labelledby="recently-watched-title" className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="recently-watched-title" className="font-serif text-xl font-semibold">Last Watched Videos</h2>
          {recent.length > 0 && <span className="text-xs text-slate-500">Most recent first</span>}
        </div>
        {recent.length ? (
          <div className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3">
            {recent.map((entry) => {
              const lesson = lessons.find((item) => item.id === entry.id)
              return lesson ? <RecentVideoCard key={entry.id} entry={entry} lesson={lesson} /> : null
            })}
          </div>
        ) : (
          <div className="card py-6 text-center">
            <p className="text-sm text-slate-500">Videos you open will appear here so you can pick up where you left off.</p>
            <Link to="/lessons" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-violet-400">
              <BookOpen size={16} />Browse lessons
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}
