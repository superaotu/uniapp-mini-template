// 全局 loading 提示框：并发请求合并成一次，短请求不闪
// pending 与 visible 分开记，保证 showLoading / hideLoading 严格配对
export class Loading {
  // 在途请求数
  private pending = 0
  // 是否真的调过 uni.showLoading（决定 hide 时要不要调 hideLoading）
  private visible = false
  private timer: ReturnType<typeof setTimeout> | null = null

  show(loading: boolean) {
    if (!loading) {
      return
    }
    this.pending++
    // 只有首个请求启动计时；后续请求只累加，避免连续请求把 300ms 无限推迟
    if (this.pending === 1 && !this.visible && !this.timer) {
      this.timer = setTimeout(() => {
        this.timer = null
        this.visible = true
        uni.showLoading({
          title: '加载中',
          mask: true
        })
      }, 300)
    }
  }

  hide(loading: boolean) {
    if (!loading) {
      return
    }
    if (this.pending > 0) {
      this.pending--
    }
    if (this.pending > 0) {
      return
    }
    // 全部结束：清计时器，只有真的显示过才 hide，避免误关别的 loading
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
    if (this.visible) {
      this.visible = false
      uni.hideLoading()
    }
  }

  /**
   * 异常兜底：超时 / 取消时 config 可能丢失，无法判断这次有没有计过数，
   * 直接清空状态，宁可丢一个计数也不让遮罩卡死。
   */
  reset() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
    this.pending = 0
    if (this.visible) {
      this.visible = false
      uni.hideLoading()
    }
  }
}
