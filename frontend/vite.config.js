import { defineConfig } from 'vite'

export default defineConfig({
  // Proxy para evitar CORS en desarrollo:
  // las llamadas a /api/* se redirigen al backend en :3000
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
