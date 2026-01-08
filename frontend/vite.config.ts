import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  cacheDir: path.join(process.env.SYSTEMDRIVE ?? 'C:', 'vite-cache', 'projectflow'),
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', '@apollo/client', 'framer-motion'],
  },
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
    open: true,
  },
  preview: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
  },
})
