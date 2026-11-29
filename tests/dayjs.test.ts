import { describe, expect, it } from 'vitest'
import { formatTime, isMillisecondTimestamp } from '../utils/dayjs'

describe('dayjs utils', () => {
  it('识别 13 位毫秒时间戳', () => {
    expect(isMillisecondTimestamp(1700000000000)).toBe(true)
    expect(isMillisecondTimestamp(1700000000)).toBe(false)
  })

  it('按默认格式输出日期', () => {
    expect(formatTime(1700000000000)).toBe('2023-11-15')
    expect(formatTime()).toBe('')
  })
})
