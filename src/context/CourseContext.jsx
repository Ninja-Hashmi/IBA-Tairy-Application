import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { COURSE } from '../data/courseStructure'
import { fetchYouTubeVideoDetails } from '../utils/youtube'
import { readYouTubeVideoCache, writeYouTubeVideoCache } from '../utils/youtubeCache'

const Ctx = createContext(null)
export const useCourse = () => useContext(Ctx)

const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback } catch { return fallback } }
const videoIds = COURSE.map((video) => video.id)
const readWatchHistory = () => {
  const saved = read('mcb:last', null)
  if (typeof saved === 'string') return { last: saved, history: [saved] }

  const history = Array.isArray(saved?.history) ? saved.history.filter((id) => typeof id === 'string') : []
  const last = typeof saved?.last === 'string' ? saved.last : history[0] ?? null
  return { last, history: last ? [last, ...history.filter((id) => id !== last)] : history }
}

const init = () => {
  const watchHistory = readWatchHistory()
  return {
    details: readYouTubeVideoCache(videoIds, read('mcb:details', {})).details,
    status: 'loading', error: null, // loading | ready | refreshing | error
    completed: read('mcb:completed', {}), notes: read('mcb:notes', {}),
    theme: read('mcb:theme', 'dark'), ...watchHistory,
  }
}

function reducer(s, a) {
  switch (a.type) {
    case 'FETCH_START': return { ...s, status: a.status, error: null }
    case 'DETAILS': return { ...s, details: a.details, status: 'ready', error: null }
    case 'ERROR': return { ...s, status: 'error', error: a.error }
    case 'TOGGLE': return { ...s, completed: { ...s.completed, [a.id]: a.value ?? !s.completed[a.id] } }
    case 'SAVE_NOTE': return { ...s, notes: { ...s.notes, [a.id]: a.text } }
    case 'DELETE_NOTE': {
      const notes = { ...s.notes }
      delete notes[a.id]
      return { ...s, notes }
    }
    case 'THEME': return { ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }
    case 'LAST': return { ...s, last: a.id, history: [a.id, ...s.history.filter((id) => id !== a.id)] }
    default: return s
  }
}

export function CourseProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init)
  const fetchInProgress = useRef(false)

  const refreshDetails = useCallback(async (force = false) => {
    if (fetchInProgress.current) return
    fetchInProgress.current = true

    const cache = readYouTubeVideoCache(videoIds, read('mcb:details', {}))
    const idsToFetch = force ? videoIds : cache.staleIds
    if (idsToFetch.length === 0) {
      dispatch({ type: 'DETAILS', details: cache.details })
      fetchInProgress.current = false
      return
    }

    dispatch({ type: 'FETCH_START', status: force ? 'refreshing' : 'loading' })
    try {
      const fetchedDetails = await fetchYouTubeVideoDetails(idsToFetch)
      writeYouTubeVideoCache(idsToFetch, fetchedDetails)
      const details = { ...cache.details }
      idsToFetch.forEach((id) => { delete details[id] })
      dispatch({ type: 'DETAILS', details: { ...details, ...fetchedDetails } })
    } catch (error) {
      dispatch({
        type: 'ERROR',
        error: error instanceof Error ? error.message : 'Unknown YouTube API error',
      })
    } finally {
      fetchInProgress.current = false
    }
  }, [])

  useEffect(() => {
    refreshDetails()
  }, [refreshDetails])

  // Persist to localStorage.
  useEffect(() => { localStorage.setItem('mcb:completed', JSON.stringify(state.completed)) }, [state.completed])
  useEffect(() => { localStorage.setItem('mcb:notes', JSON.stringify(state.notes)) }, [state.notes])
  useEffect(() => { localStorage.setItem('mcb:last', JSON.stringify({ last: state.last, history: state.history })) }, [state.last, state.history])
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

  return <Ctx.Provider value={{ state, dispatch, lessons, progressOf, refreshDetails }}>{children}</Ctx.Provider>
}
