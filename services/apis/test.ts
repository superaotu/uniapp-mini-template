import { request } from '../request'

// 示例接口，替换为真实业务接口
export function getTestData() {
  return request<{ id: number }>({
    url: '/test'
  })
}
