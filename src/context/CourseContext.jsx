import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { COURSE } from '../data/courseStructure'
import { fetchYouTubeVideoDetails } from '../utils/youtube'

const Ctx = createContext(null)
export const useCourse = () => useContext(Ctx)

const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback } catch { return fallback } }
const init = () => ({
  details: read('mcb:details', {}), status: 'loading', error: null, // loading | ready | error
  completed: read('mcb:completed', {}), notes: read('mcb:notes', {}),
  theme: read('mcb:theme', 'dark'), last: read('mcb:last', null),
})

function reducer(s, a) {
  switch (a.type) {
    case 'DETAILS': return { ...s, details: a.details, status: 'ready' }
    case 'ERROR': return { ...s, status: 'error', error: a.error }
    case 'TOGGLE': return { ...s, completed: { ...s.completed, [a.id]: a.value ?? !s.completed[a.id] } }
    case 'NOTE': return { ...s, notes: { ...s.notes, [a.id]: a.text } }
    case 'THEME': return { ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }
    case 'LAST': return { ...s, last: a.id }
    default: return s
  }
}

export function CourseProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init)

  // Fetch once on load; skip the network if every video is already cached.
  useEffect(() => {
    const ids = COURSE.map((v) => v.id)
    if (ids.every((id) => state.details[id])) return dispatch({ type: 'DETAILS', details: state.details })
    fetchYouTubeVideoDetails(ids)
      .then((details) => dispatch({ type: 'DETAILS', details }))
      .catch((error) => dispatch({
        type: 'ERROR',
        error: error instanceof Error ? error.message : 'Unknown YouTube API error',
      }))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Persist to localStorage.
  useEffect(() => { localStorage.setItem('mcb:details', JSON.stringify(state.details)) }, [state.details])
  useEffect(() => { localStorage.setItem('mcb:completed', JSON.stringify(state.completed)) }, [state.completed])
  useEffect(() => { localStorage.setItem('mcb:notes', JSON.stringify(state.notes)) }, [state.notes])
  useEffect(() => { localStorage.setItem('mcb:last', JSON.stringify(state.last)) }, [state.last])
  useEffect(() => {
    localStorage.setItem('mcb:theme', JSON.stringify(state.theme))
    document.documentElement.classList.toggle('dark', state.theme === 'dark')
  }, [state.theme])

  // Static course data merged with API details and user progress.
  const lessons = useMemo(() => COURSE.map((v) => {
    const d = state.details[v.id]
    return {
      ...v, title: d?.title ?? v.fallbackTitle, thumbnail: d?.thumbnail, duration: d?.duration ?? '--:--',
      embeddable: d?.embeddable ?? true, unavailable: state.status === 'ready' && !d,
      isCompleted: !!state.completed[v.id], notes: state.notes[v.id] ?? '',
    }
  }), [state])

  const progressOf = (chapterId) => {
    const list = chapterId ? lessons.filter((l) => l.chapter === chapterId) : lessons
    const done = list.filter((l) => l.isCompleted).length
    return { done, total: list.length, pct: Math.round((done / list.length) * 100) }
  }

  return <Ctx.Provider value={{ state, dispatch, lessons, progressOf }}>{children}</Ctx.Provider>
}
