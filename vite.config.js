import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' lets the built site work on any static host or sub-folder.
// server.host exposes the dev server on your Wi-Fi so you can test on your phone.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: true },
})
