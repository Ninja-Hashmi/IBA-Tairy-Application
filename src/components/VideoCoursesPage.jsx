import { CHAPTERS } from '../data/courseStructure'
import { Link } from 'react-router-dom'
import { useCourseLessons, useCourseProgress, useCourseState } from '../context/CourseContext'
import { formatWatchDate } from '../utils/watchHistory'
import ProgressBar from './ProgressBar'

export default function VideoCoursesPage() {
  const progressOf = useCourseProgress()
  const lessons = useCourseLessons()
  const state = useCourseState()

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-blue-700 dark:text-blue-300">Video Courses</h1>
        <p className="mt-2 text-sm font-medium text-slate-700 dark:text-white">Browse lessons and continue building your skills.</p>
      </header>

      <section aria-label="Course chapters" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {['Beginner', 'Intermediate', 'Advanced'].map((difficulty) => {
          const chapters = CHAPTERS.filter((chapter) => chapter.difficulty === difficulty)
          if (!chapters.length) return null
          return (
            <div key={difficulty} className="contents">
              <h2 className="col-span-full border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-wider text-blue-700 dark:border-slate-800 dark:text-blue-300">{difficulty}</h2>
              {chapters.map((chapter) => {
                const progress = progressOf(chapter.id)
                const chapterLessonIds = new Set(lessons
                  .filter((lesson) => lesson.chapter === chapter.id)
                  .map((lesson) => lesson.id))
                const lastVisited = state.history.reduce((latest, entry) => (
                  chapterLessonIds.has(entry.id) &&
                  Number.isFinite(entry.watchedAt) &&
                  (!latest || entry.watchedAt > latest.watchedAt)
                    ? entry
                    : latest
                ), null)
                return (
                  <Link
                    key={chapter.id}
                    to={`/lessons?chapter=${encodeURIComponent(chapter.id)}`}
                    aria-label={`Open ${chapter.title} lessons`}
                    className="card block cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:hover:border-indigo-700"
                  >
                    <h3 className="font-serif text-lg font-semibold text-blue-700 dark:text-blue-300">{chapter.title}</h3>
                    <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-white">
                      Last visited: {lastVisited ? formatWatchDate(lastVisited.watchedAt) : 'Not visited yet'}
                    </p>
                    <p className="mb-2 mt-3 text-sm font-semibold text-slate-700 dark:text-white">
                      {progress.pct}% studied · {progress.done} of {progress.total} lessons completed
                    </p>
                    <ProgressBar pct={progress.pct} label={`${chapter.title}: ${progress.pct}% studied`} />
                  </Link>
                )
              })}
            </div>
          )
        })}
      </section>

    </div>
  )
}
