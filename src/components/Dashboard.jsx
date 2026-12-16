import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'
import { CHAPTERS } from '../data/courseStructure'
import { useCourse } from '../context/CourseContext'
import ProgressBar from './ProgressBar'

export default function Dashboard() {
  const { lessons, state, progressOf } = useCourse()
  const total = progressOf()
  const last = lessons.find((l) => l.id === state.last)
  const next = last && !last.isCompleted ? last : lessons.find((l) => !l.isCompleted && !l.unavailable) ?? lessons[0]
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-3xl bg-indigo-700 p-8 text-white sm:p-12">
        <h1 className="max-w-lg font-serif text-4xl font-semibold leading-tight sm:text-5xl">Digital Math Course Book</h1>
        <p className="mt-3 max-w-md text-indigo-100">{lessons.length} video lessons in {CHAPTERS.length} chapters. Watch, take notes, and track your progress.</p>
        <Link to={`/lesson/${next.id}`} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-medium text-indigo-700 focus-visible:outline-2 focus-visible:outline-white">
          <Play size={16} />{state.last ? 'Continue learning' : 'Start learning'}
        </Link>
      </section>

      <section className="card">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-serif text-xl font-semibold">Your progress</h2>
          <span className="text-sm text-slate-500">{total.done} of {total.total} lessons completed</span>
        </div>
        <ProgressBar pct={total.pct} />
        {state.last && last && <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Last watched: <Link className="font-medium text-indigo-600 underline dark:text-violet-400" to={`/lesson/${last.id}`}>{last.title}</Link></p>}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {CHAPTERS.map((ch) => {
          const p = progressOf(ch.id)
          const first = lessons.find((l) => l.chapter === ch.id)
          return (
            <Link key={ch.id} to={`/lesson/${first.id}`} className="card block focus-visible:outline-2 focus-visible:outline-indigo-500">
              <h3 className="font-serif text-lg font-semibold">{ch.title}</h3>
              <p className="mb-3 mt-1 text-sm text-slate-500">{p.done} of {p.total} lessons</p>
              <ProgressBar pct={p.pct} />
            </Link>
          )
        })}
      </section>
    </div>
  )
}
