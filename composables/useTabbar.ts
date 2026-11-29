import { computed, ref } from 'vue'

export interface TabbarItem {
  name: string
  value?: number
  active: boolean
  title: string
  icon: string
  path: string
}

// tab 配置：name 与 pages.json 中 tabBar.list 的页面一一对应
const tabbarItems = ref<TabbarItem[]>([
  { name: 'index', active: true, title: '首页', icon: 'home', path: '/pages/index/index' },
  { name: 'test', active: false, title: 'Test', icon: 'user', path: '/pages/test/test' }
])

export function useTabbar() {
  const tabbarList = computed(() => tabbarItems.value)

  const activeTabbar = computed(() => {
    const item = tabbarItems.value.find(item => item.active)
    return item || tabbarItems.value[0]
  })

  const getTabbarPath = (name: string) => {
    const item = tabbarItems.value.find(item => item.name === name)
    return item?.path
  }

  const getTabbarItemValue = (name: string) => {
    const item = tabbarItems.value.find(item => item.name === name)
    return item?.value
  }

  const setTabbarItem = (name: string, value: number) => {
    const tabbarItem = tabbarItems.value.find(item => item.name === name)
    if (tabbarItem) {
      tabbarItem.value = value
    }
  }

  const setTabbarItemActive = (name: string) => {
    tabbarItems.value.forEach((item) => {
      item.active = item.name === name
    })
  }

  return {
    tabbarList,
    activeTabbar,
    getTabbarPath,
    getTabbarItemValue,
    setTabbarItem,
    setTabbarItemActive
  }
}
