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
  const savedHistory = typeof saved === 'string' ? [saved] : Array.isArray(saved?.history) ? saved.history : []
  const history = savedHistory.flatMap((entry) => {
    if (typeof entry === 'string') return [{ id: entry, watchedAt: null, progress: 0 }]
    if (!entry || typeof entry.id !== 'string') return []
    return [{
      id: entry.id,
      watchedAt: Number.isFinite(entry.watchedAt) ? entry.watchedAt : null,
      progress: Number.isFinite(entry.progress) ? Math.min(100, Math.max(0, entry.progress)) : 0,
    }]
  })
  const last = typeof saved === 'string' ? saved : typeof saved?.last === 'string' ? saved.last : history[0]?.id ?? null
  const lastRecord = history.find((entry) => entry.id === last)
  const orderedHistory = last
    ? [{ id: last, watchedAt: lastRecord?.watchedAt ?? null, progress: lastRecord?.progress ?? 0 }, ...history.filter((entry) => entry.id !== last)]
    : history
  return { last, history: orderedHistory }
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
    case 'LAST': {
      const previous = s.history.find((entry) => entry.id === a.id)
      return {
        ...s,
        last: a.id,
        history: [{ id: a.id, watchedAt: Date.now(), progress: previous?.progress ?? 0 }, ...s.history.filter((entry) => entry.id !== a.id)],
      }
    }
    case 'WATCH_PROGRESS': {
      const previous = s.history.find((entry) => entry.id === a.id)
      const progress = Math.max(previous?.progress ?? 0, Math.min(100, Math.max(0, a.progress)))
      return {
        ...s,
        history: [
          { id: a.id, watchedAt: previous?.watchedAt ?? Date.now(), progress },
          ...s.history.filter((entry) => entry.id !== a.id),
        ],
      }
    }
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
