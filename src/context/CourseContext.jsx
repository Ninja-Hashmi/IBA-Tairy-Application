import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { COURSE } from '../data/courseStructure'
import { fetchYouTubeVideoDetails } from '../utils/youtube'
import { readYouTubeVideoCache, writeYouTubeVideoCache } from '../utils/youtubeCache'

const Ctx = createContext(null)
const StateCtx = createContext(null)
const LessonsCtx = createContext(null)
const ActionsCtx = createContext(null)
const ProgressCtx = createContext(null)
const MetaCtx = createContext(null)
const ThemeCtx = createContext(null)
export const useCourse = () => useContext(Ctx)
export const useCourseState = () => useContext(StateCtx)
export const useCourseLessons = () => useContext(LessonsCtx)
export const useCourseActions = () => useContext(ActionsCtx)
export const useCourseProgress = () => useContext(ProgressCtx)
export const useCourseMeta = () => useContext(MetaCtx)
export const useCourseTheme = () => useContext(ThemeCtx)

const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback } catch { return fallback } }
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
    details: {},
    metadataResolved: [],
    status: 'ready', error: null, // ready | refreshing | error
    completed: read('mcb:completed', {}), notes: read('mcb:notes', {}),
    theme: read('mcb:theme', 'dark'), ...watchHistory,
  }
}

function reducer(s, a) {
  switch (a.type) {
    case 'FETCH_START': return { ...s, status: a.status, error: null }
    case 'DETAILS': return {
      ...s,
      details: { ...s.details, ...a.details },
      metadataResolved: [...new Set([...s.metadataResolved, ...a.ids])],
      status: s.status === 'refreshing' ? 'refreshing' : 'ready',
      error: null,
    }
    case 'FETCH_FINISH': return { ...s, status: 'ready' }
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
  const requestedIds = useRef(new Set())
  const inFlight = useRef(new Map())
  const retryAfter = useRef(new Map())
  const requestQueue = useRef([])
  const activeRequests = useRef(0)
  const flushTimer = useRef(null)

  const flushQueue = useCallback(() => {
    flushTimer.current = null
    while (activeRequests.current < 2 && requestQueue.current.length) {
      const batch = requestQueue.current.splice(0, 50)
      activeRequests.current += 1
      fetchYouTubeVideoDetails(batch.map((request) => request.id))
        .then(async (details) => {
          await writeYouTubeVideoCache(batch.map((request) => request.id), details)
          dispatch({ type: 'DETAILS', details, ids: batch.map((request) => request.id) })
          batch.forEach((request) => {
            retryAfter.current.delete(request.id)
            request.resolve(details[request.id])
          })
        })
        .catch((error) => {
          batch.forEach((request) => retryAfter.current.set(request.id, Date.now() + 60_000))
          dispatch({
            type: 'ERROR',
            error: error instanceof Error ? error.message : 'Unknown YouTube API error',
          })
          batch.forEach((request) => request.reject(error))
        })
        .finally(() => {
          batch.forEach((request) => inFlight.current.delete(request.id))
          activeRequests.current -= 1
          flushQueue()
        })
    }
  }, [])

  const queueRequest = useCallback((id, force = false) => {
    if (inFlight.current.has(id)) return inFlight.current.get(id)
    if (!force && (retryAfter.current.get(id) ?? 0) > Date.now()) return Promise.resolve()
    const promise = new Promise((resolve, reject) => {
      requestQueue.current.push({ id, resolve, reject })
    })
    inFlight.current.set(id, promise)
    if (!flushTimer.current) flushTimer.current = window.setTimeout(flushQueue, 40)
    return promise
  }, [flushQueue])

  const ensureDetails = useCallback(async (ids) => {
    const uniqueIds = [...new Set(ids.filter((id) => typeof id === 'string'))]
    uniqueIds.forEach((id) => requestedIds.current.add(id))
    if (!uniqueIds.length) return

    try {
      const cache = await readYouTubeVideoCache(uniqueIds)
      if (Object.keys(cache.details).length || cache.resolvedIds.length) {
        dispatch({ type: 'DETAILS', details: cache.details, ids: cache.resolvedIds })
      }
      await Promise.all(cache.staleIds.map(queueRequest))
    } catch (error) {
      dispatch({
        type: 'ERROR',
        error: error instanceof Error ? error.message : 'Unable to read video metadata cache',
      })
    }
  }, [queueRequest])

  const refreshDetails = useCallback(async () => {
    const ids = [...requestedIds.current]
    if (!ids.length) return
    dispatch({ type: 'FETCH_START', status: 'refreshing' })
    try {
      await Promise.all(ids.map((id) => queueRequest(id, true)))
    } catch {
      // The queue reports the specific API failure through the shared course state.
    } finally {
      dispatch({ type: 'FETCH_FINISH' })
    }
  }, [queueRequest])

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
      embeddable: d?.embeddable ?? true, unavailable: state.metadataResolved.includes(v.id) && !d,
      isCompleted: !!state.completed[v.id], notes: state.notes[v.id] ?? '',
    }
  }), [state.details, state.metadataResolved, state.completed, state.notes])

  const progressOf = useCallback((chapterId) => {
    const list = chapterId ? lessons.filter((l) => l.chapter === chapterId) : lessons
    const done = list.filter((l) => l.isCompleted).length
    return { done, total: list.length, pct: Math.round((done / list.length) * 100) }
  }, [lessons])

  const value = useMemo(() => ({ state, dispatch, lessons, progressOf, ensureDetails, refreshDetails }), [state, lessons, progressOf, ensureDetails, refreshDetails])
  const actions = useMemo(() => ({ dispatch, ensureDetails, refreshDetails }), [ensureDetails, refreshDetails])
  const metadataStatus = useMemo(() => ({
    status: state.status,
    error: state.error,
    hasVideoDetails: Object.keys(state.details).length > 0,
  }), [state.status, state.error, state.details])

  return (
    <Ctx.Provider value={value}>
      <ActionsCtx.Provider value={actions}>
        <ProgressCtx.Provider value={progressOf}>
          <LessonsCtx.Provider value={lessons}>
            <MetaCtx.Provider value={metadataStatus}>
              <ThemeCtx.Provider value={state.theme}>
                <StateCtx.Provider value={state}>{children}</StateCtx.Provider>
              </ThemeCtx.Provider>
            </MetaCtx.Provider>
          </LessonsCtx.Provider>
        </ProgressCtx.Provider>
      </ActionsCtx.Provider>
    </Ctx.Provider>
  )
}
