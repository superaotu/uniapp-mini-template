import { defineUniPages } from '@uni-helper/vite-plugin-uni-pages'

export default defineUniPages({
  easycom: {
    autoscan: true,
    custom: {
      '^app-(.*)': '@/components/app-$1/app-$1.uvue'
    }
  },
  // 页面级 style 在这里集中维护，uni-pages 扫描 pages/ 目录后按 path 合并
  pages: [
    {
      path: 'pages/launch/launch',
      style: {
        navigationStyle: 'custom',
        backgroundColor: '#10152D'
      }
    },
    {
      path: 'pages/index/index',
      style: {
        navigationStyle: 'custom',
        disableScroll: true,
        backgroundColor: '#F7F8FA'
      }
    },
    {
      path: 'pages/paging/paging',
      style: {
        navigationBarTitleText: 'z-paging-x'
      }
    },
    {
      path: 'pages/test/test',
      style: {
        navigationStyle: 'custom',
        disableScroll: true,
        backgroundColor: '#F7F8FA'
      }
    }
  ],
  homePage: 'pages/launch/launch',
  globalStyle: {
    navigationBarTitleText: 'UniSave',
    navigationBarBackgroundColor: '#FFFFFF',
    navigationBarTextStyle: 'black',
    backgroundColor: '#F7F8FA'
  },
  tabBar: {
    color: '#8A8F99',
    selectedColor: '#2F6BFF',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '首页'
      },
      {
        pagePath: 'pages/test/test',
        text: 'Test'
      }
    ]
  }
})
