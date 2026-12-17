const DB_NAME = 'mcb-video-metadata'
const STORE_NAME = 'videos'
const DB_VERSION = 1
const CACHE_VERSION = 2
const CACHE_TTL_MS = 24 * 60 * 60 * 1000
const FALLBACK_KEY = 'mcb:youtube-cache:v2'

let databasePromise
let migrationPromise

function isVideoDetail(value) {
  return value !== null &&
    typeof value === 'object' &&
    typeof value.title === 'string' &&
    value.title.length > 0 &&
    typeof value.duration === 'string' &&
    typeof value.embeddable === 'boolean'
}

function openDatabase() {
  if (!globalThis.indexedDB) return Promise.resolve(null)
  if (databasePromise) return databasePromise

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).catch((error) => {
    databasePromise = null
    console.warn('IndexedDB video cache is unavailable; using the localStorage fallback.', error)
    return null
  })
  return databasePromise
}

function readLegacyEntries() {
  try {
    const cache = JSON.parse(localStorage.getItem('mcb:youtube-cache:v1') || 'null')
    const entries = cache?.version === 1 && cache.entries && typeof cache.entries === 'object'
      ? cache.entries
      : {}
    const legacyDetails = JSON.parse(localStorage.getItem('mcb:details') || '{}')

    for (const [id, detail] of Object.entries(legacyDetails)) {
      if (!entries[id] && isVideoDetail(detail)) entries[id] = { fetchedAt: Date.now(), data: detail }
    }
    return entries
  } catch (error) {
    console.warn('Unable to migrate legacy YouTube metadata cache.', error)
    return {}
  }
}

async function migrateLegacyCache(database) {
  if (!database || migrationPromise) return migrationPromise
  migrationPromise = new Promise((resolve) => {
    const legacyEntries = readLegacyEntries()
    if (!Object.keys(legacyEntries).length) {
      resolve()
      return
    }

    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const existingRequest = store.getAll()
    existingRequest.onsuccess = () => {
      const existingIds = new Set(existingRequest.result.map((entry) => entry.id))
      for (const [id, entry] of Object.entries(legacyEntries)) {
        if (existingIds.has(id) || !Number.isFinite(entry?.fetchedAt)) continue
        store.put({
          id,
          version: CACHE_VERSION,
          fetchedAt: entry.fetchedAt,
          data: isVideoDetail(entry.data) ? entry.data : null,
        })
      }
    }
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => {
      console.warn('Unable to migrate legacy YouTube metadata into IndexedDB.', transaction.error)
      resolve()
    }
    transaction.onabort = () => {
      console.warn('YouTube metadata cache migration was aborted.', transaction.error)
      resolve()
    }
  }).finally(() => { migrationPromise = null })

  return migrationPromise
}

function readFallback(videoIds) {
  try {
    const parsed = JSON.parse(localStorage.getItem(FALLBACK_KEY) || 'null')
    return Object.fromEntries(videoIds.map((id) => [id, parsed?.entries?.[id]]).filter(([, entry]) => entry))
  } catch (error) {
    console.warn('Unable to read YouTube metadata localStorage fallback.', error)
    return {}
  }
}

export async function readYouTubeVideoCache(videoIds) {
  const database = await openDatabase()
  if (database) {
    await migrateLegacyCache(database)
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const entries = await Promise.all(videoIds.map((id) => new Promise((resolve) => {
      const request = store.get(id)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(null)
    })))
    return classifyEntries(videoIds, entries)
  }
  const fallbackEntries = readFallback(videoIds)
  return classifyEntries(videoIds, videoIds.map((id) => fallbackEntries[id]))
}

function classifyEntries(videoIds, entries) {
  const now = Date.now()
  const details = {}
  const staleIds = []
  const resolvedIds = []

  videoIds.forEach((id, index) => {
    const entry = entries[index]
    if (entry?.version === CACHE_VERSION && Number.isFinite(entry.fetchedAt) && entry.fetchedAt <= now) {
      if (isVideoDetail(entry.data)) details[id] = entry.data
      if (now - entry.fetchedAt < CACHE_TTL_MS) {
        resolvedIds.push(id)
        return
      }
    }
    staleIds.push(id)
  })

  return { details, staleIds, resolvedIds }
}

export async function writeYouTubeVideoCache(videoIds, details) {
  const fetchedAt = Date.now()
  const entries = videoIds.map((id) => ({
    id,
    version: CACHE_VERSION,
    fetchedAt,
    data: isVideoDetail(details[id]) ? details[id] : null,
  }))
  const database = await openDatabase()

  if (database) {
    try {
      await new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, 'readwrite')
        entries.forEach((entry) => transaction.objectStore(STORE_NAME).put(entry))
        transaction.oncomplete = resolve
        transaction.onerror = () => reject(transaction.error)
        transaction.onabort = () => reject(transaction.error)
      })
    } catch (error) {
      console.warn('Unable to write YouTube metadata to IndexedDB.', error)
    }
    return
  }

  try {
    const parsed = JSON.parse(localStorage.getItem(FALLBACK_KEY) || '{"version":2,"entries":{}}')
    const storedEntries = parsed?.version === CACHE_VERSION ? parsed.entries : {}
    entries.forEach((entry) => { storedEntries[entry.id] = entry })
    localStorage.setItem(FALLBACK_KEY, JSON.stringify({ version: CACHE_VERSION, entries: storedEntries }))
  } catch (error) {
    console.warn('Unable to save YouTube metadata localStorage fallback.', error)
  }
}
