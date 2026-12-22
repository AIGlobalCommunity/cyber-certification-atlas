import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/cyber-certification-atlas/',
  plugins: [react(), tailwindcss()],
  build: { sourcemap: false },
})
