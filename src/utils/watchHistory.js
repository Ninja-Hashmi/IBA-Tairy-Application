export function formatWatchDate(timestamp) {
  if (!Number.isFinite(timestamp)) return 'Visit date unavailable'

  const watchedAt = new Date(timestamp)
  const today = new Date()
  const watchedDay = new Date(watchedAt.getFullYear(), watchedAt.getMonth(), watchedAt.getDate())
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const daysAgo = Math.floor((todayStart - watchedDay) / 86400000)
  const relative = daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : daysAgo > 1 ? `${daysAgo} days ago` : 'Just now'
  const date = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    ...(watchedAt.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
  }).format(watchedAt)

  return `${date} · ${relative}`
}
