import { fileURLToPath } from 'node:url'
import uniModule from '@dcloudio/vite-plugin-uni'
import UniManifest from '@uni-helper/vite-plugin-uni-manifest'
import UniPages from '@uni-helper/vite-plugin-uni-pages'
import { defineConfig, loadEnv } from 'vite'
import UniLayoutsUvue from './vite/uni-layouts-uvue'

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
        // uni-app x 只有 H5 走 vite dev server，代理仅在 H5 调试时生效
        [VITE_BASE_API]: {
          target: VITE_HTTP_URL,
          secure: false,
          changeOrigin: true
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
      // 用 TypeScript 写 manifest.json
      UniManifest(),
      // uvue 布局：页面模板按配置包进 layouts/ 下的布局组件（官方 uni-layouts 插件不支持 uvue）
      UniLayoutsUvue({
        layoutDir: 'layouts',
        // 默认不套布局，只给显式声明的页面套；改成布局名即可全局启用
        defaultLayout: false,
        pages: {
          'pages/test/test': 'default'
        }
      }),
      // uni-app x 官方编译插件，必须存在，否则只做普通 vite 构建
      uni()
    ]
  }
})
