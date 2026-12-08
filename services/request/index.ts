import un, { type UnConfig } from '@uni-helper/uni-network'
import { getHttpUrl } from '@/utils/env'

/**
 * @see 文档：https://uni-network.netlify.app/
 */
export const instance = un.create({
  // baseUrl 已按端区分（H5 开发态走代理），见 utils/env.ts
  baseUrl: getHttpUrl(),
  // 超时统一由 VITE_REQUEST_TIMEOUT 控制
  timeout: Number(import.meta.env.VITE_REQUEST_TIMEOUT) || 20000,
  data: {}
})

// 响应拦截器只做业务错误提示与数据解包，不挂全局 loading
// 加载态交给页面处理：动作类用局部 loading，列表类用 z-paging 的 refreshing / loadingMore
instance.interceptors.response.use((response: any) => {
  const { errno } = response
  if (errno) {
    uni.showToast({
      title: '服务器出错，请稍后再试。',
      icon: 'none'
    })
    return Promise.reject(response)
  }
  return response.data
  // TODO 返回数据根据业务需求修改
})

type RequestData = Record<string, any>

/**
 * 预设的请求数据类型和响应数据类型
 * 泛型内数据类型：<响应数据类型, 请求数据类型>，可不传，默认为 <Record<string, any>, Record<string, any>>
 */
export async function request<T, D = RequestData>(
  url: string,
  data?: D,
  config?: UnConfig<T, D>
) {
  return instance.request<T, D, T>({ url, data, ...config })
}

export function upload<T, D = RequestData>(
  url: string,
  data?: D,
  config?: UnConfig<T, D>
) {
  return instance.upload({
    url,
    data,
    ...config
  })
}
