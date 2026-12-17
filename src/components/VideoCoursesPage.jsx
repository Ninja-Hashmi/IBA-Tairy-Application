import { CHAPTERS } from '../data/courseStructure'
import { useCourseProgress } from '../context/CourseContext'
import LessonCatalog from './LessonCatalog'
import ProgressBar from './ProgressBar'

export default function VideoCoursesPage() {
  const progressOf = useCourseProgress()

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header>
        <h1 className="font-serif text-3xl font-semibold">Video Courses</h1>
        <p className="mt-2 text-sm text-slate-500">Explore course chapters and continue building your skills.</p>
      </header>

      <section aria-label="Course chapters" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {['Beginner', 'Intermediate', 'Advanced'].map((difficulty) => {
          const chapters = CHAPTERS.filter((chapter) => chapter.difficulty === difficulty)
          if (!chapters.length) return null
          return (
            <div key={difficulty} className="contents">
              <h2 className="col-span-full border-b border-slate-200 pb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800">{difficulty}</h2>
              {chapters.map((chapter) => {
                const progress = progressOf(chapter.id)
                return (
                  <article key={chapter.id} className="card">
                    <h3 className="font-serif text-lg font-semibold">{chapter.title}</h3>
                    <p className="mb-3 mt-2 text-xs text-slate-500">{progress.done} of {progress.total} lessons completed</p>
                    <ProgressBar pct={progress.pct} />
                  </article>
                )
              })}
            </div>
          )
        })}
      </section>

      <LessonCatalog
        chapterFilter
        groupByChapter
        title="Explore Videos"
        description="Choose a chapter to filter its videos, or browse the full course."
      />
    </div>
  )
}
