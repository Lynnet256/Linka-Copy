import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/lib': path.resolve(__dirname, './src/lib'),
      '@/store': path.resolve(__dirname, './src/store'),
      '@/utils': path.resolve(__dirname, './src/utils'),
      '@/types': path.resolve(__dirname, './src/types'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/services': path.resolve(__dirname, './src/services'),
      '@/middleware': path.resolve(__dirname, './src/middleware'),
      '@/pages': path.resolve(__dirname, './src/pages'),
      '@/contexts': path.resolve(__dirname, './src/contexts')
    }
  },
  server: {
    port: 5176,
    host: true,
    strictPort: false, // Allow port fallback if 5176 is occupied
    hmr: {
      overlay: true
    },
    // HTTPS will be handled by the proxy/middleware if needed
    headers: {
      // Security headers for development server - Updated to match production
      // Changed from DENY to SAMEORIGIN for proper SPA functionality
      'X-Frame-Options': 'SAMEORIGIN',
      'X-Content-Type-Options': 'nosniff',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      // Add CSP header for development consistency
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https: wss:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'"
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true, // Enable for better debugging and HMR
    minify: 'terser',
    target: 'es2015',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom']
        }
      }
    }
  },
  preview: {
    port: 4173,
    host: true,
  },
  define: {
    __DEV__: JSON.stringify(true), // Enable development mode for proper HMR
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
    exclude: [] // Ensure all deps are optimized
  },
  // Ensure HMR works properly
  esbuild: {
    logOverride: { 'this-is-undefined-in-esm': 'silent' }
  }
})