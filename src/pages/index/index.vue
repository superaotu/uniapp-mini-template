<script lang="ts" setup>
import { onLoad } from '@dcloudio/uni-app'
import Tabbar from '@/layouts/tabbar.vue'

definePage({
  name: 'index',
  style: {
    navigationStyle: 'custom',
  },
})

onLoad(() => {
  console.log('Index Load')
})
</script>

<template>
  <Tabbar>
    <view>
      Index
    </view>
  </Tabbar>
</template>

<style lang="scss" scoped>

</style>
