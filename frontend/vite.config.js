import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    // A fixed API URL, so tests don't depend on a local .env (CI has none).
    env: { VITE_API_URL: 'http://api.test' },
  },
})
