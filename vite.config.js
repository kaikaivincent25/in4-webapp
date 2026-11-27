import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // lucide-react 1.79.0 publishes a missing ESM entrypoint; use its bundled
  // CommonJS entry until the dependency publishes a valid module target.
  resolve: { alias: { 'lucide-react': path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'node_modules/lucide-react/dist/cjs/lucide-react.js') } },
})
