import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Actions 会注入 VITE_SITE_URL（https://<owner>.github.io/<repo>/）；
// 本地开发默认 http://localhost:5173/。手动构建时也可显式设置。
const SITE_URL = (process.env.VITE_SITE_URL || 'http://localhost:5173/').replace(/\/+$/, '') + '/'

// 生产构建的 JS/CSS 从 jsDelivr 的固定 tag 加载，页面本身仍部署在 GitHub Pages。
// 更新站点后：重新构建 -> 提交 web/dist -> 打新 tag（cdn-v2…）-> 修改这里的 CDN_BASE。
const CDN_BASE = 'https://testingcf.jsdelivr.net/gh/elliottfeng/3DME-resume@cdn-v1/web/dist/'

// 把 index.html 中的 __SITE_URL__ 替换为构建时的站点地址（开发/构建都生效）。
function siteUrlPlugin(): Plugin {
  return {
    name: 'site-url',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', SITE_URL)
    },
  }
}

export default defineConfig(({ mode }) => ({
  // 开发用相对路径；生产让 index.html 直接引用 jsDelivr 上的构建产物。
  base: mode === 'production' ? CDN_BASE : './',
  plugins: [react(), siteUrlPlugin()],
  server: { host: true, port: 5173 },
  build: {
    rollupOptions: {
      output: {
        // 固定文件名，确保 Pages 的 index.html 能稳定指向 tag 里的资源。
        entryFileNames: 'assets/index.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
}))
