import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// 单测单独配置：不加载 vite.config.mts 里的 uni() 编译插件
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url))
    }
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts']
  }
})
