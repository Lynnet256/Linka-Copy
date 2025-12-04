import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Android-optimized Vite configuration for Pixel 9 emulator
export default defineConfig({
  plugins: [react()],
  
  server: {
    host: '0.0.0.0',
    port: 5176,
    strictPort: true,
    hmr: {
      port: 5177,
      overlay: true
    }
  },
  
  build: {
    target: 'esnext',
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          utils: ['clsx', 'tailwind-merge']
        }
      }
    },
    chunkSizeWarningLimit: 1000
  },
  
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'clsx',
      'tailwind-merge'
    ],
    exclude: ['@vite/client', '@vite/env']
  },
  
  define: {
    __DEV__: JSON.stringify(process.env.NODE_ENV === 'development'),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString())
  },
  
  css: {
    devSourcemap: true,
    postcss: './postcss.config.js'
  },
  
  // Performance optimizations for Android
  esbuild: {
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    target: 'chrome90'
  },
  
  // Improve rendering performance
  preview: {
    port: 4173,
    host: '0.0.0.0',
    strictPort: true
  }
})