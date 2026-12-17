import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Search } from 'lucide-react'
import { CHAPTERS, DIFFICULTIES } from '../data/courseStructure'
import { useCourse } from '../context/CourseContext'

export default function LessonCatalog({ chapterFilter = false, groupByChapter = false, title, description }) {
  const { lessons } = useCourse()
  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState('All')
  const [chapterId, setChapterId] = useState('All')
  const normalizedQuery = query.trim().toLowerCase()

  const filteredLessons = lessons.filter((lesson) => {
    const chapter = CHAPTERS.find((item) => item.id === lesson.chapter)
    const matchesDifficulty = chapterFilter || difficulty === 'All' || lesson.difficulty === difficulty
    const matchesChapter = !chapterFilter || chapterId === 'All' || lesson.chapter === chapterId
    const matchesQuery = !normalizedQuery ||
      lesson.title.toLowerCase().includes(normalizedQuery) ||
      chapter?.title.toLowerCase().includes(normalizedQuery)
    return matchesDifficulty && matchesChapter && matchesQuery
  })
  const difficultyGroups = DIFFICULTIES.map((difficultyLevel) => ({
    difficulty: difficultyLevel,
    chapters: CHAPTERS
      .filter((chapter) => chapter.difficulty === difficultyLevel)
      .map((chapter) => ({
        chapter,
        lessons: filteredLessons.filter((lesson) => lesson.chapter === chapter.id),
      }))
      .filter((group) => group.lessons.length > 0),
  })).filter((group) => group.chapters.length > 0)

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header>
        <h1 className="font-serif text-3xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-slate-900">
          <Search size={17} className="shrink-0 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search lessons or topics"
            aria-label="Search lessons or topics"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
          />
        </label>
        {chapterFilter ? (
          <label className="flex items-center gap-2 text-sm">
            <span className="whitespace-nowrap text-slate-500">Chapter</span>
            <select
              value={chapterId}
              onChange={(event) => setChapterId(event.target.value)}
              aria-label="Filter videos by chapter"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-900 sm:max-w-72"
            >
              <option value="All">All chapters</option>
              {CHAPTERS.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
            </select>
          </label>
        ) : (
          <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Filter lessons by difficulty">
            {['All', ...DIFFICULTIES].map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={difficulty === level}
                onClick={() => setDifficulty(level)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${difficulty === level ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}`}
              >
                {level}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500" aria-live="polite">
        Showing {filteredLessons.length} of {lessons.length} lessons
      </p>
      {filteredLessons.length ? (
        <div className={groupByChapter ? 'space-y-8' : ''}>
          {(groupByChapter ? difficultyGroups : [{ difficulty: null, chapters: [{ chapter: null, lessons: filteredLessons }] }]).map((group) => (
            <section key={group.difficulty ?? 'all-lessons'} className="space-y-4">
              {groupByChapter && <h2 className="border-b border-slate-200 pb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800">{group.difficulty}</h2>}
              <div className="space-y-5">
                {group.chapters.map(({ chapter, lessons: chapterLessons }) => (
                  <section key={chapter?.id ?? 'all'} aria-label={chapter?.title}>
                    {groupByChapter && (
                      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-xl font-semibold">{chapter.title}</h3>
                        <span className="text-xs text-slate-500">{chapterLessons.length} {chapterLessons.length === 1 ? 'video' : 'videos'}</span>
                      </div>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {chapterLessons.map((lesson) => (
                        <Link
                          key={lesson.id}
                          to={`/lesson/${lesson.id}`}
                          className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                        >
                          <div className="relative aspect-video overflow-hidden bg-slate-200 dark:bg-slate-800">
                            <img
                              src={lesson.thumbnail || `https://i.ytimg.com/vi/${lesson.id}/mqdefault.jpg`}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                            />
                            {lesson.duration !== '--:--' && (
                              <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">{lesson.duration}</span>
                            )}
                            {lesson.isCompleted && (
                              <span className="absolute left-2 top-2 rounded-full bg-emerald-600 p-1 text-white" aria-label="Completed">
                                <CheckCircle2 size={15} />
                              </span>
                            )}
                          </div>
                          <div className="p-3">
                            <h4 className="line-clamp-2 text-sm font-semibold leading-5 group-hover:text-indigo-600 dark:group-hover:text-violet-300">{lesson.title}</h4>
                            <p className="mt-1 truncate text-xs text-slate-500">{chapter?.title ?? CHAPTERS.find((item) => item.id === lesson.chapter)?.title}</p>
                            <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{lesson.difficulty}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="card py-8 text-center">
          <p className="font-medium">No lessons match those filters.</p>
          <button
            type="button"
            onClick={() => { setQuery(''); setDifficulty('All'); setChapterId('All') }}
            className="mt-2 text-sm text-indigo-600 underline dark:text-violet-400"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}
