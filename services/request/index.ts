import { getHttpUrl } from '@/utils/env'
import { Loading } from './loading'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

export interface RequestOptions {
  // 相对路径，例如 /test
  url: string
  method?: HttpMethod
  data?: Record<string, any>
  header?: Record<string, string>
  // 是否展示全局 loading，默认 true
  loading?: boolean
}

// 业务响应结构，按后端约定调整
interface ApiResponse<T> {
  errno?: number
  data: T
  message?: string
}

const loading = new Loading()
const TIMEOUT = 15000

/**
 * 基于 uni.request 的轻封装：统一 baseUrl、超时、全局 loading、errno 处理
 */
export function request<T>(options: RequestOptions): Promise<T> {
  const {
    url,
    method = 'GET',
    data = {},
    header = {},
    loading: withLoading = true
  } = options

  loading.show(withLoading)

  return new Promise<T>((resolve, reject) => {
    uni.request({
      url: `${getHttpUrl()}${url}`,
      method,
      data,
      timeout: TIMEOUT,
      header: {
        'Content-Type': 'application/json',
        ...header
      },
      success: (res) => {
        const body = res.data as ApiResponse<T>
        if (body != null && body.errno) {
          uni.showToast({
            title: '服务器出错，请稍后再试。',
            icon: 'none'
          })
          reject(body)
          return
        }
        resolve(body == null ? (null as T) : body.data)
      },
      fail: (error) => {
        reject(error)
      },
      complete: () => {
        loading.hide(withLoading)
      }
    })
  })
}

// 上传文件
export function upload<T>(url: string, filePath: string, name = 'file', formData?: Record<string, any>) {
  loading.show(true)

  return new Promise<T>((resolve, reject) => {
    uni.uploadFile({
      url: `${getHttpUrl()}${url}`,
      filePath,
      name,
      formData,
      success: (res) => {
        const body = JSON.parse(res.data) as ApiResponse<T>
        resolve(body.data)
      },
      fail: (error) => {
        reject(error)
      },
      complete: () => {
        loading.hide(true)
      }
    })
  })
}
