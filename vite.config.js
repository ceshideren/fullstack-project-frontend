import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const pathResolve = (dir) => path.resolve(__dirname, dir)

const toNumber = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export default defineConfig(({ mode }) => {
  const root = process.cwd()
  const env = loadEnv(mode, root, 'VITE_')

  const apiPrefix = env.VITE_API_BASE_URL || '/api'
  const apiProxyTarget = env.VITE_API_PROXY_TARGET

  return {
    plugins: [vue()],
    envPrefix: 'VITE_',
    define: {
      __APP_TITLE__: JSON.stringify(env.VITE_APP_TITLE || 'Vue3 Admin System')
    },
    resolve: {
      alias: {
        '@': pathResolve('./src'),
        '@components': pathResolve('./src/components'),
        '@views': pathResolve('./src/views'),
        '@stores': pathResolve('./src/stores'),
        '@utils': pathResolve('./src/utils')
      }
    },
    server: {
      host: '0.0.0.0',
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true
        }
      }
    },
    preview: {
      host: '0.0.0.0',
      port: toNumber(env.VITE_PREVIEW_PORT, 4173)
    },
    css: {
      modules: {
        localsConvention: 'camelCaseOnly'
      },
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler'
        }
      }
    },
    build: {
      target: 'es2018',
      sourcemap: mode !== 'production',
      chunkSizeWarningLimit: 1024,
      assetsInlineLimit: 4096,
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia'],
            elementPlus: ['element-plus'],
            echarts: ['echarts'],
            vendor: ['axios', '@element-plus/icons-vue']
          }
        }
      }
    },
    optimizeDeps: {
      include: ['axios', 'pinia', 'vue', 'vue-router', 'element-plus', 'echarts']
    },
    logLevel: 'info'
  }
})
