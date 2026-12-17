import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Search } from 'lucide-react'
import { CHAPTERS, DIFFICULTIES } from '../data/courseStructure'
import { useCourseLessons, useCourseState } from '../context/CourseContext'
import { formatWatchDate } from '../utils/watchHistory'
import useVideoMetadata from '../hooks/useVideoMetadata'
import ProgressBar from './ProgressBar'

const chapterFilterOptions = [{ id: 'All', title: 'All Chapters' }, ...CHAPTERS]

function ChapterFilterBar({ chapterId, onChange }) {
  const scrollRef = useRef(null)
  const contentRef = useRef(null)
  const [scrollState, setScrollState] = useState({ hasOverflow: false, canScrollLeft: false, canScrollRight: false })

  const updateScrollState = useCallback(() => {
    const element = scrollRef.current
    if (!element) return
    const maxScroll = element.scrollWidth - element.clientWidth
    const nextState = {
      hasOverflow: maxScroll > 1,
      canScrollLeft: element.scrollLeft > 1,
      canScrollRight: maxScroll - element.scrollLeft > 1,
    }
    setScrollState((current) => (
      current.hasOverflow === nextState.hasOverflow &&
      current.canScrollLeft === nextState.canScrollLeft &&
      current.canScrollRight === nextState.canScrollRight
        ? current
        : nextState
    ))
  }, [])

  useLayoutEffect(() => {
    updateScrollState()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateScrollState)
    if (scrollRef.current) observer?.observe(scrollRef.current)
    if (contentRef.current) observer?.observe(contentRef.current)
    window.addEventListener('resize', updateScrollState)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', updateScrollState)
    }
  }, [updateScrollState])

  const scrollOneFilter = useCallback((direction) => {
    const viewport = scrollRef.current
    if (!viewport) return
    const viewportLeft = viewport.getBoundingClientRect().left
    const filters = Array.from(viewport.querySelectorAll('[data-chapter-filter]'))
    const target = direction > 0
      ? filters.find((filter) => filter.getBoundingClientRect().left > viewportLeft + 1)
      : filters.reverse().find((filter) => filter.getBoundingClientRect().left < viewportLeft - 1)
    const left = target
      ? viewport.scrollLeft + target.getBoundingClientRect().left - viewportLeft
      : direction > 0 ? viewport.scrollWidth : 0
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    viewport.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [])

  const scrollButtonClassName = 'grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-200'

  return (
    <nav aria-label="Filter lessons by chapter" className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm backdrop-blur transition-colors dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-100">Browse by chapter</h2>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{CHAPTERS.length} chapters</span>
      </div>
      <label className="relative block md:hidden">
        <span className="sr-only">Choose a chapter</span>
        <select
          value={chapterId}
          onChange={(event) => onChange(event.target.value)}
          aria-label="Filter lessons by chapter"
          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-10 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          {chapterFilterOptions.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
      </label>
      <div className="hidden items-center gap-2 md:flex">
        {scrollState.hasOverflow && (
          <button
            type="button"
            aria-label="Scroll chapter filters left"
            onClick={() => scrollOneFilter(-1)}
            disabled={!scrollState.canScrollLeft}
            className={scrollButtonClassName}
          >
            <ChevronLeft size={19} aria-hidden="true" />
          </button>
        )}
        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          className="chapter-filter-scroll min-w-0 flex-1 overflow-x-auto scroll-smooth"
        >
          <div ref={contentRef} className="flex w-max flex-nowrap gap-2">
            {chapterFilterOptions.map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                data-chapter-filter
                aria-pressed={chapterId === chapter.id}
                onClick={() => onChange(chapter.id)}
                className={`shrink-0 rounded-full border px-3 py-2 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                  chapterId === chapter.id
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/60'
                }`}
              >
                {chapter.title}
              </button>
            ))}
          </div>
        </div>
        {scrollState.hasOverflow && (
          <button
            type="button"
            aria-label="Scroll chapter filters right"
            onClick={() => scrollOneFilter(1)}
            disabled={!scrollState.canScrollRight}
            className={scrollButtonClassName}
          >
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        )}
      </div>
    </nav>
  )
}

function LessonCard({ lesson, chapter, historyEntry, showThumbnail }) {
  const ref = useVideoMetadata(lesson.id)
  const progress = lesson.isCompleted ? 100 : historyEntry?.progress ?? 0
  return (
    <Link
      ref={ref}
      to={`/lesson/${lesson.id}`}
      className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
    >
      {showThumbnail && (
        <div className="relative aspect-video overflow-hidden bg-slate-200 dark:bg-slate-800">
          <img
            src={lesson.thumbnail || `https://i.ytimg.com/vi/${lesson.id}/mqdefault.jpg`}
            alt=""
            loading="lazy"
            decoding="async"
            width="320"
            height="180"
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
      )}
      <div className="space-y-2 p-4">
        <h2 className="line-clamp-2 text-base font-semibold leading-5 text-blue-700 group-hover:text-blue-600 dark:text-blue-300 dark:group-hover:text-blue-200">{lesson.title}</h2>
        <p className="truncate text-sm font-medium text-slate-700 dark:text-white">{chapter?.title} · {lesson.section}</p>
        <p className="text-sm font-semibold text-slate-700 dark:text-white">
          {historyEntry ? `Last visited ${formatWatchDate(historyEntry.watchedAt)}` : 'Not visited yet'}
        </p>
        <div className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-700 dark:text-white">
          <span>{lesson.isCompleted ? 'Completed' : `${progress}% watched`}</span>
          <span>{lesson.difficulty}</span>
        </div>
        <ProgressBar pct={progress} label={`${lesson.title}: ${progress}% complete`} />
      </div>
    </Link>
  )
}

export default function LessonCatalog({ chapterFilter = false, groupByChapter = false, showThumbnails = true, title, description }) {
  const lessons = useCourseLessons()
  const state = useCourseState()
  const [searchParams, setSearchParams] = useSearchParams()
  const historyById = useMemo(() => new Map(state.history.map((entry) => [entry.id, entry])), [state.history])
  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState('All')
  const [chapterId, setChapterId] = useState(() => {
    const requestedChapter = searchParams.get('chapter')
    return CHAPTERS.some((chapter) => chapter.id === requestedChapter) ? requestedChapter : 'All'
  })
  const [expandedChapterCount, setExpandedChapterCount] = useState(0)
  const [gridColumns, setGridColumns] = useState(() => (
    window.innerWidth >= 1280 ? 3 : window.innerWidth >= 640 ? 2 : 1
  ))
  const normalizedQuery = query.trim().toLowerCase()
  const updateChapterFilter = useCallback((nextChapterId) => {
    setChapterId(nextChapterId)
    const nextParams = new URLSearchParams(searchParams)
    if (nextChapterId === 'All') nextParams.delete('chapter')
    else nextParams.set('chapter', nextChapterId)
    setSearchParams(nextParams, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    const updateGridColumns = () => {
      setGridColumns(window.innerWidth >= 1280 ? 3 : window.innerWidth >= 640 ? 2 : 1)
    }
    window.addEventListener('resize', updateGridColumns)
    return () => window.removeEventListener('resize', updateGridColumns)
  }, [])

  useEffect(() => {
    setExpandedChapterCount(0)
  }, [chapterId, difficulty, gridColumns, normalizedQuery])

  useEffect(() => {
    const requestedChapter = searchParams.get('chapter')
    setChapterId(CHAPTERS.some((chapter) => chapter.id === requestedChapter) ? requestedChapter : 'All')
  }, [searchParams])

  const filteredLessons = lessons.filter((lesson) => {
    const chapter = CHAPTERS.find((item) => item.id === lesson.chapter)
    const matchesDifficulty = difficulty === 'All' || lesson.difficulty === difficulty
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
  const previewGroups = useMemo(() => {
    if (!chapterFilter || chapterId !== 'All') return difficultyGroups
    let rowsRemaining = 2
    return difficultyGroups.map((group) => ({
      ...group,
      chapters: group.chapters.flatMap((chapterGroup) => {
        if (rowsRemaining <= 0) return []
        const visibleLessons = chapterGroup.lessons.slice(0, rowsRemaining * gridColumns)
        rowsRemaining -= Math.ceil(visibleLessons.length / gridColumns)
        return visibleLessons.length ? [{ ...chapterGroup, lessons: visibleLessons }] : []
      }),
    })).filter((group) => group.chapters.length > 0)
  }, [chapterFilter, chapterId, difficultyGroups, gridColumns])
  const previewLessonsByChapter = new Map(previewGroups.flatMap((group) => (
    group.chapters.map((chapterGroup) => [chapterGroup.chapter.id, chapterGroup.lessons])
  )))
  const chapterGroupsInOrder = difficultyGroups.flatMap((group) => group.chapters)
  const firstUnexpandedChapterIndex = chapterGroupsInOrder.findIndex((chapterGroup) => (
    (previewLessonsByChapter.get(chapterGroup.chapter.id)?.length ?? 0) < chapterGroup.lessons.length
  ))
  const expandedChapterIds = new Set(firstUnexpandedChapterIndex < 0
    ? []
    : chapterGroupsInOrder
      .slice(firstUnexpandedChapterIndex, firstUnexpandedChapterIndex + expandedChapterCount)
      .map((chapterGroup) => chapterGroup.chapter.id))
  const displayedGroups = useMemo(() => {
    if (!chapterFilter || chapterId !== 'All') return difficultyGroups
    return difficultyGroups.map((group) => ({
      ...group,
      chapters: group.chapters.flatMap((chapterGroup) => {
        if (expandedChapterIds.has(chapterGroup.chapter.id)) return [chapterGroup]
        const preview = previewLessonsByChapter.get(chapterGroup.chapter.id)
        return preview ? [{ ...chapterGroup, lessons: preview }] : []
      }),
    })).filter((group) => group.chapters.length > 0)
  }, [chapterFilter, chapterId, difficultyGroups, expandedChapterIds, previewLessonsByChapter])
  const showLessonExpansionButton = chapterFilter &&
    chapterId === 'All' &&
    firstUnexpandedChapterIndex >= 0 &&
    expandedChapterCount < chapterGroupsInOrder.length - firstUnexpandedChapterIndex

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header>
        <h1 className="font-serif text-3xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
      </header>

      {chapterFilter && <ChapterFilterBar chapterId={chapterId} onChange={updateChapterFilter} />}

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
      </div>

      <p className="text-xs text-slate-500" aria-live="polite">
        Showing {filteredLessons.length} of {lessons.length} lessons
      </p>
      {filteredLessons.length ? (
        <>
          <div className={groupByChapter ? 'space-y-8' : ''}>
            {(groupByChapter ? displayedGroups : [{ difficulty: null, chapters: [{ chapter: null, lessons: filteredLessons }] }]).map((group) => (
              <section key={group.difficulty ?? 'all-lessons'} className="space-y-4">
                {groupByChapter && <h2 className="border-b border-slate-200 pb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800">{group.difficulty}</h2>}
                <div className="space-y-5">
                  {group.chapters.map(({ chapter, lessons: chapterLessons }) => (
                    <section key={chapter?.id ?? 'all'} aria-label={chapter?.title} className={groupByChapter ? 'page-enter' : ''}>
                      {groupByChapter && (
                        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-serif text-xl font-semibold">{chapter.title}</h3>
                          <span className="text-sm font-medium text-slate-700 dark:text-white">{chapterLessons.length} {chapterLessons.length === 1 ? 'lesson' : 'lessons'}</span>
                        </div>
                      )}
                      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {chapterLessons.map((lesson) => (
                          <LessonCard
                            key={lesson.id}
                            lesson={lesson}
                            chapter={chapter ?? CHAPTERS.find((item) => item.id === lesson.chapter)}
                            historyEntry={historyById.get(lesson.id)}
                            showThumbnail={showThumbnails}
                          />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </section>
            ))}
          </div>
          {(showLessonExpansionButton || expandedChapterCount > 0) && (
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {expandedChapterCount > 0 && (
                <button
                  type="button"
                  onClick={() => setExpandedChapterCount((count) => Math.max(0, count - 1))}
                  aria-label="Show fewer chapter videos"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/60"
                >
                  <ChevronUp size={16} />
                  Show Less
                </button>
              )}
              {showLessonExpansionButton && (
              <button
                type="button"
                onClick={() => setExpandedChapterCount((count) => count + 1)}
                aria-label="Show videos from the next chapter"
                className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                Show More
                <ChevronDown size={16} />
              </button>
              )}
            </div>
          )}
        </>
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
