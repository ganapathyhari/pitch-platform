import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id: string) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

// ─── Vite config ─────────────────────────────────────────────────────────────

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const anthropicKey = env.VITE_LLM_API_KEY ?? ''

  return {
    plugins: [
      figmaAssetResolver(),
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    assetsInclude: ['**/*.svg', '**/*.csv', '**/*.m4v', '**/*.mp4', '**/*.mov'],
    server: {
      host: '127.0.0.1',
      proxy: {
        // Browser calls /llm/v1/messages → Vite proxy forwards to Anthropic.
        // We must:
        //   1. Inject x-api-key and anthropic-version (auth)
        //   2. Remove origin and referer headers — Anthropic detects these and
        //      returns 401 "CORS requests must set anthropic-dangerous-direct-browser-access"
        //      even when the actual caller is a server-side proxy.
        '/llm': {
          target: 'https://api.anthropic.com',
          changeOrigin: true,
          secure: true,
          rewrite: (p) => p.replace(/^\/llm/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              // Inject auth headers
              if (anthropicKey) {
                proxyReq.setHeader('x-api-key', anthropicKey)
                proxyReq.setHeader('anthropic-version', '2023-06-01')
              }
              // Remove browser-origin headers so Anthropic treats this as
              // a server-to-server request, not a browser CORS request
              proxyReq.removeHeader('origin')
              proxyReq.removeHeader('referer')
            })
          },
        },
      },
    },
  }
})
