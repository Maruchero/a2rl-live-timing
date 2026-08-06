import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      host: '0.0.0.0', // Expose to outside container
      proxy: {
        '/api': {
          target: env.API_BASE_URL || 'https://ptqtimingapi-a2rl-dev.paceteq.net',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
          // Inject Basic Auth from environment variables
          auth: env.API_AUTH_TOKEN || ''
        }
      }
    }
  }
})
