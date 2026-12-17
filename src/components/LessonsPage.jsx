import LessonCatalog from './LessonCatalog'

export default function LessonsPage() {
  return (
    <LessonCatalog
      chapterFilter
      groupByChapter
      title="Lessons"
      description="Browse lessons by chapter, search by topic, or filter by difficulty."
    />
  )
}
