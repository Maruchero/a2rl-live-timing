import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0', // Expose to outside container
    proxy: {
      '/api': {
        target: 'https://ptqtimingapi-a2rl-dev.paceteq.net',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        // Inject Basic Auth for the proxy
        auth: 'a2rl_02:2fJvdtv8PhIB23jbpqgJOHdIWx6e8LkK'
      }
    }
  }
})
