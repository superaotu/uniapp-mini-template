# AGENTS.md

本文件是给进入本仓库工作的 AI 代理看的操作手册。目标不是介绍技术栈，而是让代理在最短时间内按本项目真实约定完成改动，避免误改、漏改和无效重构。

## 0. 背景

- 这是一个 **uni-app x 蒸汽模式（Vapor）** 模板工程，不是传统 uni-app 工程
- 源码入口在项目根目录，**没有 `src/`、`dist/`**；但保留 `vite.config.mts` + uni-helper 插件链
- 编译由 **HBuilderX（5.34+）** 或 `@dcloudio/hbuilderx-cli` 完成，不走 npm 里的 `@dcloudio/*` 编译器

## 1. 你正在接手的项目

- 项目类型：uni-app x（`.uvue`），Web + Android/iOS/鸿蒙 + 微信/支付宝小程序
- 主要技术：`uvue`、组合式 API、`TypeScript`、`Pinia`、`scss`、`uni.request`
- 包管理器：`pnpm` 12+；工程级配置在 `pnpm-workspace.yaml`（`nodeLinker: hoisted`、`allowBuilds`），`.npmrc` 只放 registry
- 路由：`pages.config.ts` 经 uni-pages 生成 `pages.json`，页面跳转仍走 `router/index.ts` 的 `pagesMap`（没有 vue-router）
- 请求封装：`services/request`（基于 `uni.request`）
- UI：Wot UI X（uni-app x Vapor 版）+ 自绘 `app-*` 基础组件；分页用 z-paging-x

## 2. 第一原则

1. 先读再改，优先读与任务直接相关的页面、接口、store、`pages.config.ts`。
2. 保持小步修改，沿用现有目录、命名、调用方式和代码风格。
3. 不主动做大重构，不顺手清理无关代码，不引入新的架构层或新的 vue 版 UI 库。
4. 能复用现有封装时，不绕过封装直接写 `uni.request` / `uni.navigateTo`。
5. 改动后至少做一轮和风险匹配的自检（`pnpm type-check`、`pnpm lint`，必要时编译）。
6. 改动后务必在代码里加简短注释，说明“为什么”，不要长篇解释。
7. 单位使用 `rpx`；文字样式写在 `<text>` 上；不要写伪元素和 `vh/inset`。
8. 使用 `TypeScript`，枚举用 `enum` 或字面量联合；尽量用箭头函数。
9. 页面入口文件 `pages/xxx/xxx.uvue`，与目录同名。
10. 不要运行项目、不要调用 HBuilderX GUI，除非用户明确要求。

## 3. 进入仓库后的最小阅读清单

- `README.md`：平台范围、脚本、ucss 红线
- `package.json`：可用的 npm 脚本与依赖
- `pages.config.ts`：页面注册、tabBar、easycom、页面 style（`pages.json` 由它生成）
- `manifest.json`：`uni-app-x.vapor` 等应用配置
- `main.ts` / `App.uvue`：应用入口与全局样式
- `components/app-tabbar/app-tabbar.uvue`：自绘 tabBar 与原生 tabBar 隐藏逻辑
- `router/index.ts`：页面名称 → 路径映射
- `services/request/index.ts`：请求封装与 loading 处理

## 4. 目录与职责

- `pages/**`：页面，全部 `.uvue`，必须在 `pages.config.ts` 注册
- `components/app-*/`：全局组件，easycom 规则 `^app-(.*)` 自动引入
- `composables/**`：组合式函数，如 `useTabbar`
- `router/index.ts`：唯一的路由映射与跳转封装
- `services/apis/*.ts`：按业务域拆分的接口
- `services/request/**`：请求层与全局 loading
- `stores/modules/*.ts`：Pinia store，需要持久化时声明 `persist`
- `stores/plugins/persist.ts`：uni storage 持久化插件
- `utils/**`：dayjs、env、validate
- `tests/**`：纯函数单测（vitest），组件测试暂不做
- `layouts/**`：布局组件（`.uvue`），由本地插件 `vite/uni-layouts-uvue.ts` 套到页面外层
- `vite/**`：本地 vite 插件，目前只有 uvue 布局插件

## 5. 自动/手写文件边界

以下文件 **是源码，需要手改**（和老 uni-app 相反）：

- `pages.config.ts` / `manifest.config.ts`：pages.json / manifest.json 的 TS 源，生成物不要手改
- `manifest.json`：应用信息、蒸汽模式开关
- `pages.json` 里的平台 `#ifdef` 块是保留区：uni-pages 会保留手写条件，改平台范围时直接改这里

以下文件不要手改：

- `unpackage/**`：HBuilderX 编译产物
- `node_modules/**`
- `uni-pages.d.ts`：插件生成声明

## 6. 新增页面（三处都要改）

1. 新建 `pages/xxx/xxx.uvue`，使用 `<script setup lang="ts">`。
2. 在 `pages.config.ts` 的 `pages` 追加 `{ path: 'pages/xxx/xxx', style: { navigationStyle: 'custom' } }`；首页永远放在数组第一位。
3. 在 `router/index.ts` 的 `pagesMap` 追加 `xxx: '/pages/xxx/xxx'`。

> 若是 tab 页，还要同步：`pages.config.ts` 的 `tabBar.list`、`composables/useTabbar.ts`、页面里 `<app-tabbar current="xxx">` 的 `current`。
>
> 页面需要套布局时，在 `vite.config.mts` 的 `UniLayoutsUvue({ pages: { 'pages/xxx/xxx': '布局名' } })` 里加一条；不要在页面里手写包裹组件。

## 7. 新增接口

1. 在 `services/apis/` 对应文件里用 `request<T>(url, data?, config?)` 或 `instance.get/post(...)`，两种都在用，别自创第三种。
2. 不要直接写 `uni.request`，也不要拼 baseUrl（`getHttpUrl()` 在请求层统一处理：H5 开发态走 `/api` 代理，其余端直连 `VITE_HTTP_URL`）。
3. 超时统一走 `VITE_REQUEST_TIMEOUT`，不要在单个接口里另设。
4. 响应拦截器已按 `errno/data/message` 约定处理：`errno` 非 0 统一 toast 并 reject，业务侧只关心成功数据。
5. 全局 loading 默认开启，单接口关闭传 `{ loading: false }`（轮询、埋点这类）。`Loading` 内部是 `pending`（在途数）+ `visible`（是否真的显示），`show` / `hide` 必须成对：只有首个请求启动 300ms 计时，后续只累加计数。不要改回"每次 show 都重置计时器"，那会让错峰发起的请求一直看不到遮罩，且可能在已显示时重复调 `showLoading` 造成遮罩关不掉。
6. 改 `services/request/loading.ts` 必须同步跑 `tests/request-loading.test.ts`（假定时器覆盖并发合并、短请求不弹、重复 show、多余 hide、`reset` 兜底）。

## 8. uni-app x 专属约束（改代码前必读）

| 约束 | 说明 |
| --- | --- |
| 只有 `.uvue` | 不能写 `.vue` 页面/组件；不要用 wot-ui、z-paging、uni-ui 的 vue 版，只用 x 版 |
| 组合式 API | 不支持选项式 API、mixin |
| 无 `definePage()` | 页面配置写在 `pages.config.ts` |
| 无自动路由 | 用 `router/index.ts` 映射，不要引 vue-router |
| ucss | 仅 flex；仅 class 选择器；无伪元素；样式不继承；单位 `px/rpx/%` |
| 无 `scoped` | 非 Web 端不支持；靠样式隔离策略 2.0 |
| 无 `filter: blur` | 渐变、`backdrop-filter` 谨慎使用，先按纯色方案设计 |
| npm | 可用纯 JS 库（pinia、dayjs、@uni-helper/uni-network）和 uni-app x 版组件库（@wot-ui/x）；不要引依赖 DOM 的库 |
| 环境变量 | `.env*` 的 `VITE_*` 由 `utils/env.ts` 通过 `import.meta.env` 读取；App 端未实测 |
| 路由跳转 | tab 页用 `uni.switchTab`，其余用 `uni.navigateTo` |
| 条件编译 | 尽量用跨平台写法；组件库/页面平台能力不一致时用 `#ifdef` 收口 |

## 9. 修改页面时优先留意这些联动点

- `pages.config.ts` 是否注册、首页顺序是否变化
- tabBar 的 `pagePath` 与 `useTabbar` 是否一致
- 新增/删除 tab 时，`app-tabbar` 的 `current` 是否正确
- 路由映射是否更新
- 是否有 ucss 不支持的写法（`vh`、`inset`、`::after`、`filter`、渐变）
- 多端差异：Android / iOS / 鸿蒙 / Web / 微信 / 支付宝

## 10. 常用命令

```sh
# 需要 pnpm 12+；首次安装会自动执行 allowBuilds 里的构建脚本
pnpm install
pnpm dev:web
pnpm dev:mp-weixin
pnpm dev:app-android
pnpm type-check
pnpm lint
pnpm styleslint
pnpm test
```

> `uni-launch` 找不到 HBuilderX 时，先启动 HBuilderX 或设置 `HBUILDERX_CLI_PATH=/Applications/HBuilderX.app/Contents/MacOS/cli`。

## 11. 工作方式要求

应该做：

- 改动前先搜索确认实现位置
- 优先改离需求最近的文件
- 结束时说明：改了哪些文件、为什么、验证情况、残留风险

不应该做：

- 不要把 `unpackage` 当源码改
- 不要新增和现有请求层、路由层平行的封装
- 不要为了“更优雅”大面积搬目录、改名
- 不要擅自引入 vue 版 UI 库或替换现有组件库/技术栈
- 不要使用 `import()` 动态导入

## 12. 提交前自检

- 页面是否已在 `pages.config.ts` 与 `router` 同步
- 新增带构建脚本的依赖是否已加进 `pnpm-workspace.yaml` 的 `allowBuilds`
- 平台差异组件/页面是否加了对应 `#ifdef`
- 样式是否只用 ucss 支持的属性与单位
- 文字样式是否写在 `<text>`
- 请求是否走统一封装
- 是否误改了 `unpackage/`
- 是否跑了 `pnpm type-check` / `pnpm lint`，没跑要说明原因

## 13. 分页组件 z-paging-x

- 分页用 `z-paging-x@1.0.1`（uni-app x 版），文件放在 `uni_modules/z-paging-x`；npm 上只到 0.4.0，新版从插件市场或 GitHub 仓库拿。
- 不要用 npm 依赖方式：easycom 解析不到，编译后 `usingComponents` 是空的。
- 直接从插件市场导入或用 `cp -RL node_modules/z-paging-x uni_modules/` 的方式落盘到 `uni_modules`，easycom 会自动识别。
- 用法：`<z-paging-x ref="paging" v-model="dataList" @query="queryList">`，`@query` 里拿到数据后调用 `paging.value?.complete(list)`。
- `uni_modules/**` 已在 eslint / stylelint 里忽略，别去改第三方源码。

## 14. UI 组件库 Wot UI X

- 组件库是 Wot UI X（插件市场 `id=31015`，面向 uni-app x Vapor），版本 `2.5.1`，103 个 `wd-*` 组件目录。
- 装法：`pnpm add @wot-ui/x`，`pages.config.ts` 的 `easycom.custom` 加 `'^wd-(.*)': '@wot-ui/x/components/wd-$1/wd-$1.vue'`。
- 前提：`pnpm-workspace.yaml` 里保持 `nodeLinker: hoisted`。pnpm 默认软链布局下 HBuilderX 可能解析不到组件；改布局后要重新编译确认 `usingComponents` 里有 `wd-*`。
- 平台：目前只覆盖 H5 / App / 微信；支付宝端不要直接用 `wd-*`，需要 `#ifdef` 排除。
- `@wot-ui/x` 只在 npmjs 官方源有（npmmirror 没有），`.npmrc` 里已配 `@wot-ui:registry=https://registry.npmjs.org`。
- 用法：`<wd-button text="保存" type="primary" @click="fn" />`；主题用 `<wd-config-provider :theme-vars="{...}">` 包一层。
- 公共能力从 `@wot-ui/x` 引（如 `Locale`），不要再复制一份到 `uni_modules`，两种装法同时存在会重复命中 easycom。
- `wd-icon` 的图标字体在小程序端走 alicdn 远程 ttf，正式发布前要配 downloadFile 合法域名。

## 15. 依赖链现状（重要）

- `vite.config.mts` 里必须保留 `uni()`（`@dcloudio/vite-plugin-uni`），否则 HBuilderX 只做普通 Vite 构建，产物只有一个 `index.html`。
- 插件链：只保留 `@uni-helper/vite-plugin-uni-pages` / `uni-manifest`；config 必须是 `.mts`（ESM only）。
- HBuilderX 启动时 cwd 是它自己的插件目录，`root` / `UniLayouts.cwd` 必须显式指向项目根。
- 项目**没有 UnoCSS**：uvue 模板里的原子类不生效（uvue 不经过 Vite transform 钩子），样式统一写 scss。
- 布局能力用本地插件 `vite/uni-layouts-uvue.ts`（官方 `@uni-helper/vite-plugin-uni-layouts` 只 glob `**/*.vue`、只 transform `.vue`/`.nvue`，且靠 `app.component` 运行时注册，uvue 编译期解析不到组件，所以不能用）。
- 该插件 `enforce: 'pre'`，在 `uni()` 之前改写 `.uvue` 源码：注入 `import LayoutXxx from '@/layouts/xxx/index.uvue'` 并把模板包进 `<LayoutXxx>`。改它之前先看 `tests/uni-layouts-uvue.test.ts`。
- 布局只在 `pages` / `defaultLayout` 里显式声明时才生效，默认 `false`；找不到布局会告警并按无布局渲染。
- 该插件在 App 端是否真的被 HBuilderX 编译链调用未验证（H5 / 小程序走同一插件链）。失败表现是页面不套布局，不会破坏编译，新增布局后要在目标端确认一次 DOM/元素层级。
