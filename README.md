# UniSave · uni-app x 蒸汽模式模板

基于 **uni-app x + 蒸汽模式（Vapor）** 的轻量模板：`.uvue` 原生渲染、组合式 API、Pinia 持久化、请求封装、自绘 tabBar，内置 Wot UI X 组件与 z-paging-x 分页示例。

> 与旧版 uni-app 模板最大的不同：页面从 `src/` 挪到根目录并改成 `.uvue`，旧版 wot-ui（vue 版）被移除，改用 Wot UI X（uni-app x Vapor 版）；`vite.config.mts` + uni-helper 插件（uni-pages / uni-manifest）保留；UnoCSS 已按需求移除，样式用 scss。

## 平台支持

| Web | Android | iOS | 鸿蒙 | 微信小程序 | 支付宝小程序 |
|:--:|:--:|:--:|:--:|:--:|:--:|
| √ | √（5.21+） | √（5.11+） | √（5.0+） | √ | √ |

- 蒸汽模式只在 **App（Android / iOS / 鸿蒙）** 真生效；编译到 Web 目前仍以 VDOM 模式运行。
- uni-app x **不支持**抖音、快手、百度、QQ、京东、飞书、小红书、快应用等小程序。
- **Wot UI X 覆盖 H5 / App / 微信小程序；分页示例只覆盖 H5 / 微信小程序**。支付宝端保留基础模板能力，首页不渲染 `wd-*` 组件，也不展示分页入口。
- 开发工具要求：**HBuilderX 5.34+**（本模板按 5.34 验证）。

## 快速开始

```bash
# 安装依赖：要求 pnpm 12+（工程配置在 pnpm-workspace.yaml，.npmrc 只放 registry）
pnpm install

# 运行（会调起本机 HBuilderX 编译）
pnpm dev:web
pnpm dev:mp-weixin
pnpm dev:app-android

# 质量检查
pnpm type-check
pnpm lint
pnpm styleslint
pnpm test
```

> `uni-launch` 需要能找到 HBuilderX：先启动 HBuilderX，或设置 `HBUILDERX_CLI_PATH=/Applications/HBuilderX.app/Contents/MacOS/cli`。
> 依赖的 postinstall 白名单在 `pnpm-workspace.yaml` 的 `allowBuilds` 里；新增带构建脚本的依赖时要同步放行，否则 pnpm 会报 `ERR_PNPM_IGNORED_BUILDS`。

首次使用请在 HBuilderX 中打开本目录，`manifest.json → 可视化界面` 确认已勾选 **蒸汽模式**，并填入自己的 DCloud appid / 包名 / 图标。

## 目录结构

```
├─ pages/                 # 页面（.uvue），pages.json 中逐条注册
├─ layouts/               # 布局（.uvue），由 vite/uni-layouts-uvue 插件按页面套用
├─ components/            # 全局组件，easycom 自动引入（app-* 前缀）
├─ composables/           # 组合式函数
├─ router/                # 页面名称 → 路径映射与跳转封装
├─ services/              # 请求封装与业务接口
├─ stores/                # Pinia + uni storage 持久化插件
├─ uni_modules/           # 插件市场的 uni-app x 插件（z-paging-x 分页）
├─ utils/                 # dayjs / env / validate
├─ tests/                 # 纯函数单测（vitest）
├─ vite/                  # 本地 vite 插件（uvue 布局）
├─ App.uvue               # 全局样式与应用生命周期
├─ main.ts                # 应用入口，挂载 pinia
├─ pages.config.ts        # pages.json 的 TS 源（easycom / tabBar / globalStyle / 页面 style）
├─ manifest.config.ts     # manifest.json 的 TS 源，含 uni-app-x.vapor
├─ vite.config.mts        # uni() + uni-pages/uni-manifest + H5 代理
├─ pnpm-workspace.yaml    # pnpm 工程配置（linker / allowBuilds）
├─ pages.json             # 由 pages.config.ts 生成；平台条件块需在文件内维护
├─ manifest.json          # 由 manifest.config.ts 生成，不要手改
└─ uni.scss               # 全局 scss 变量
```

## 使用约定

- 新增页面：在 `pages/` 下建 `xxx/xxx.uvue`，在 `pages.config.ts` 里补 `path` 与 `style`（tab 页还要进 `tabBar.list`），再到 `router/index.ts` 的 `pagesMap` 补一条；`pages.json` 由 uni-pages 生成，平台专用的 `#ifdef` 块会在原文件里保留。
- 页面样式写在 `pages.config.ts` 的 `pages[].style` 里（`navigationStyle: custom`、`disableScroll` 等）。
- 组件用 `PascalCase` 或 easycom 标签（`<app-tabbar>`）引入。
- UI 组件用 `Wot UI X`（`@wot-ui/x@2.5.1`，pnpm 安装，easycom `^wd-(.*)` 自动引入），标签 `<wd-button>`、`<wd-icon>` 直接用；目前只在 H5 / App / 微信端启用，支付宝端用 `#ifdef` 排除。
- 分页用 `z-paging-x@1.0.1`（`uni_modules/z-paging-x`），示例页 `pages/paging/paging.uvue`；该页目前只在 H5 / 微信注册，首页入口也加了同样的平台条件。
- `uni_modules/**` 是第三方插件源码，不参与 eslint / stylelint。
- 环境区分：`.env*` 提供 `VITE_*` 变量，`utils/env.ts` 通过 `import.meta.env` 读取；web 调试的 `/api` 代理在 `vite.config.mts` 里配置。
- 持久化：store 第三个参数写 `persist: { key: 'xxx' }`，由 `stores/plugins/persist.ts` 落到 uni storage。
- 请求层不内置全局 loading：加载态由页面自己控制——动作类（提交、支付）用局部 `loading` 状态，列表类用 `z-paging-x` 的 `refreshing` / `loadingMore`，首屏可用骨架屏。
- 布局：`layouts/<name>/index.uvue` 就是一个布局，插件会在编译前把页面模板包进它，并在 `script setup` 顶部注入 import。启用方式是在 `vite.config.mts` 的 `pages` 里声明，例如 `{ 'pages/test/test': 'default' }`；`defaultLayout` 改成布局名即可全局套用，`false` 表示关闭某页。**官方 `@uni-helper/vite-plugin-uni-layouts` 不支持 `.uvue`**，所以这里用的是自研的 `vite/uni-layouts-uvue.ts`。

## ucss 红线（写样式前先看）

- 只支持 **flex 布局**，只支持 **class 选择器**，不支持后代选择器与 `::after` / `::before` 伪元素。
- 样式**不继承**：文字颜色/字号必须写在 `<text>` 上。
- 单位只用 `px` / `rpx` / `%`（`line-height` 可用 `em`）；`vh`、`vw`、`inset` 简写不可用。
- 不支持 `filter: blur()`；`background-image` 渐变、`backdrop-filter` 属“可用但不能拍平”，建议按纯色 + 半透明叠层设计。
- 非 Web 端不支持 `scoped`，组件样式靠默认的样式隔离策略 2.0。
- 图标不要用 iconfont（依赖伪元素），用图片或 unicode 文字。
- scss 可以用（官方支持，纯编译期，不影响运行时性能），但**嵌套会编译成后代选择器**，蒸汽模式运行时只认单个 class 和分组选择器，所以嵌套只能用来做 `&__modifier` 这种 class 拼接，不要写 `.a .b`。

## 从旧模板迁移过来的差异

| 旧 | 新 |
| --- | --- |
| `.vue` 页面 + `definePage()` | `.uvue` 页面 + `pages.json` 注册 |
| `@wot-ui/router` + 虚拟路由 | `router/index.ts` 手写映射 + `uni.navigateTo/switchTab` |
| `wd-tabbar` 自绘 tabBar | `app-tabbar` 组件 + 隐藏原生 tabBar |
| `@uni-helper/uni-network` | `services/request` 仍基于 `uni-network`（实例 + 响应拦截器 + 泛型封装），不再内置全局 loading |
| `pinia-plugin-persist-uni` | 自写 `uni storage` 持久化插件 |
| 样式 | scss（仅编译期）+ `uni.scss` 变量，无原子类 |
| 旧 `vite.config.ts` / `pages.config.ts` | 保留 `vite.config.mts` + `pages.config.ts` / `manifest.config.ts`，由 uni-helper 插件生成 JSON |
| `@uni-helper/vite-plugin-uni-layouts`（只认 `.vue`） | 自研 `vite/uni-layouts-uvue.ts`，支持 `.uvue` 页面 |

## 文档

- uni-app x 蒸汽模式：https://doc.dcloud.net.cn/uni-app-x/app-vapor.html
- ucss 支持清单：https://doc.dcloud.net.cn/uni-app-x/css/
- pages.json：https://doc.dcloud.net.cn/uni-app-x/collocation/pagesjson
- manifest.json：https://doc.dcloud.net.cn/uni-app-x/collocation/manifest.html

## 已知限制

- `pages.json` / `manifest.json` 是生成物：常规配置改 `pages.config.ts` / `manifest.config.ts`；`pages.json` 里的平台 `#ifdef` 块属于保留区，需要直接改 JSON。
- Wot UI X 的 `wd-icon` 在小程序端使用 `at.alicdn.com` 的远程 ttf，正式发布前要把该域名加入小程序的 downloadFile 合法域名，否则图标不显示。
- 首页的 Wot UI 示例在 H5 / App / 微信启用，分页示例只在 H5 / 微信启用；支付宝端只保留基础模板。
- App 端（Android / iOS / 鸿蒙）蒸汽模式的真机效果尚未验证，CLI 运行 App 需要先把本目录导入 HBuilderX。
- `.uvue` 不参与 ESLint，tsconfig 只检查 `.ts` / `.d.ts`；页面脚本错误以 HBuilderX 编译结果为准。
- `manifest.json` 的 DCloud appid 和微信 appid 仍是占位值，打包前必须替换。
- uvue 布局插件依赖 `enforce: 'pre'` 的 vite transform 改写页面源码，H5 / 小程序已按同一插件链编译；App 端（HBuilderX 原生编译）是否复用该 transform 尚未实测。即使不生效也只是布局不套上，页面照原样渲染，不会报错。
