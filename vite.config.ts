import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import compression from 'vite-plugin-compression'

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['@babel/plugin-syntax-import-meta'],
      },
    }),
    compression({
      verbose: false,
      algorithm: 'gzip',
      ext: '.gz',
    }),
  ],
  optimizeDeps: {
    exclude: ['pdfjs-dist'],
    include: ['react', 'react-dom', 'framer-motion', 'axios'],
  },
  build: {
    chunkSizeWarningLimit: 1000,
    target: 'esnext',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('three')) return 'three';
          if (id.includes('framer-motion')) return 'framer';
          if (id.includes('pdfjs-dist')) return 'pdf';
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
              return 'vendor';
            }
            return 'vendor-other';
          }
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true,
    middlewareMode: false,
    proxy: {
      // Infip from browser: avoid CORS during `npm run dev` (see src/services/infipImage.ts).
      '/api/infip': {
        target: 'https://api.infip.pro',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/infip/, ''),
      },
    },
  },
  preview: {
    port: 5173,
    host: true,
    proxy: {
      '/api/infip': {
        target: 'https://api.infip.pro',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/infip/, ''),
      },
    },
  },
})