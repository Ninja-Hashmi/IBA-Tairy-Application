const CACHE_KEY = 'mcb:youtube-cache:v1'
const CACHE_VERSION = 1
const CACHE_TTL_MS = 24 * 60 * 60 * 1000

function isVideoDetail(value) {
  return value !== null &&
    typeof value === 'object' &&
    typeof value.title === 'string' &&
    value.title.length > 0 &&
    typeof value.duration === 'string' &&
    typeof value.embeddable === 'boolean'
}

function getStorage() {
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}

function readEntries(storage) {
  try {
    const parsed = JSON.parse(storage?.getItem(CACHE_KEY) ?? 'null')
    return parsed?.version === CACHE_VERSION && parsed.entries && typeof parsed.entries === 'object'
      ? parsed.entries
      : {}
  } catch {
    return {}
  }
}

export function readYouTubeVideoCache(videoIds, legacyDetails = {}) {
  const entries = readEntries(getStorage())
  const details = {}
  const staleIds = []
  const now = Date.now()

  for (const [id, entry] of Object.entries(entries)) {
    if (
      Number.isFinite(entry?.fetchedAt) &&
      entry.fetchedAt <= now &&
      (entry.data === null || isVideoDetail(entry.data))
    ) {
      if (entry.data) details[id] = entry.data
    }
  }

  for (const [id, detail] of Object.entries(legacyDetails)) {
    if (!details[id] && isVideoDetail(detail)) details[id] = detail
  }

  for (const id of videoIds) {
    const entry = entries[id]
    const isFresh = Number.isFinite(entry?.fetchedAt) &&
      entry.fetchedAt <= now &&
      now - entry.fetchedAt < CACHE_TTL_MS &&
      (entry.data === null || isVideoDetail(entry.data))
    if (!isFresh) staleIds.push(id)
  }

  return { details, staleIds }
}

export function writeYouTubeVideoCache(videoIds, details) {
  const storage = getStorage()
  if (!storage) return

  const entries = readEntries(storage)
  const fetchedAt = Date.now()
  for (const id of videoIds) {
    entries[id] = {
      fetchedAt,
      data: isVideoDetail(details[id]) ? details[id] : null,
    }
  }

  try {
    storage.setItem(CACHE_KEY, JSON.stringify({ version: CACHE_VERSION, entries }))
  } catch (error) {
    console.warn('Unable to save YouTube video cache to localStorage.', error)
  }
}
