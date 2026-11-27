import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

const backend = 'http://localhost:3000'

const proxy: Record<string, any> = {
  '/api': { target: backend, changeOrigin: true },
  '/sitemap.xml': { target: backend, changeOrigin: true, rewrite: () => '/api/v1/sitemap.xml' },
}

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
