import { defineManifestConfig } from '@uni-helper/vite-plugin-uni-manifest'

export default defineManifestConfig({
  'name': 'UniSave',
  // TODO 换成你自己的 DCloud appid
  'appid': '',
  'description': 'uni-app x 蒸汽模式模板',
  'versionName': '2.0.0',
  'versionCode': '200',
  'transformPx': false,
  'uniStatistics': {
    enable: false
  },
  // 存在 uni-app-x 节点即声明为 uni-app x 项目
  'uni-app-x': {
    'vapor': true,
    'flex-direction': 'column',
    'styleIsolationVersion': '2',
    'vapor-render-target': 'bytecode'
  },
  'mp-weixin': {
    appid: 'touristappid',
    setting: {
      urlCheck: false
    },
    usingComponents: true
  },
  'mp-alipay': {
    usingComponents: true
  },
  'web': {
    router: {
      mode: 'history'
    }
  },
  'vueVersion': '3'
})
