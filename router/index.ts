// 页面名称 → 路径。uni-app x 没有自动路由，新增页面时同步 pages.json 与本文件
export const pagesMap = {
  launch: '/pages/launch/launch',
  index: '/pages/index/index',
  test: '/pages/test/test',
  paging: '/pages/paging/paging'
} as const

export type PageName = keyof typeof pagesMap

type PageQuery = Record<string, string | number>

function buildUrl(name: PageName, query?: PageQuery) {
  const url = pagesMap[name]
  if (!query) {
    return url
  }
  const params = Object.keys(query)
    .map(key => `${key}=${encodeURIComponent(String(query[key]))}`)
    .join('&')
  return params ? `${url}?${params}` : url
}

// 普通页面跳转（保留当前页）
export function navigateTo(name: PageName, query?: PageQuery) {
  uni.navigateTo({
    url: buildUrl(name, query)
  })
}

// 普通页面跳转（关闭当前页）
export function redirectTo(name: PageName, query?: PageQuery) {
  uni.redirectTo({
    url: buildUrl(name, query)
  })
}

// tab 页切换，仅适用于 pages.json 中 tabBar.list 内的页面
export function switchTab(name: PageName) {
  uni.switchTab({
    url: pagesMap[name]
  })
}

// 返回上一页
export function navigateBack(delta = 1) {
  uni.navigateBack({ delta })
}
