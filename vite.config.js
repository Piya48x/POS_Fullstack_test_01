import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,                     // ✅ ให้เครื่องอื่นเข้าได้
    port: 5173,
    allowedHosts: [
      '.ngrok-free.app',            // ✅ ให้ ngrok เข้าได้
      'localhost',
      '127.0.0.1',
    ],
  },
})
