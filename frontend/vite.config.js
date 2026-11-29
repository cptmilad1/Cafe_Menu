import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // read VITE_* variables from the root .env (shared with the backend)
  envDir: '..',
  server: {
    host : true
  }
})
