const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY

// "PT1H4M12S" -> "1:04:12"
export function formatDuration(iso) {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '')
  if (!m) return '--:--'
  const [h, min, s] = [m[1], m[2], m[3]].map((x) => Number(x || 0))
  const p = (n) => String(n).padStart(2, '0')
  return h ? `${h}:${p(min)}:${p(s)}` : `${min}:${p(s)}`
}

// Returns { [videoId]: { title, thumbnail, duration, channelTitle, embeddable } }.
// Deleted/private videos are simply absent from the result.
export async function fetchYouTubeVideoDetails(videoIds) {
  if (!API_KEY) throw new Error('Missing VITE_YOUTUBE_API_KEY')
  const out = {}
  for (let i = 0; i < videoIds.length; i += 50) { // API limit: 50 IDs per request
    const ids = videoIds.slice(i, i + 50).join(',')
    const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,status&id=${ids}&key=${API_KEY}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`YouTube API error ${res.status}`)
    const { items = [] } = await res.json()
    for (const v of items) {
      out[v.id] = {
        title: v.snippet.title,
        thumbnail: v.snippet.thumbnails?.high?.url,
        duration: formatDuration(v.contentDetails.duration),
        channelTitle: v.snippet.channelTitle,
        embeddable: v.status?.embeddable !== false,
      }
    }
  }
  return out
}
