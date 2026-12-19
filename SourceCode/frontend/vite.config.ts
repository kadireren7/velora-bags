import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The dev server forwards API and uploaded-image requests to Spring Boot (port 8080),
// so the browser talks to a single origin during development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
      '/uploads': 'http://localhost:8080',
    },
  },
})
