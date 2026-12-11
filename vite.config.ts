import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the static build can be hosted from any path.
// Two pages: the main presentation (index.html) and the mentor deck (mentors/index.html → /mentors).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        mentors: resolve(import.meta.dirname, 'mentors/index.html'),
      },
    },
  },
})
