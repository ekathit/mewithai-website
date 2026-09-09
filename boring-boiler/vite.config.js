import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  envDir: false,
  publicDir: 'public',
  plugins: [react()],
  server: {
    fs: {
      strict: true,
      allow: [
        fileURLToPath(new URL('.', import.meta.url)),
        fileURLToPath(new URL('../node_modules', import.meta.url))
      ],
      deny: [
        '.env',
        '.env.*',
        '**/.env*',
        '**/.local/**',
        '**/server/**',
        '**/tests/**',
        '**/docs/**',
        '**/*.md',
        '**/.git/**',
        '*.{crt,pem}'
      ]
    }
  },
  build: { outDir: 'dist', emptyOutDir: true }
})
