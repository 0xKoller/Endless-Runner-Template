import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Studio sandbox serves the dev server on 0.0.0.0:3000 and proxies it behind a
// generated domain, so we bind that port and allow any Host header.
export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 3000, allowedHosts: true },
  preview: { host: true, port: 3000, allowedHosts: true },
})
