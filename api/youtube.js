const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/
const MAX_VIDEO_IDS = 50

export function createYouTubeApiHandler(getApiKey = () => process.env.YOUTUBE_API_KEY) {
  return async function youtubeApiHandler(request, response) {
    response.setHeader('Content-Type', 'application/json; charset=utf-8')
    response.setHeader('Cache-Control', 'private, no-store')

    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET')
      response.statusCode = 405
      response.end(JSON.stringify({ error: 'Method not allowed' }))
      return
    }

    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`)
    const ids = [...new Set((url.searchParams.get('ids') || '').split(',').filter(Boolean))]
    if (!ids.length || ids.length > MAX_VIDEO_IDS || ids.some((id) => !VIDEO_ID_PATTERN.test(id))) {
      response.statusCode = 400
      response.end(JSON.stringify({ error: 'Provide between 1 and 50 valid YouTube video IDs.' }))
      return
    }

    const apiKey = getApiKey()
    if (!apiKey) {
      response.statusCode = 500
      response.end(JSON.stringify({ error: 'YouTube API key is not configured on the server.' }))
      return
    }

    try {
      const youtubeUrl = new URL('https://www.googleapis.com/youtube/v3/videos')
      youtubeUrl.searchParams.set('part', 'snippet,contentDetails,status')
      youtubeUrl.searchParams.set('id', ids.join(','))
      youtubeUrl.searchParams.set('key', apiKey)

      const youtubeResponse = await fetch(youtubeUrl)
      if (!youtubeResponse.ok) {
        response.statusCode = youtubeResponse.status
        response.end(JSON.stringify({ error: `YouTube API error ${youtubeResponse.status}` }))
        return
      }

      const { items = [] } = await youtubeResponse.json()
      const videos = {}
      for (const video of items) {
        videos[video.id] = {
          title: video.snippet.title,
          thumbnail: video.snippet.thumbnails?.medium?.url ?? video.snippet.thumbnails?.default?.url,
          duration: video.contentDetails.duration,
          channelTitle: video.snippet.channelTitle,
          embeddable: video.status?.embeddable !== false,
        }
      }

      response.statusCode = 200
      response.end(JSON.stringify({ videos }))
    } catch (error) {
      console.error('YouTube API proxy request failed.', error)
      response.statusCode = 502
      response.end(JSON.stringify({ error: 'Could not load video details from YouTube.' }))
    }
  }
}

export default createYouTubeApiHandler()
