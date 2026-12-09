import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The dev server forwards API and poster requests to the Express backend on port 8000
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8000',
      '/uploads': 'http://localhost:8000',
    },
  },
})
