import { defineManifestConfig } from '@uni-helper/vite-plugin-uni-manifest'

export default defineManifestConfig({
  'name': 'UniSave',
  // TODO 换成你自己的 DCloud appid
  'appid': '',
  'description': 'uni-app x 蒸汽模式模板',
  'versionName': '2.0.0',
  'versionCode': '200',
  'transformPx': false,
  'app-plus': {
    usingComponents: true,
    nvueStyleCompiler: 'uni-app',
    compilerVersion: 3,
    splashscreen: {
      alwaysShowBeforeRender: true,
      waiting: true,
      autoclose: true,
      delay: 0
    },
    modules: {},
    distribute: {
      android: {
        permissions: []
      },
      ios: {},
      sdkConfigs: {}
    }
  },
  'app-harmony': {
    distribute: {}
  },
  'mp-harmony': {
    distribute: {}
  },
  'quickapp': {},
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
  'mp-baidu': {
    usingComponents: true
  },
  'mp-toutiao': {
    usingComponents: true
  },
  'uniStatistics': {
    enable: false
  },
  'vueVersion': '3',
  // 存在 uni-app-x 节点即声明为 uni-app x 项目
  'uni-app-x': {
    'vapor': true,
    'flex-direction': 'column',
    'styleIsolationVersion': '2',
    'vapor-render-target': 'bytecode',
    // Wot UI X 的 .vue 组件统一按 ts 解析
    'vapor-default-script-lang': 'ts'
  },
  'web': {
    router: {
      mode: 'history'
    }
  }
})
