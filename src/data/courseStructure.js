import {
  apGp,
  basicMaths,
  engToMath,
  equationOfLineAndCircle,
  firstTopic,
  fraction,
  functions,
  geometry,
  inequalities,
  meanMedianMode,
  percentages,
  probability,
  rateDistanceTime,
  ratios,
  surds,
} from '../assets/video.js'

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced']

const topicDefinitions = [
  { id: 'foundations', title: 'Foundation & Number Systems', short: 'Foundations', difficulty: 'Beginner', urls: firstTopic },
  { id: 'basic-maths', title: 'Basic Mathematics', short: 'Basics', difficulty: 'Beginner', urls: basicMaths },
  { id: 'fractions', title: 'Fractions', short: 'Fractions', difficulty: 'Beginner', urls: fraction },
  { id: 'percentages', title: 'Percentages', short: 'Percentages', difficulty: 'Beginner', urls: percentages },
  { id: 'ratios', title: 'Ratios', short: 'Ratios', difficulty: 'Beginner', urls: ratios },
  { id: 'mean-median-mode', title: 'Mean, Median & Mode', short: 'Statistics', difficulty: 'Beginner', urls: meanMedianMode },
  { id: 'ap-gp', title: 'Arithmetic & Geometric Progression', short: 'AP/GP', difficulty: 'Intermediate', urls: apGp },
  { id: 'eng-to-math', title: 'English to Mathematics', short: 'Translation', difficulty: 'Intermediate', urls: engToMath },
  { id: 'line-circle', title: 'Equation of Line & Circle', short: 'Line/Circle', difficulty: 'Intermediate', urls: equationOfLineAndCircle },
  { id: 'functions', title: 'Functions', short: 'Functions', difficulty: 'Intermediate', urls: functions },
  { id: 'inequalities', title: 'Inequalities', short: 'Inequalities', difficulty: 'Intermediate', urls: inequalities },
  { id: 'surds', title: 'Surds', short: 'Surds', difficulty: 'Intermediate', urls: surds },
  { id: 'geometry', title: 'Geometry', short: 'Geometry', difficulty: 'Advanced', urls: geometry },
  { id: 'probability', title: 'Probability', short: 'Probability', difficulty: 'Advanced', urls: probability },
  { id: 'rate-distance-time', title: 'Rate, Distance & Time', short: 'RDT', difficulty: 'Advanced', urls: rateDistanceTime },
]

const getVideoId = (url) => {
  const match = url.match(/(?:youtu\.be\/|[?&]v=)([^?&]+)/)
  return match?.[1] ?? ''
}

const seen = new Set()

export const CHAPTERS = topicDefinitions.map((topic) => {
  const ids = []
  topic.urls.map(getVideoId).forEach((id) => {
    if (id && !seen.has(id)) {
      seen.add(id)
      ids.push(id)
    }
  })
  return {
    id: topic.id,
    title: topic.title,
    short: topic.short,
    difficulty: topic.difficulty,
    sections: [{ title: topic.difficulty, ids }],
  }
})

export const COURSE = CHAPTERS.flatMap((chapter) =>
  chapter.sections.flatMap((section) =>
    section.ids.map((id, index) => ({
      id,
      chapter: chapter.id,
      section: section.title,
      tags: [chapter.short, section.title],
      difficulty: chapter.difficulty,
      fallbackTitle: `${chapter.short} - Video ${index + 1}`,
    })),
  ),
)
