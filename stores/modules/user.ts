import { defineStore } from 'pinia'
import { ref } from 'vue'

// 示例：带持久化的 store，演示 persist 用法
export const useUserStore = defineStore('user', () => {
  const token = ref('')

  function setToken(value: string) {
    token.value = value
  }

  return { token, setToken }
}, {
  persist: { key: 'user' }
} as any)
