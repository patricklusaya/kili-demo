import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1200,
  },
  ssr: {
    // bundle these so the prerender step does not depend on their ESM/CJS quirks
    noExternal: ['lucide-react', 'framer-motion'],
  },
})
