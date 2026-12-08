import un, { type UnConfig } from '@uni-helper/uni-network'
import { getHttpUrl } from '@/utils/env'
import { Loading } from './loading'

/**
 * @see 文档：https://uni-network.netlify.app/
 */
export const instance = un.create({
  // baseUrl 已按端区分（H5 开发态走代理），见 utils/env.ts
  baseUrl: getHttpUrl(),
  // 超时统一由 VITE_REQUEST_TIMEOUT 控制
  timeout: Number(import.meta.env.VITE_REQUEST_TIMEOUT) || 20000,
  data: {},
  // 默认展示全局 loading
  loading: true
})
const loading = new Loading()

// 请求拦截器
instance.interceptors.request.use((config) => {
  loading.show(config.loading)
  return config
})

instance.interceptors.response.use((response: any) => {
  const { errno } = response
  const loadingEnabled = response.config?.loading ?? true
  if (errno) {
    uni.showToast({
      title: '服务器出错，请稍后再试。',
      icon: 'none'
    })
    loading.hide(loadingEnabled)
    return Promise.reject(response)
  }
  loading.hide(loadingEnabled)
  return response.data
  // TODO 返回数据根据业务需求修改
}, (error) => {
  // 超时 / 断网时 error.config 可能不存在，兜底按“已开启 loading”收尾，避免二次报错盖住原始错误
  loading.hide(error?.config?.loading ?? true)
  return Promise.reject(error)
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
