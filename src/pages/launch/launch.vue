<script lang="ts" setup>
definePage({
  name: 'launch',
  type: 'home',
  style: {
    navigationStyle: 'custom',
  },
})
console.log('启动页')
</script>

<template>
  <view class="launch-page">
    <view class="launch-page__glow launch-page__glow--top" />
    <view class="launch-page__glow launch-page__glow--bottom" />

    <view class="launch-page__content">
      <view class="launch-page__badge">
        <view class="launch-page__badge-ring" />
        <view class="launch-page__badge-core" />
      </view>

      <view class="launch-page__text">
        <text class="launch-page__title">
          UniSave
        </text>
        <text class="launch-page__subtitle">
          更轻一点的 uni-app 小程序模板
        </text>
      </view>
    </view>

    <view class="launch-page__footer">
      <button class="launch-page__skip" @tap="enterHome">
        跳过
      </button>
      <text class="launch-page__tip">
        正在进入首页...
      </text>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.launch-page {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 100vh;
  padding: 120rpx 48rpx 88rpx;
  overflow: hidden;
  color: #fff;
  background:
    radial-gradient(circle at top, rgb(86 122 255 / 26%), transparent 36%),
    radial-gradient(circle at bottom right, rgb(18 201 185 / 20%), transparent 28%),
    linear-gradient(160deg, #10152d 0%, #17203d 46%, #0b1224 100%);
}

.launch-page__content {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 48rpx;
  align-items: center;
  justify-content: center;
}

.launch-page__badge {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 180rpx;
  height: 180rpx;
}

.launch-page__badge-ring {
  position: absolute;
  inset: 0;
  background: linear-gradient(145deg, rgb(255 255 255 / 12%), rgb(255 255 255 / 2%));
  backdrop-filter: blur(10px);
  border: 2rpx solid rgb(255 255 255 / 22%);
  border-radius: 44rpx;
}

.launch-page__badge-core {
  width: 72rpx;
  height: 72rpx;
  background: linear-gradient(145deg, #73a3ff 0%, #57d4c1 100%);
  border-radius: 24rpx;
  box-shadow: 0 14rpx 36rpx rgb(87 212 193 / 35%);
}

.launch-page__text {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  align-items: center;
  text-align: center;
}

.launch-page__title {
  font-size: 60rpx;
  font-weight: 700;
  line-height: 1.2;
}

.launch-page__subtitle {
  max-width: 520rpx;
  font-size: 28rpx;
  line-height: 1.7;
  color: rgb(232 238 255 / 72%);
}

.launch-page__footer {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  align-items: center;
}

.launch-page__skip {
  min-width: 176rpx;
  height: 72rpx;
  padding: 0 28rpx;
  margin: 0;
  font-size: 26rpx;
  line-height: 72rpx;
  color: #fff;
  background: rgb(255 255 255 / 12%);
  border: 1rpx solid rgb(255 255 255 / 16%);
  border-radius: 999rpx;
}

.launch-page__skip::after {
  border: 0;
}

.launch-page__tip {
  font-size: 24rpx;
  color: rgb(232 238 255 / 54%);
}

.launch-page__glow {
  position: absolute;
  filter: blur(28rpx);
  border-radius: 999rpx;
}

.launch-page__glow--top {
  top: 72rpx;
  left: -48rpx;
  width: 280rpx;
  height: 280rpx;
  background: rgb(110 147 255 / 18%);
}

.launch-page__glow--bottom {
  right: -88rpx;
  bottom: 180rpx;
  width: 320rpx;
  height: 320rpx;
  background: rgb(81 215 194 / 16%);
}
</style>
