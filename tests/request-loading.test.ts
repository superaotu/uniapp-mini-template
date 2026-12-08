import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Loading } from '../services/request/loading'

let showCount = 0
let hideCount = 0

beforeEach(() => {
  vi.useFakeTimers()
  showCount = 0
  hideCount = 0
  ;(globalThis as any).uni = {
    showLoading: () => showCount++,
    hideLoading: () => hideCount++
  }
})

afterEach(() => {
  vi.useRealTimers()
  delete (globalThis as any).uni
})

describe('loading', () => {
  it('300ms 内完成的请求不弹遮罩', () => {
    const loading = new Loading()
    loading.show(true)
    vi.advanceTimersByTime(100)
    loading.hide(true)

    expect(showCount).toBe(0)
    expect(hideCount).toBe(0)
  })

  it('超过 300ms 的请求弹一次、关一次', () => {
    const loading = new Loading()
    loading.show(true)
    vi.advanceTimersByTime(300)
    expect(showCount).toBe(1)

    loading.hide(true)
    expect(hideCount).toBe(1)
  })

  it('并发请求只弹一次、只关一次', () => {
    const loading = new Loading()
    loading.show(true)
    vi.advanceTimersByTime(100)
    loading.show(true)
    loading.show(true)
    vi.advanceTimersByTime(200)
    expect(showCount).toBe(1)

    loading.hide(true)
    loading.hide(true)
    expect(hideCount).toBe(0)
    loading.hide(true)
    expect(hideCount).toBe(1)
    expect(showCount).toBe(1)
  })

  it('显示中再来新请求不会重复弹遮罩', () => {
    const loading = new Loading()
    loading.show(true)
    vi.advanceTimersByTime(300)
    expect(showCount).toBe(1)

    // 遮罩已显示后再进来一个请求，走的是累加计数，不应再 showLoading
    loading.show(true)
    vi.advanceTimersByTime(300)
    expect(showCount).toBe(1)

    loading.hide(true)
    loading.hide(true)
    expect(hideCount).toBe(1)
  })

  it('错峰发起的请求在 300ms 就弹，不等请求停下（旧实现会被不断重置计时器）', () => {
    const loading = new Loading()
    // 每 150ms 发起一个请求并保持未返回，旧实现每次 show 都重置 300ms，遮罩迟迟不出现
    for (let i = 0; i < 4; i++) {
      loading.show(true)
      vi.advanceTimersByTime(150)
    }

    expect(showCount).toBe(1)

    for (let i = 0; i < 4; i++) {
      loading.hide(true)
    }
    expect(hideCount).toBe(1)
  })

  it('多余的 hide 不会产生额外的 hideLoading', () => {
    const loading = new Loading()
    loading.show(true)
    vi.advanceTimersByTime(300)
    loading.hide(true)
    loading.hide(true)
    loading.hide(true)

    expect(showCount).toBe(1)
    expect(hideCount).toBe(1)
  })

  it('loading:false 的请求不参与计数', () => {
    const loading = new Loading()
    loading.show(false)
    vi.advanceTimersByTime(300)
    loading.hide(false)
    expect(showCount).toBe(0)
    expect(hideCount).toBe(0)

    // 之后正常请求不受影响
    loading.show(true)
    vi.advanceTimersByTime(300)
    loading.hide(true)
    expect(showCount).toBe(1)
    expect(hideCount).toBe(1)
  })

  it('reset 能清掉已显示的遮罩和计数', () => {
    const loading = new Loading()
    loading.show(true)
    vi.advanceTimersByTime(300)
    expect(showCount).toBe(1)

    loading.reset()
    expect(hideCount).toBe(1)

    // reset 后计数归零，新请求重新走完整流程
    loading.show(true)
    vi.advanceTimersByTime(300)
    expect(showCount).toBe(2)
    loading.hide(true)
    expect(hideCount).toBe(2)
  })
})
