import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

const backend = 'http://localhost:3000'

// Shared dev/preview proxy: the API and the sitemap live on the backend.
const proxy: Record<string, any> = {
  '/api': { target: backend, changeOrigin: true },
  '/sitemap.xml': { target: backend, changeOrigin: true, rewrite: () => '/api/v1/sitemap.xml' },
}

// Under the Coder dashboard the API is served at $BACKEND_PUBLIC/api/v1 (a different path
// prefix than the frontend). When that env var is present, proxy the exact path too, so the
// same dev server works both locally and through the dashboard.
const backendPublic = process.env.BACKEND_PUBLIC
if (backendPublic && backendPublic !== '/') {
  proxy[`${backendPublic}api`] = {
    target: backend,
    changeOrigin: true,
    rewrite: (p: string) => p.replace(backendPublic, '/'),
  }
}

export default defineConfig({
  plugins: [
    react(),
    // A proper PWA: precaches the app shell and registers a service worker. API calls stay
    // network-only (no stale statistics). The manifest is the static public/manifest.webmanifest.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/sitemap\.xml$/, /^\/robots\.txt$/],
      },
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 5173,
    proxy,
  },
  // `vite preview` serves the production build; proxy the API so it can be checked locally.
  preview: {
    port: 4173,
    proxy,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          query: ['@tanstack/react-query'],
        },
      },
    },
  },
})
