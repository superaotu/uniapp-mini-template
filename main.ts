import { createSSRApp } from 'vue'
import { pinia } from '@/stores'
import App from './App.uvue'
import 'uno.css'

// uni-app x 入口：只负责创建应用与挂载 pinia，路由由 pages.json 接管
export function createApp() {
  const app = createSSRApp(App)
  app.use(pinia)
  return {
    app
  }
}
