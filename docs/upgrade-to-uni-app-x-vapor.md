# uniapp-mini-template 升级 uni-app x 蒸汽模式（Vapor）方案

> 结论先行：**能做，工程量不大，但性质是「换底座重建」，不是「升级依赖」。**
> 本仓库源码只有 20 个文件、3 个页面，真正需要重写的业务代码很少；主要成本在工程形态切换、UI/样式降级和多端验收。
> 建议：新开分支重建，老分支保留，验收通过后再决定是否替换主线。

> 现状提示（2026-12）：编译仍由 HBuilderX 完成，但 `@dcloudio/vite-plugin-uni` 与 uni-helper 插件链后来已恢复并保留；Wot UI X 也已改为 pnpm 依赖接入。下面“必须放弃 Vite 插件链”的段落保留为决策过程，执行以 README / AGENTS.md 为准。

---

## 一、三条硬结论（决定方案走向）

1. **必须放弃现在的 `src/dist` + Vite CLI 工程形态。**
   uni-app x 目前只支持「项目根目录即源码」的工程结构（`pages/`、`App.uvue`、`main.ts`、`pages.json`、`manifest.json` 都在根目录），不支持老 uni-app 的 src/dist 双结构。编译也不走 `@dcloudio/vite-plugin-uni`，而是 HBuilder 的编译链（本机已装 HBuilderX **5.34**，满足蒸汽模式要求）。

2. **wot-ui 这条链整条废掉，不是「换个版本」。**
   蒸汽模式只认 `.uvue` 页面/组件；wot-ui 是给 webview 版 uni-app 用的 `.vue` 组件库，`@wot-ui/router` 依赖 vue-router 思路，`@wot-ui/unocss-preset` 依赖 UnoCSS 插件链。三者都不能在 uni-app x 里跑。
   替代路径只有三条：官方 `uni-ui x`（uni_modules）、第三方 x 版组件库（uView Pro X / TMUI4x 等）、自己写基础组件。

3. **平台范围要砍，而且 Web 端拿不到蒸汽模式收益。**
   uni-app x 目前小程序只支持**微信 + 支付宝**（抖音/快手/百度/QQ/京东/飞书/小红书/快应用都没有）；蒸汽模式只在 **App（Android 5.21+ / iOS 5.11+ / 鸿蒙 5.0+）** 真生效，**编译到 Web 仍按 VDOM 模式跑**，小程序没有蒸汽模式概念。

---

## 二、现状盘点（按代码事实）

### 2.1 代码规模与结构

| 目录/文件 | 内容 | 迁移判断 |
| --- | --- | --- |
| `src/pages/launch/launch.vue` | 启动页（纯视觉，渐变/模糊/伪元素） | 保留业务，**视觉需重做** |
| `src/pages/index/index.vue`、`src/pages/test/test.vue` | 两个 tab 页，套 `Tabbar` 布局 | 保留，改 `.uvue` |
| `src/layouts/tabbar.vue` | 基于 `wd-tabbar` 的自定义 tabbar | **不可用，重写** |
| `src/composables/useTabbar.ts` | tab 项与激活态管理 | 可保留，逻辑简化 |
| `src/router/index.ts` | `@wot-ui/router` + `virtual:uni-pages` 生成路由 + 守卫 | **不可用，重写** |
| `src/services/request/{index,loading}.ts` | `@uni-helper/uni-network` + 全局 loading | 建议自研轻封装（保留 loading 思路） |
| `src/services/apis/test.ts` | 示例接口 | 保留 |
| `src/stores/{index,modules}` | Pinia + `pinia-plugin-persist-uni` | 保留 Pinia，**持久化插件换掉** |
| `src/utils/{dayjs,env,validate}` | 时间/环境/校验 | 保留，env 取数方式要改 |
| `pages.config.ts`、`manifest.config.ts` | TS 写配置，由插件生成 `pages.json`/`manifest.json` | **生成链失效，改手写** |
| `builder/handle-page-name.js` | 生成页面 name | 逻辑保留，改为读 `pages.json` 生成常量 |

### 2.2 依赖真实使用情况（grep 结果）

- **业务真正在用**：`dayjs`、`@pmun/utils`（仅 `isNumber`）、`@wot-ui/ui`（只有 tabbar/主题）、`@wot-ui/router`、`@uni-helper/uni-network`、`pinia` + `pinia-plugin-persist-uni`、`uno.css`（只有 `center` / `border-base` 两个 shortcut 定义，页面里没实际用）。
- **零引用可整包删除**：`@vueuse/core`、`vue-i18n`、`lodash-es`、`lodash.merge`、`clipboard`、`@uni-helper/uni-use`、`fast-decode-uri-component`、`fast-querystring`、`vue-demi`。
- **只在 easycom 里挂着、没有页面使用**：`z-paging`（`pages.config.ts` 与 `src/pages.json` 都有规则，但没有 `<z-paging>` 实例）。
- **构建/工具链**：`@dcloudio/*` 全家桶、`@uni-helper/vite-plugin-uni-{pages,manifest,layouts}`、`vite`、`vite-plugin-vue-devtools`、`unocss` + `unocss-preset-weapp` + `@iconify-json/carbon`、`sass`/`sass-loader`、eslint 9 + `@antfu/eslint-config` 3、stylelint、prettier、vitest、`vue-tsc`。

### 2.3 现状里的「隐形成本点」

- `src/pages.json` 里 `"homePage": "pages/launch/launch"` 是 uni-pages 插件的字段，uni-app x 只认 `pages[0]` 作为首页 → 启动页必须排在数组第一。
- `tabBar.custom: true` + `height: '0'` 是「用插件自绘 tabbar」的写法；uni-app x 的 tabBar 配置项里没有 `custom`/`height`。
- `App.vue` 全局 `@use '@wot-ui/ui/styles/theme/index.scss'`，换库后整个主题变量体系消失。
- 启动页 CSS 大量使用 ucss 不支持的能力：`100vh`、`inset: 0`、`radial-gradient` / `linear-gradient`、`backdrop-filter`、`filter: blur()`、`::after`、`rgb(255 255 255 / 12%)` 空格斜杠写法。

---

## 三、uni-app x 蒸汽模式的硬约束（只列会影响本项目的）

| 约束 | 对本项目的具体影响 |
| --- | --- |
| 只有 `.uvue`，不能混写 `.vue` | 3 个页面 + 组件全部改后缀；wot-ui、z-paging 直接出局 |
| 只支持组合式 API，不支持选项式 / mixin | 现有代码本来就是 `<script setup>`，这块零成本 |
| 根目录工程，无 `src/dist` | 目录整体重排；`vite.config.ts` 那套别名/代理/插件链不再适用 |
| `pages.json` / `manifest.json` 是手写源码 | `definePage()`、自动路由、TS 写 manifest 全部失效；页面注册、页面样式要手工维护 |
| Vite 插件链不可用 | `vite-plugin-uni-pages` / `uni-manifest` / `uni-layouts` / `vue-devtools` / UnoCSS 插件 全部删除 |
| ucss 子集：仅 flex；仅 class 选择器；样式不继承 | 布局要显式 `flex-direction`；文字样式必须写在 `<text>` 上；选择器要扁平化 |
| 无伪元素、无 `scoped`（非 web） | `::after`、`:deep()` 相关写法删除；组件样式靠「样式隔离策略 2.0」 |
| 单位只支持 `px` / `rpx` / `%`（`line-height` 可用 em） | `vh`、`vw`、`rem`、`inset` 简写都要改 |
| `gradient` / `backdrop-filter` / `filter` 属于「能用但不能拍平」或直接不在支持清单 | 启动页视觉按「纯色 + 半透明叠层」重做，或逐端实测后再加回渐变 |
| 组件生态只认 uvue / uts | 只能用 `uni-ui x`、第三方 x 版库或自研 |
| npm 只保证纯 JS 逻辑库 | `pinia`、`dayjs`、`i18n` 可用；`clipboard` 这类依赖 DOM 的直接删 |
| 小程序只有微信 / 支付宝 | README 的平台矩阵、`dev:mp-*` 脚本要重写 |
| Web 端仍是 VDOM，App 才是蒸汽 | 性能收益主要在 Android/iOS/鸿蒙 |
| 应用退出、隐私协议与老 uni 不同 | 若有相关逻辑，要改成 `onLastPageBackPress` + 自绘隐私弹框 |
| script lang 默认 `ts`（5.31+） | 统一用 `lang="ts"`，不要混 uts/js；外部脚本用 `.ts` |

---

## 四、目标工程形态

```
uniapp-mini-template/
├─ pages/                      # 页面（.uvue），pages.json 里逐条注册
│  ├─ launch/launch.uvue       # 第一项 = 首页
│  ├─ index/index.uvue
│  └─ test/test.uvue
├─ components/                 # 全局组件（自研基础组件放这里）
│  ├─ app-button/app-button.uvue
│  ├─ app-empty/app-empty.uvue
│  └─ app-loading/app-loading.uvue
├─ composables/useTabbar.ts
├─ router/index.ts             # name ↔ path 映射 + 跳转封装（替代 @wot-ui/router）
├─ services/
│  ├─ request/index.ts         # 基于 uni.request 的轻封装
│  ├─ request/loading.ts       # 沿用现有 Loading 思路
│  └─ apis/*.ts
├─ stores/{index.ts,modules/*.ts}
├─ utils/{dayjs,env,validate}.ts
├─ static/tabbar/*.png         # 原生 tabBar 图标（默认/选中）
├─ uni_modules/                # 可选：uni-ui x / z-paging-x
├─ App.uvue                    # 全局样式 + 应用生命周期
├─ main.ts                     # createSSRApp + pinia
├─ pages.json                  # 手写
├─ manifest.json               # 手写，含 "uni-app-x": {} 与蒸汽模式开关
├─ package.json                # 只留工具链依赖（不含 @dcloudio 编译器）
└─ docs/
```

工程跑法（保留 npm 习惯，不用天天开 HBuilderX 界面）：

```jsonc
// package.json（目标）
"scripts": {
  "dev:web": "uni-launch web",
  "dev:mp-weixin": "uni-launch mp-weixin",
  "dev:app-android": "uni-launch app-android",
  "dev:app-ios": "uni-launch app-ios",
  "type-check": "tsc --noEmit",
  "lint": "eslint .",
  "styleslint": "stylelint \"**/*.{css,scss,uvue}\"",
  "test": "vitest"
},
"devDependencies": {
  "@dcloudio/hbuilderx-cli": "^1.2.0"
}
```

> `@dcloudio/hbuilderx-cli` 要求本机 HBuilderX ≥ 5.0，`uni-launch` 会自动打开项目并调起 HBuilderX 编译。CI 侧用 `cli pack` 云打包。

---

## 五、改造步骤（按阶段验收）

### P0 基线（约 1 小时）
- 开分支 `feat/uni-app-x-vapor`（老主线不动）。
- 先在现状工程跑通 `dev:h5`、`dev:mp-weixin`，截 3 个页面截图 + 记录 appid/包名/logo/权限，作为视觉与配置基线。
- 记录现有接口基址、环境变量、tab 项、路由守卫行为。

### P1 建壳（约 0.5 天）
- HBuilderX 新建 uni-app x 空工程，manifest 勾选**蒸汽模式**，填回 appid / 包名 / 版本 / 权限（不搬 `nativeplugins`，uni-app x 只认 uni_modules 的 uts 插件）。
- 手写 `pages.json`：`pages` 三项（launch 第一）、`easycom`、原生 `tabBar`、`globalStyle`（删掉 `app-plus`，改页面级 `navigationStyle: custom`）。
- 手写 `manifest.json`；`main.ts` 注册 pinia；`App.uvue` 写全局样式与应用生命周期。
- 验收：空壳能跑 Web + 微信小程序 + Android 蒸汽基座。

### P2 页面迁移（约 0.5 天）
- 三个页面改 `.uvue`，删掉 `definePage()`，页面样式全搬到 `pages.json`。
- 启动页视觉重做，替换规则：

| 原写法 | 改成 |
| --- | --- |
| `min-height: 100vh` | `flex: 1`（页面默认可滚动，父容器铺满）或 `100%` |
| `inset: 0` | `top/right/bottom/left: 0` |
| `radial-gradient` / `linear-gradient` 背景 | 纯色底 + 2~3 个半透明 `view` 叠层模拟光斑 |
| `backdrop-filter: blur(10px)` | 半透明白底（`rgba(255,255,255,0.12)`） |
| `filter: blur(28rpx)` | 去掉，或用大圆角 + 低透明度色块 |
| `::after { border: 0 }` | 去掉；按钮用 `view` 自绘或 `button` 的 `plain` 方案 |
| `rgb(255 255 255 / 12%)` | `rgba(255,255,255,0.12)` |
| `100vh` 高度计算 | 用 `uni.getWindowInfo()` 拿高度，或 flex 撑满 |

- 文字样式全部落到 `<text>` 上（ucss 不继承）。
- 验收：Web / 微信小程序 / Android 三端视觉一致，控制台 ucss 告警清零。

### P3 tabBar 与路由（约 0.5 天）
- tabbar：优先用**原生 tabBar**（`pages.json` + 4 张 png 图标），删掉 `wd-tabbar` 与 `layouts/tabbar.vue`；`useTabbar` 只保留「当前 tab 名」状态。
- 路由：`router/index.ts` 改为手写映射表：

```ts
// 页面名称 → 路径（新增页面时同步 pages.json 与本表）
export const pagesMap = {
  Launch: '/pages/launch/launch',
  Index: '/pages/index/index',
  Test: '/pages/test/test',
} as const

// 普通页面跳转
export const go = (name: keyof typeof pagesMap, query?: Record<string, string>) => { /* uni.navigateTo */ }
// tab 页切换
export const goTab = (name: 'Index' | 'Test') => { /* uni.switchTab */ }
```

- 分享/启动统一走 `launch` 页收参再跳转的约定保持不变。
- 如需 tabbar 高亮/角标：`onPageShow` 里读当前页 + `uni.setTabBarBadge`（原生 tabBar API 在蒸汽模式可用）。
- 验收：两个 tab 来回切换、状态保持、页面栈正确。

### P4 服务层与状态（约 0.5 天）
- 请求：保留 `Loading` 类与拦截器结构，底层换成 `uni.request` 的 Promise 封装（`baseUrl` 从配置读，`errno` 处理照旧）。`@uni-helper/uni-network` 先移除，避免 uvue 类型/编译不确定性；若后续验证可用再加回。
- 环境变量：`.env` 保留给工具链；代码里改走 `process.env.NODE_ENV` + `utils/env.ts` 里的常量表（`import.meta.env.VITE_*` 在 uni-app x App 端未承诺支持，需实测后再决定是否恢复）。
- Pinia 持久化：不用 `pinia-plugin-persist-uni`，自写 ~40 行插件（`pinia.use` + `uni.setStorageSync/getStorageSync`），或按官方建议改 `pinia-plugin-persistedstate` 的存储适配。
- 验收：接口请求 + 全局 loading + 登录态持久化三端一致。

### P5 工具链（约 0.5 天）
- 删依赖（见第六节），`vue`/`@dcloudio/*` 不再进 package.json（由 HBuilder 提供）。
- ESLint/Prettier/Stylelint 增加 `.uvue` 处理（ESLint 侧把 `.uvue` 当 Vue SFC 解析；Stylelint 加 `postcss-html` 自定义语法）。
- `tsconfig.json` 指向 uni-app x 的类型（`@dcloudio/types` 与 uvue 类型），保留 `@/*` 别名（在 `tsconfig` 与 `jsconfig` 层面即可，uni-app x 编译器自身也要配别名）。
- Vitest 只测 `utils`/`router` 这类纯函数，组件测试先不做。
- 验收：`pnpm lint`、`pnpm type-check`、`pnpm test` 全绿。

### P6 多端验收（约 1 天）
顺序：Web → 微信小程序 → Android 蒸汽 → iOS 蒸汽 →（可选）支付宝小程序 / 鸿蒙。
每端记录：启动耗时、首页帧率、tabbar 切换、接口、loading、样式告警、控制台报错。

### P7 文档（约 0.5 天）
- `README.md`：平台矩阵缩为「Web / Android / iOS / 鸿蒙 / 微信小程序 / 支付宝小程序」，删掉 `dev:mp-baidu` 等脚本与特性描述，补 HBuilderX 版本要求与 `uni-launch` 用法。
- `AGENTS.md`：重写为 uni-app x 约定（手写 `pages.json`、新增页面三步、ucss 红线、easycom、条件编译 `VUE3-VAPOR`、无 wot-ui、无 `definePage`、路由映射表同改）。

**合计约 3~4 人日**（含视觉打磨与多端验收；纯代码替换约 1.5 天）。

---

## 六、依赖清单（删 / 留 / 加 / 升）

### 6.1 直接删除

| 依赖 | 原因 |
| --- | --- |
| `@wot-ui/ui`、`@wot-ui/router`、`@wot-ui/unocss-preset` | 不支持 uvue / 蒸汽模式 |
| `z-paging` | vue 组件，且当前无实际使用；需要分页用 `z-paging-x`（uni_modules） |
| `unocss`、`unocss-preset-weapp`、`@unocss/eslint-config`、`@iconify-json/carbon` | 插件链不可用；图标字体在 App 端受限（无伪元素） |
| `@uni-helper/vite-plugin-uni-pages`、`-manifest`、`-layouts` | 生成链失效，配置改手写 |
| `vite`、`vite-plugin-vue-devtools`、`sass-loader` | 编译交给 HBuilder 链；scss 由 sass 直接编译 |
| `@dcloudio/uni-app`、`uni-app-plus`、`uni-h5`、`uni-components`、`uni-mp-*`、`uni-quickapp-webview`、`uni-cli-shared`、`uni-automator`、`uni-stacktracey`、`vite-plugin-uni` | 老 uni-app 编译器，uni-app x 不用；`@dcloudio/types`、`@uni-helper/uni-app-types` 也不再需要 |
| `@uni-helper/uni-network`、`@uni-helper/uni-use` | 换自研轻封装 / 未使用 |
| `clipboard`、`lodash-es`、`lodash.merge`、`@vueuse/core`、`vue-i18n`、`vue-demi`、`fast-decode-uri-component`、`fast-querystring` | 零引用；`clipboard` 依赖 DOM |
| `@pmun/utils` | 只用了 `isNumber`，本地一行 `typeof v === 'number'` 即可 |

> 一次性删这么多会显得「动作很大」，但其中 80% 是本来就零引用的历史包袱，删掉反而让模板更干净。

### 6.2 保留并建议升级

| 依赖 | 现状 | 建议 |
| --- | --- | --- |
| `dayjs` | `^1.11.12` | 升到 `^1.11.23`（纯 JS，App 端可用） |
| `pinia` | `^2.1.7` | 先跟随 HBuilderX 内置 vue 版本选（2.x/3.x 均可跑）；**不要盲升 4.1.0**，等确认内置 vue 版本再升 |
| `sass` | `1.63.2`（旧） | 升 `^1.108.2`，`lang="scss"` 在 uvue 仍可用 |
| `eslint` + `@antfu/eslint-config` | 9 + 3.x | `@antfu/eslint-config` 升 10.x（需同步 eslint 9 配置写法），并补 `.uvue` 解析 |
| `prettier`、`stylelint`、`lint-staged`、`simple-git-hooks` | 正常 | 保留，补 `.uvue` glob |
| `vitest` | `^2` | 可升 5.x（可选，模板只需纯函数测试） |
| `typescript` / `vue-tsc` | `^6` / `^3` | **暂不升 TS 7**，先确认 `vue-tsc` 兼容；类型检查以 `tsc --noEmit` 为主 |
| `@douyin-microapp/typings`、`ks-miniprogram-types`、`@mini-types/alipay`、`@types/baidu-app`、`miniprogram-api-typings` | 多小程序类型包 | 平台砍掉后只留 `miniprogram-api-typings`（微信）+ 支付宝（如保留） |

### 6.3 新增

| 依赖 | 用途 |
| --- | --- |
| `@dcloudio/hbuilderx-cli@^1.2.0`（dev） | `uni-launch web / mp-weixin / app-android / app-ios`，保留 npm 脚本习惯 |
| `z-paging-x`（uni_modules） | 需要分页/下拉刷新时用，官方认可的 uni-app x 版本 |
| `uni-ui x`（uni_modules，可选） | 需要导航栏、输入框等成品组件时按需引入，不整包塞进模板 |

---

## 七、风险清单（按影响排序）

| # | 风险 | 影响 | 缓解 |
| --- | --- | --- | --- |
| 1 | 启动页视觉降级（渐变/模糊/伪元素不可用） | 首屏观感变化 | 纯色 + 半透明叠层重做；提供前后对比图，逐端实测后再考虑加回渐变 |
| 2 | 失去自动路由 / 自动 manifest / layouts 插件 | 新增页面要手改两处，容易漏 | 保留 `builder` 思路：写脚本从 `pages.json` 生成 `PageUrlConst`，并在 AGENTS.md 写成固定流程 |
| 3 | 平台矩阵缩水（只剩微信/支付宝小程序） | 对外承诺变化，老使用者可能不满 | 老模板保留分支/仓库，新模板明确标注平台范围 |
| 4 | 团队开发习惯从 Vite CLI 切到 HBuilderX | 上手成本、CI 变化 | `uni-launch` 保留 npm 脚本；VS Code 继续写代码，只把编译交给 CLI |
| 5 | Web 端没有蒸汽模式收益 | 若模板主要给 H5 用，升级动力不足 | 明确收益点在 App 启动速度/渲染；H5 侧收益是工程统一，不是性能 |
| 6 | uni-app x 三方组件生态薄 | 后续做复杂业务要自己写组件 | v1 不绑定 UI 库，自研 3~5 个基础组件；复杂场景再按需引 `uni-ui x` |
| 7 | App 端页面 = activity，页面栈/返回行为与老 uni 有差异 | tab 切换、返回逻辑要重验 | P6 验收清单覆盖返回键、tab 切换、页面栈 |
| 8 | 隐私协议 / 应用退出机制不同 | 上架合规要补 | 用 `onLastPageBackPress` + 自绘隐私弹框（参考 hello uni-app x） |
| 9 | `import.meta.env.VITE_*` 在 App 端行为未确认 | 环境切换失效 | 先走 `process.env.NODE_ENV` + 常量配置；实测通过后再恢复 |
| 10 | HBuilderX 版本依赖（需 ≥ 5.31，建议 5.34+） | 团队版本不一致会编译失败 | README 写死版本要求；CI 固定 HBuilderX 版本 |
| 11 | 老 uni-app 的 uts 兼容模式组件不能用于蒸汽模式 | 历史插件不可复用 | 只选「标准模式」uts 插件；本模板当前没有原生插件，风险低 |
| 12 | 测试覆盖不足，迁移回归靠肉眼 | 隐性 bug | 先补 `utils`/`router` 单测，再补 3 条手工冒烟用例 |

---

## 八、需要你拍板的 3 件事

1. **工程形态**
   - A1（推荐）：本仓库新分支重建为 uni-app x 根目录工程，老分支冻结；验收通过后替换主线。
   - A2：另开新仓库 `uniapp-x-template`，旧仓库完全不动（适合还有人在用老模板）。
   - A3：先不动工程，只把现有 uni-app 依赖升一轮（等于这次不迁 x）。

2. **平台范围**
   - B1（推荐）：Web + 微信小程序 + 支付宝小程序 + Android/iOS（鸿蒙按需）。
   - B2：只做 Web + 微信小程序 + App，支付宝也去掉（少一端验收）。
   - B3：必须保留抖音/快手/百度等小程序 → **那就不能迁 uni-app x**，只能留在老 uni-app。

3. **UI 方案**
   - C1（推荐）：不内置 UI 库，只自研 `app-button` / `app-empty` / `app-loading` 等 3~5 个基础组件，模板保持轻。
   - C2：引入官方 `uni-ui x`（uni_modules），组件更全但模板变重。
   - C3：引入第三方 x 版库（uView Pro X / TMUI4x），功能最全但强绑定。

补充建议（不需要拍板，默认按推荐执行）：
- **UnoCSS 去掉**：本模板几乎没用原子类，ucss 子集 + 无伪元素 + 图标字体限制下收益很低；改用 `uni.scss` 变量 + 少量 class。
- **z-paging 换成 z-paging-x**，且只在真有列表页时引入。
- **pinia 持久化自写插件**，不引第三方持久化库。

---

## 九、验收标准

- [ ] `uni-launch web`、`uni-launch mp-weixin`、Android 蒸汽基座三端都能启动，3 个页面可进可退。
- [ ] 启动页在 Web / 微信小程序 / Android 上视觉一致，且无 ucss 不支持告警。
- [ ] tab 切换正确，切回后页面状态保留，tabbar 高亮正确。
- [ ] 接口请求成功，全局 loading 正常显示/关闭，错误提示正常。
- [ ] 登录态等持久化数据冷启动后仍在（三端）。
- [ ] `pnpm lint`、`pnpm type-check`、`pnpm test` 全绿。
- [ ] `package.json` 里不再有 `@dcloudio/*` 编译器、`@wot-ui/*`、`unocss`、`z-paging`。
- [ ] README / AGENTS.md 已按新工程形态重写，平台矩阵与实际一致。
- [ ] 老分支可随时回滚，迁移过程有截图/录屏对比。

---

## 十、下一步

你确认 A / B / C 后，我按顺序执行：

1. 开分支 + 建 uni-app x 空壳工程（P0/P1），先给你一个能在 Web 和微信小程序跑起来的空模板。
2. 迁 3 个页面 + 重做启动页视觉（P2），给你三端截图对比。
3. 换 tabbar/路由/请求/store（P3/P4），跑通主链路。
4. 清依赖 + 工具链适配 + 多端验收 + 文档（P5~P7）。

每个阶段结束都给可运行产物和验收结果，不会一次性憋到最后。

---

## 附：参考文档

- uni-app x 蒸汽模式：https://doc.dcloud.net.cn/uni-app-x/app-vapor.html
- uvue 概述（script/CSS/组合式）：https://doc.dcloud.net.cn/uni-app-x/vue/
- 项目结构（根目录工程说明）：https://doc.dcloud.net.cn/uni-app-x/project.html
- ucss 使用与支持清单：https://doc.dcloud.net.cn/uni-app-x/css/
- uni-app 升 uni-app x 指南：https://doc.dcloud.net.cn/uni-app-x/uniapptox.html
- pages.json（tabBar 兼容性）：https://doc.dcloud.net.cn/uni-app-x/collocation/pagesjson
- vue 生态（pinia / i18n 支持情况）：https://doc.dcloud.net.cn/uni-app-x/vue/others.html
- uni-ui x：https://doc.dcloud.net.cn/uni-app-x/component/uni-ui-x/
- HBuilder CLI 运行 App：https://doc.dcloud.net.cn/hbuilderv/cli/launch-app.html

---

## 十一、实施记录（已完成）

分支：`feat/uni-app-x-vapor`

已完成：

- 工程结构重建为 uni-app x 根目录形态：`App.uvue`、`main.ts`、`pages.json`、`manifest.json`（`uni-app-x.vapor: true`）、`pages/*.uvue`。
- 删除旧链路：`src/`、wot-ui、z-paging、`builder/` 等确实不兼容 uni-app x 的部分（后续已把 vite 插件链、UnoCSS、uni-network 恢复回来，见下方修正记录）。
- 替换实现：`app-tabbar` 自绘 tabBar、`router/index.ts` 手写映射、`services/request` 基于 `uni.request` 轻封装、`stores/plugins/persist.ts` 自写 uni storage 持久化、ucss 重写启动页视觉。
- 运行时依赖：`pinia` + `dayjs` + `@uni-helper/uni-network`；工具链保留 eslint / prettier / stylelint / vitest，编译交给 `@dcloudio/hbuilderx-cli`。

验证结果：

| 项目 | 结果 |
| --- | --- |
| `tsc --noEmit` | 通过 |
| `eslint .` | 通过（`.uvue` 由编译器/IDE 校验，暂未纳入 ESLint） |
| `stylelint` | 通过 |
| `vitest run` | 通过（dayjs 工具单测） |
| Web 编译（`cli launch web --compile true`，逐页） | 3 个页面全部编译成功 |
| 微信小程序编译（`cli launch mp-weixin --compile true`） | 成功，3 页 + app-tabbar 均编译 |
| 支付宝小程序编译（`cli launch mp-alipay --compile true`） | 成功 |
| `cli pack --precheck true` | 仅 1 个 error：manifest 的 `appid` 为空，需在 HBuilderX 里填自己的 DCloud appid |

未验证：

- App（Android / iOS / 鸿蒙）蒸汽模式真机运行未跑通：CLI 运行 App 要求项目已在 HBuilderX 中导入，否则可能定位到别的已导入项目；需在 HBuilderX 打开本目录后点“运行到 Android”，再按真机表现做一轮 ucss 视觉校正。
- `import.meta.env.VITE_*` 未在 App 端实测；当前已统一改为 `process.env.NODE_ENV` + `utils/env.ts`。

### 修正记录（把误删的依赖链恢复）

上一版把 `unocss`、`@uni-helper/vite-plugin-uni-*`、`@uni-helper/uni-network` 当成"不支持 uni-app x"一并删除，这是判断错误，已恢复：

- **vite 插件在 uni-app x 里可用**：实测在根目录放 `vite.config.mjs` 探针，`mp-weixin` 编译日志打出 `PROBE_VITE_CONFIG_LOADED`，说明 HBuilderX 的 uni-app x 编译会加载项目 vite.config。但自定义 config 会**替换**编译器默认配置，所以必须自己挂 `uni()`（`@dcloudio/vite-plugin-uni@3.0.0-alpha-5020720260921001`），否则会退化成普通 Vite 构建（产物只有一个 `index.html`）。
- **插件是 ESM only**：config 必须用 `.mts`/`.mjs`，用 `.ts` 会被按 CJS 打包，报 `Failed to resolve ... This package is ESM only`。
- **HBuilderX 启动时 cwd 是插件目录**：`root`、`UniLayouts.cwd`、UnoCSS 的配置路径都要显式指向项目根，否则布局/UnoCSS 配置都会找错地方。
- **uni-pages 支持 uvue**：`dir: 'pages'`、`outDir: '.'` 后能扫描 `.uvue` 并生成根目录 `pages.json`（`pages.config.ts` 里写的页面 style 会按 path 合并）。
- **uni-manifest 支持 uni-app x**：`@uni-helper/uni-manifest-types` 已有 `uni-app-x`、`app-android`、`app-ios`、`web` 节点类型，`manifest.config.ts` 里写 `vapor: true` 可正常生成。
- **uni-network 可用**：纯 TS 请求库，`services/request` 已改回 `un.create()` + 拦截器形态。

仍未解决：**UnoCSS 的原子类提取在 uvue 里拿不到**。探针显示 uvue 文件本身不经过 Vite 的 `transform` 钩子（只处理 `pages/xxx.uvue?vue&type=script` 这类虚拟模块），所以模板里的 `class="flex"` 不会生成对应 CSS，只剩 preflight。社区方案 `unocss-uniapp-x@1.1.7` 的发布物缺 `dist/index.mjs`（package.json 标了 `type: module` 但文件不存在），暂时不可用。

复验结果（恢复后）：

| 项目 | 结果 |
| --- | --- |
| `cli launch mp-weixin --compile true` | 成功，3 页 + app-tabbar |
| `cli launch mp-alipay --compile true` | 成功 |
| `cli launch web --compile true` | 成功（dev server 正常起） |
| `tsc --noEmit` / `eslint .` / `stylelint` / `vitest run` | 全部通过 |

### 最终决定：UnoCSS 移除

用户在确认 UnoCSS 在 uvue 里的实际状态后决定不再需要，已执行：

- 移除依赖：`unocss`、`unocss-preset-weapp`、`@unocss/transformer-directives`、`@iconify-json/carbon`、`unocss-uniapp-x`
- 删除 `uno.config.ts`，`vite.config.mts` 去掉 `UnoCSS()`，`main.ts` 去掉 `import 'uno.css'`
- 样式统一用 scss + `uni.scss` 变量

保留：`@uni-helper/vite-plugin-uni-pages` / `uni-manifest` / `uni-layouts`、`@uni-helper/uni-network`、`@dcloudio/vite-plugin-uni`。

复验：`mp-weixin` 编译成功，`tsc` / `eslint` / `stylelint` / `vitest` 通过。

### z-paging → z-paging-x

- 换用 `z-paging-x@1.0.1`（uni-app x 版分页组件，支持蒸汽模式），落在 `uni_modules/z-paging-x`。
- npm 上的 `z-paging-x` 最新只到 0.4.0，1.x 只能从插件市场或 GitHub 仓库（`SmileZXLee/uni-z-paging-x` → `z-paging-x/uni_modules/z-paging-x`）拿。
- 踩坑：npm 安装 + easycom 自定义规则解析不到组件，编译后 `pages/paging/paging.json` 的 `usingComponents` 为空，页面里只剩未解析的 `<z-paging-x>` 标签。必须用 `uni_modules` 方式，easycom 才会识别。
- 新增示例页 `pages/paging/paging.uvue`（`@query` + `complete`），首页加了入口按钮；`pages.config.ts` 与 `router/index.ts` 已同步。
- `uni_modules/**` 加入 eslint / stylelint 忽略，避免 lint 第三方源码。

### UI 组件库：Wot UI X（插件市场 id=31015）

- 目标库是 Wot UI X，插件市场页 `id=31015` 当前只放了 `0.0.1` 占位版（2KB，无组件），真正可用的包在 npm `@wot-ui/x@2.5.0`（npmjs 官方源有，npmmirror 没有）。
- 最终采用 pnpm 依赖方式：`pnpm add @wot-ui/x`，`easycom.custom` 加 `'^wd-(.*)': '@wot-ui/x/components/wd-$1/wd-$1.vue'`。
- 关键前提：`pnpm-workspace.yaml` 必须保持 `nodeLinker: hoisted`。pnpm 默认把 `node_modules/@wot-ui/x` 做成指向 `.pnpm` 的软链，HBuilderX 可能扫不到组件——编译后 `pages/index/index.json` 的 `usingComponents` 可能只有 `app-tabbar`；改成 hoisted（真实目录）后出现 `wd-button` / `wd-icon`。`shamefullyHoist` 单独不够。
- 依赖源：`@wot-ui/x` 只在 npmjs 官方源，npmmirror 没有，`.npmrc` 里配 `@wot-ui:registry=https://registry.npmjs.org`，避免整棵树走官方源（会卡住）。
- 已验证：`mp-weixin` 编译成功，`wd-button` / `wd-icon` 进 `usingComponents`，产物在 `unpackage/dist/dev/mp-weixin/node-modules/@wot-ui/x/components/...`，`wd-button.wxss` 正常编译（30KB）。
- 已知限制：`wd-icon` 字体是 alicdn 远程 ttf（`font_5024693_...`），离线或小程序域名受限时图标不显示；插件市场 0.0.1 升级要等作者发正式版或改 npm 版本号。
- 首页已放 `wd-button` + `wd-icon` 示例。
