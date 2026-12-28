import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  test: { environment: "jsdom", setupFiles: "./testSetup.js", globals: true },
  server: {
    cors: false,
    host: "127.0.0.1", port: mode === 'e2e' ? 5174 : 5173, strictPort: true,
    proxy: {
      '/api': {
        target: mode === 'e2e' ? 'http://127.0.0.1:3004' : 'http://127.0.0.1:3003',
        changeOrigin: true
      }
    }
  }
}))
