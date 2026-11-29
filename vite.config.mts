import { fileURLToPath } from 'node:url'
import uniModule from '@dcloudio/vite-plugin-uni'
import UniLayouts from '@uni-helper/vite-plugin-uni-layouts'
import UniManifest from '@uni-helper/vite-plugin-uni-manifest'
import UniPages from '@uni-helper/vite-plugin-uni-pages'
import UnoCSS from 'unocss/vite'
import { defineConfig, loadEnv } from 'vite'

// uni() 插件在 ESM 下有双层 default，这里做一次兼容
const uni = (typeof uniModule === 'function' ? uniModule : (uniModule as any).default) as () => any

// 项目根目录（uni-app x 是根目录工程，没有 src/）
const root = fileURLToPath(new URL('.', import.meta.url))

// uni-app x 编译器基于 Vite 扩展，HBuilderX 会加载根目录的 vite.config 插件
// 用 .mts：uni-helper 插件是 ESM only，CJS 方式加载会失败
export default defineConfig((configEnv) => {
  const viteEnv = loadEnv(configEnv.mode, root)
  const { VITE_BASE_API, VITE_HTTP_URL } = viteEnv

  return {
    // HBuilderX 启动时 cwd 是插件目录，这里显式把 root 指到项目根
    root,
    resolve: {
      alias: [
        {
          find: '@',
          replacement: root
        }
      ]
    },
    server: {
      proxy: {
        // 请求代理（web 调试时生效）
        [VITE_BASE_API]: {
          target: VITE_HTTP_URL,
          secure: false,
          changeOrigin: true,
          rewrite: path => path.replace(VITE_BASE_API, VITE_BASE_API)
        }
      }
    },
    plugins: [
      // 文件系统路由：扫描 pages/ 生成根目录 pages.json
      UniPages({
        dir: 'pages',
        outDir: '.',
        homePage: 'pages/launch/launch',
        exclude: ['**/components/**/*.*'],
        subPackages: [],
        debug: true
      }),
      // 根目录 layouts/ 目录的布局能力
      UniLayouts({
        cwd: root,
        layoutDir: 'layouts'
      }),
      // 用 TypeScript 写 manifest.json
      UniManifest(),
      // uni-app x 官方编译插件，必须存在，否则只做普通 vite 构建
      uni(),
      // UnoCSS
      UnoCSS()
    ]
  }
})
