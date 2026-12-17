import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createYouTubeApiHandler } from './api/youtube.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'local-youtube-api',
        configureServer(server) {
          server.middlewares.use('/api/youtube', createYouTubeApiHandler(() => env.YOUTUBE_API_KEY))
        },
      },
    ],
  }
})
