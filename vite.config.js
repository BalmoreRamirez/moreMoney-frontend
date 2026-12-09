import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue()],
    build: {
      manifest: 'build-manifest.json',
      rollupOptions: {
        output: {
          manualChunks(id) {
            const primeVuePath = id.split('/node_modules/primevue/')[1]
            if (primeVuePath || id.includes('/node_modules/@primeuix/')) return 'primevue'
          },
        },
      },
      // El tamaño minificado sin compresión supera el transferido: los chunks mayores
      // del build actual se comprimen por debajo de 210 kB.
      chunkSizeWarningLimit: 750,
    },
    server: {
      host: '0.0.0.0',
      watch: {
        usePolling: true,
      },
      proxy: {
        '/api': {
          target: env.VITE_API_TARGET || 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },
  }
})
