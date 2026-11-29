// 全局 loading：多个请求并发时只展示一次，超过 300ms 才显示
export class Loading {
  times = 0
  timer: ReturnType<typeof setTimeout> | null = null

  show(loading: boolean) {
    if (!loading) {
      return
    }

    if (this.timer) {
      clearTimeout(this.timer)
    }
    this.times++
    this.timer = setTimeout(() => {
      uni.showLoading({
        title: '加载中',
        mask: true
      })
    }, 300)
  }

  hide(loading: boolean) {
    if (!loading) {
      return
    }

    this.times--
    if (this.times <= 0) {
      if (this.timer) {
        clearTimeout(this.timer)
        this.timer = null
      }
      uni.hideLoading()
      this.times = 0
    }
  }
}
