// "PT1H4M12S" -> "1:04:12"
export function formatDuration(iso) {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '')
  if (!m) return '--:--'
  const [h, min, s] = [m[1], m[2], m[3]].map((x) => Number(x || 0))
  const p = (n) => String(n).padStart(2, '0')
  return h ? `${h}:${p(min)}:${p(s)}` : `${min}:${p(s)}`
}

// Returns metadata only for public videos included in the server response.
export async function fetchYouTubeVideoDetails(videoIds) {
  const out = {}
  const ids = [...new Set(videoIds)]
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50)
    const response = await fetch(`/api/youtube?ids=${encodeURIComponent(batch.join(','))}`)
    if (!response.ok) {
      let message = `YouTube API error ${response.status}`
      try {
        const body = await response.json()
        if (typeof body.error === 'string') message = body.error
      } catch {
        // Keep the HTTP status when the proxy doesn't return JSON.
      }
      throw new Error(message)
    }

    const { videos = {} } = await response.json()
    for (const [id, video] of Object.entries(videos)) {
      out[id] = {
        ...video,
        duration: formatDuration(video.duration),
      }
    }
  }
  return out
}
