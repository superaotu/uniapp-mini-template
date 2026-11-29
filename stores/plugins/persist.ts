import type { PiniaPluginContext } from 'pinia'

const STORAGE_PREFIX = 'pinia:'

/**
 * 极简持久化插件：store 声明 persist 后自动存取 uni storage
 * 用法：defineStore('user', setup, { persist: { key: 'user' } })
 */
export function uniPersistPlugin(context: PiniaPluginContext) {
  const persist = (context.options as any).persist
  if (!persist) {
    return
  }

  const key = `${STORAGE_PREFIX}${persist.key || context.store.$id}`
  const cached = uni.getStorageSync(key)
  if (cached) {
    context.store.$patch(cached)
  }

  context.store.$subscribe((_mutation, state) => {
    uni.setStorageSync(key, JSON.parse(JSON.stringify(state)))
  })
}
