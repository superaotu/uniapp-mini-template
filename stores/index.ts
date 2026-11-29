import { createPinia } from 'pinia'
import { uniPersistPlugin } from './plugins/persist'

export * from './modules'

export const pinia = createPinia()

// 基于 uni storage 的持久化插件
pinia.use(uniPersistPlugin)
