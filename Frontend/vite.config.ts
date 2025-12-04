import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5176,
    host: true,
    strictPort: true,
    // HTTPS will be handled by the proxy/middleware if needed
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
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
    __DEV__: JSON.stringify(false),
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom']
  }
})